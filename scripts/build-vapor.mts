import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { spawn } from 'node:child_process'
import {
	buildErrors,
	buildTargets,
	hbuilderxInfo,
	runningPlatforms,
	type BuildTarget,
} from './lib/hbuilderx.mts'
import { filesUnder, readJson, root } from './lib/project.mts'
import {
	moduleRoot,
	prepareSample,
	sampleRoot as defaultSampleRoot,
	sampleSourceFiles,
	rootSourceFiles,
	treeHash,
} from './lib/vapor-sample.mts'

import {
	consumerRoot,
	consumerFixtureFiles,
	consumerSourceFiles,
	prepareConsumer,
} from './lib/consumer.mts'
import { artifactStats } from './lib/evidence.mts'

const consumer = process.argv.includes('--consumer')
const rootProject = process.argv.includes('--root')
if (consumer && rootProject)
	throw new Error('--root 与 --consumer 不能同时使用')
const sampleRoot = rootProject
	? root
	: consumer
		? consumerRoot
		: defaultSampleRoot
const fixtureFiles = () =>
	rootProject
		? rootSourceFiles()
		: consumer
			? consumerFixtureFiles()
			: sampleSourceFiles()
const inputRoot = rootProject ? root : defaultSampleRoot
const inputFiles = () => (rootProject ? rootSourceFiles() : sampleSourceFiles())
const currentSource = () =>
	treeHash(moduleRoot, consumer ? consumerSourceFiles() : undefined)
if (consumer && !fs.existsSync(consumerRoot)) prepareConsumer()
const target = process.argv[2]
if (!target || !Object.hasOwn(buildTargets, target))
	throw new Error(`指定一个目标：${Object.keys(buildTargets).join(' | ')}`)
