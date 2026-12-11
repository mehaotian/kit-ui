import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { readJson, root } from './lib/project.mts'
import { buildTargets, hbuilderxInfo } from './lib/hbuilderx.mts'
import {
	sampleRoot,
	moduleRoot,
	treeHash,
	sampleSourceFiles,
} from './lib/vapor-sample.mts'
import {
	consumerRoot,
	consumerSourceFiles,
	consumerFixtureFiles,
	consumerCases,
} from './lib/consumer.mts'
import {
	artifactStats,
	evidenceErrors,
	type BuildEvidence,
} from './lib/evidence.mts'

const directory = path.join(sampleRoot, 'unpackage/verification')
fs.mkdirSync(directory, { recursive: true })
const errors: string[] = []
const started = new Date().toISOString()
const source = treeHash(moduleRoot)
const fixture = treeHash(sampleRoot, sampleSourceFiles())
const compiler = hbuilderxInfo()
const installed = spawnSync('npm', ['ls', '--all', '--json'], {
	cwd: root,
	encoding: 'utf8',
})
if (installed.status !== 0) errors.push('当前安装依赖与声明不一致')
const check = spawnSync('npm', ['run', 'check'], {
	cwd: root,
	encoding: 'utf8',
})
fs.writeFileSync(
	path.join(directory, 'foundation-check.log'),
	(check.stdout ?? '') + (check.stderr ?? ''),
)
if (check.status !== 0)
	errors.push('npm run check 未通过，见 foundation-check.log')
if (!compiler.ready) errors.push('当前工具链指纹不匹配')
const builds: unknown[] = []
for (const profile of ['sample', 'consumer']) {
	const project = profile === 'sample' ? sampleRoot : consumerRoot
	for (const target of Object.keys(
		buildTargets,
	) as (keyof typeof buildTargets)[]) {
		const label = `${profile}/${target}`
		try {
			const report = readJson<
				BuildEvidence & { inputSource?: { hash: string } }
			>(path.join(project, 'unpackage/verification', `${target}.json`))
			const expectedSource =
				profile === 'sample'
					? source
					: treeHash(moduleRoot, consumerSourceFiles())
			const expectedFixture =
				profile === 'sample'
					? fixture
					: treeHash(consumerRoot, consumerFixtureFiles())
			const artifact = artifactStats(
				path.join(project, 'unpackage/verification/artifacts', target),
			)
			const issues = evidenceErrors(
				report,
				expectedSource.hash,
				expectedFixture.hash,
				compiler,
				artifact.hash,
			)
			if (report.inputSource?.hash !== fixture.hash)
				issues.push('验证输入已变化')
			errors.push(...issues.map((issue) => `${label}: ${issue}`))
			builds.push({
				profile,
				target,
				result: issues.length ? 'failed' : 'passed',
				artifacts: artifact,
			})
		} catch (error) {
			errors.push(`${label}: 缺少可读构建证据 ${String(error)}`)
		}
	}
}
// 当前用户授权 Web 预览；原生运行留作后续验收，禁止由此脚本启动设备。
try {
	const report = readJson<{
		result: string
		sourceHash: string
		fixtureHash: string
		compilerBuild: string
		artifactHash: string
		consoleErrorsWarnings: unknown[]
		cases: { name: string; elements: number; result: string }[]
	}>(path.join(directory, 'foundation-nodes-web.json'))
	const build = readJson<BuildEvidence>(
		path.join(consumerRoot, 'unpackage/verification', 'web.json'),
	)
	if (
		report.result !== 'passed' ||
		report.sourceHash !== source.hash ||
		report.fixtureHash !== fixture.hash ||
		report.compilerBuild !== compiler.compilerBuild ||
		report.artifactHash !== build.artifacts?.hash ||
		report.consoleErrorsWarnings.length > 0
	)
		errors.push('web: 节点证据未通过或已过期')
	for (const [name, expected] of Object.entries(consumerCases)) {
		const actual = report.cases.find((item) => item.name === name)
		if (
			!actual ||
			actual.result !== 'passed' ||
			actual.elements !== expected.elements - 1
		)
			errors.push(`web/${name}: 缺少通过的真实节点记录`)
	}
} catch {
	errors.push('web: 缺少节点基线证据')
}
try {
	const report = readJson<{
		result: string
		sourceHash: string
		fixtureHash: string
		compilerBuild: string
		artifactHash: string
		consoleErrorsWarnings: unknown[]
		cases: { name: string; result: string }[]
	}>(path.join(directory, 'foundation-runtime-web.json'))
	const build = readJson<BuildEvidence>(path.join(directory, 'web.json'))
	if (
		report.result !== 'passed' ||
		report.sourceHash !== source.hash ||
		report.fixtureHash !== fixture.hash ||
		report.compilerBuild !== compiler.compilerBuild ||
		report.artifactHash !== build.artifacts?.hash ||
		report.consoleErrorsWarnings.length > 0
	)
		errors.push('Web 回归证据未通过或已过期')
	for (const name of [
		'theme',
		'input-events',
		'input-state',
		'field-provider',
		'cell-keyboard',
		'group',
		'button',
	])
		if (
			!report.cases.some(
				(item) => item.name === name && item.result === 'passed',
			)
		)
			errors.push(`web/${name}: 缺少通过的真实回归记录`)
} catch {
	errors.push('缺少 Web 基建回归证据')
}
if (
	treeHash(moduleRoot).hash !== source.hash ||
	treeHash(sampleRoot, sampleSourceFiles()).hash !== fixture.hash
)
	errors.push('验收期间源码变化')
const report = {
	started,
	finished: new Date().toISOString(),
	scope: 'M1 开发基建（当前 Web 预览范围），非全库发布验收',
	deferred: ['Android/其他原生宿主节点与交互：按用户要求暂不使用真机'],
	result: errors.length ? 'failed' : 'passed',
	source,
	fixture,
	compiler,
	builds,
	runtime: ['foundation-nodes-web.json', 'foundation-runtime-web.json'],
	errors,
}
fs.writeFileSync(
	path.join(directory, 'foundation.json'),
	JSON.stringify(report, null, 2) + '\n',
)
console.log(
	JSON.stringify(
		{
			result: report.result,
			scope: report.scope,
			errors,
			report: 'examples/vapor/unpackage/verification/foundation.json',
		},
		null,
		2,
	),
)
process.exitCode = errors.length ? 1 : 0
