import fs from 'node:fs'
import path from 'node:path'
import {
	addedFindings,
	brokenLinks,
	countFindings,
	filesUnder,
	migrationFindings,
	readJson,
	root,
	routeErrors,
	type PagesConfig,
} from './lib/project.mts'
import { projectConfig } from './lib/hbuilderx.mts'
import { sampleSourceFiles } from './lib/vapor-sample.mts'

const sampleRoot = path.join(root, projectConfig.vaporSample)
const sampleFiles = sampleSourceFiles()

const sourceFiles = ['uni_modules/kit-ui', 'pages', 'pages-demo']
	.flatMap((dir) => filesUnder(path.join(root, dir)))
	.concat(path.join(root, 'App.uvue'), path.join(root, 'main.uts'), sampleFiles)
	.filter((file) => /\.(?:uvue|uts|ts|scss)$/.test(file))
const findings = sourceFiles.flatMap((file) =>
	migrationFindings(
		path.relative(root, file).replaceAll(path.sep, '/'),
		fs.readFileSync(file, 'utf8'),
	),
)
const baselineFile = path.join(root, 'scripts/migration-baseline.json')

if (process.argv.includes('--update-baseline')) {
	fs.writeFileSync(
		baselineFile,
		JSON.stringify(
			{
				description:
					'迁移遗留特征，非验收结果。新增债务必须评审；不可用重建基线掩盖失败。',
				findings: countFindings(findings),
			},
			null,
			2,
		) + '\n',
	)
	console.log(`已记录 ${findings.length} 项遗留特征；请审查基线 diff。`)
} else {
	const baseline = readJson<{ findings: Record<string, number> }>(baselineFile)
	const errors: string[] = addedFindings(findings, baseline.findings).map(
		(f) => `${f.file}:${f.line} 新增 ${f.rule}: ${f.signature}`,
	)
	const pages = readJson<PagesConfig>(path.join(root, 'pages.json'))
	errors.push(...routeErrors(root, pages))
	const samplePages = readJson<PagesConfig>(path.join(sampleRoot, 'pages.json'))
	errors.push(...routeErrors(sampleRoot, samplePages))
	const routeCount =
		pages.pages.length +
		(pages.subPackages ?? []).reduce(
			(sum, group) => sum + group.pages.length,
			0,
		)
	const docs = [
		'README.md',
		'AGENTS.md',
		'scripts/README.md',
		`${projectConfig.vaporSample}/README.md`,
	]
		.map((f) => path.join(root, f))
		.concat(
			filesUnder(path.join(root, '.cursor')).filter((f) =>
				/\.(?:md|mdc)$/.test(f),
			),
		)
		.concat(
			fs
				.readdirSync(path.join(root, 'docs'))
				.filter((f) => f.endsWith('.md'))
				.map((f) => path.join(root, 'docs', f)),
		)
	for (const file of docs) {
		for (const link of brokenLinks(file, fs.readFileSync(file, 'utf8')))
			errors.push(`${path.relative(root, file)} 链接不存在：${link}`)
	}
	const pkg = readJson<{
		dependencies?: Record<string, string>
		devDependencies?: Record<string, string>
	}>(path.join(root, 'package.json'))
	for (const name of Object.keys({
		...pkg.dependencies,
		...pkg.devDependencies,
	})) {
		if (/i18n|intlify/.test(name)) errors.push(`本期不接入多语言依赖：${name}`)
	}
	for (const error of errors) console.error(error)
	const remaining = findings.length
	const recorded = Object.values(baseline.findings).reduce(
		(sum, count) => sum + count,
		0,
	)
	console.log(
		`迁移特征：当前 ${remaining} / 初始 ${recorded}；主工程 ${routeCount} 条路由，蒸汽样板 ${samplePages.pages.length} 条；检查 ${docs.length} 份当前文档/AI 文件。`,
	)
	console.log(
		errors.length
			? `${errors.length} 项检查失败。`
			: '未新增已检测的迁移债务；此结果不代表蒸汽编译或多端验收通过。',
	)
	process.exitCode = errors.length ? 1 : 0
}