const platform = target as BuildTarget
const verification = path.join(sampleRoot, 'unpackage/verification')
fs.mkdirSync(verification, { recursive: true })
const reportPath = path.join(verification, `${platform}.json`)
const logPath = path.join(verification, `${platform}.log`)
// 前置检查也可能失败，不能留下上一轮的通过报告冒充本次结果。
fs.rmSync(reportPath, { force: true })
fs.rmSync(logPath, { force: true })
let log = ''
try {
	const compiler = hbuilderxInfo()
	if (!compiler.ready)
		throw new Error(
			'工具链指纹不匹配，请先运行 npm run doctor:sample，核实版本后更新项目配置。',
		)
	const manifest = readJson<{
		'uni-app-x': { vapor?: boolean; 'vapor-default-script-lang'?: string }
	}>(path.join(sampleRoot, 'manifest.json'))
	if (
		!manifest['uni-app-x'].vapor ||
		manifest['uni-app-x']['vapor-default-script-lang'] !== 'ts'
	)
		throw new Error('样板必须显式开启 vapor 和默认 TS')
	const run = (args: string[]) =>
		new Promise<number | null>((resolve, reject) => {
			const child = spawn(compiler.cli, args, {
				stdio: ['ignore', 'pipe', 'pipe'],
			})
			for (const pipe of [child.stdout, child.stderr])
				pipe.on('data', (data: Buffer) => {
					const text = data.toString()
					log += text
					process.stdout.write(text)
				})
			child.on('error', reject)
			child.on('close', resolve)
		})

	const started = new Date().toISOString()
	if ((await run(['project', 'open', '--path', sampleRoot])) !== 0)
		throw new Error('HBuilderX 导入样板失败')
	const statusStart = log.length
	if (
		(await run([
			'launch',
			'status',
			'--project',
			sampleRoot,
			'--json',
			'true',
		])) !== 0
	)
		throw new Error('无法检查样板运行状态')
	const running = runningPlatforms(log.slice(statusStart))
	if (running.length)
		throw new Error(
			`样板仍在运行：${running.join(', ')}；请先停止，再执行全量构建。尚未同步模块或清除输出。`,
		)
	const source = rootProject
		? currentSource()
		: consumer
			? prepareConsumer()
			: prepareSample()
	const sampleSource = treeHash(sampleRoot, fixtureFiles())
	const inputSource = treeHash(inputRoot, inputFiles())
	const output = path.join(sampleRoot, 'unpackage', buildTargets[platform])
	// 仅在确认无运行会话后清除该目标的生成目录。
	fs.rmSync(output, { recursive: true, force: true })
	let status: number | null = null
	let failure: string | undefined
	try {
		status = await run(
			platform === 'web'
				? ['publish', 'web', '--project', sampleRoot, '--webHosting', 'false']
				: [
						'launch',
						platform,
						'--project',
						sampleRoot,
						'--compile',
						'true',
						...(platform.startsWith('app-') ? ['--cleanCache', 'true'] : []),
					],
		)
	} catch (error) {
		failure = String(error)
	}
	const artifacts = fs.existsSync(output) ? filesUnder(output) : []
	const relativeArtifacts = artifacts.map((file) =>
		path.relative(output, file).replaceAll(path.sep, '/'),
	)
	const errors = buildErrors(platform, status, log, relativeArtifacts)
	if (failure) errors.push(failure)
	if (currentSource().hash !== source.hash)
		errors.push('编译过程中库源码变化，结果需重跑')
	if (treeHash(sampleRoot, fixtureFiles()).hash !== sampleSource.hash)
		errors.push('编译过程中样板源码变化，结果需重跑')
	if (treeHash(inputRoot, inputFiles()).hash !== inputSource.hash)
		errors.push('编译过程中样板输入变化，结果需重跑')
	if (!hbuilderxInfo().ready)
		errors.push('编译过程中工具链指纹变化，结果需重跑')
	// Device launches rewrite dist/dev. Preserve the verified compile output separately.
	const snapshot = path.join(verification, 'artifacts', platform)
	const statistics = artifactStats(output)
	if (!errors.length) {
		fs.rmSync(snapshot, { recursive: true, force: true })
		for (const file of artifacts) {
			const destination = path.join(snapshot, path.relative(output, file))
			fs.mkdirSync(path.dirname(destination), { recursive: true })
			fs.copyFileSync(file, destination)
		}
		if (artifactStats(snapshot).hash !== statistics.hash)
			errors.push('构建产物快照不一致')
	}
	const report = {
		target: platform,
		profile: rootProject ? 'root' : consumer ? 'consumer' : 'sample',
		started,
		finished: new Date().toISOString(),
		compiler,
		host: {
			system: os.platform(),
			release: os.release(),
			arch: os.arch(),
			node: process.versions.node,
		},
		source,
		sampleSource,
		inputSource,
		commandKind: platform === 'web' ? 'local-release-build' : 'compile-only',
		cliStatus: status,
		result: errors.length ? 'failed' : 'passed',
		errors,
		warnings: [
			...new Set(
				log
					.replace(/\u001b\[[0-9;]*m/g, '')
					.split('\n')
					.filter((line) =>
						/warn:|未正确配置|没有配置签名证书|打包未签名/i.test(line),
					)
					.map((line) =>
						line.replace(/^\d{2}:\d{2}:\d{2}\.\d{3}\s*/, '').trim(),
					),
			),
		],
		artifacts: statistics,
		validation: `仅${rootProject ? '正式根工程' : '消费样板'}全量编译；不代表设备运行、完整亮暗/视觉或 release 性能通过。`,
	}
	fs.writeFileSync(path.join(verification, `${platform}.log`), log)
	fs.writeFileSync(
		path.join(verification, `${platform}.json`),
		JSON.stringify(report, null, 2) + '\n',
	)
	console.log(JSON.stringify(report, null, 2))
	process.exitCode = errors.length ? 1 : 0
} catch (error) {
	fs.writeFileSync(logPath, log)
	const failure = {
		target: platform,
		finished: new Date().toISOString(),
		result: 'failed',
		errors: [String(error)],
	}
	fs.writeFileSync(reportPath, JSON.stringify(failure, null, 2) + '\n')
	console.error(error)
	process.exitCode = 1
}
