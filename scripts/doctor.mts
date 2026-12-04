import path from 'node:path'
import { compareVersions, readJson, root } from './lib/project.mts'
import { hbuilderxInfo, projectConfig } from './lib/hbuilderx.mts'

const args = process.argv.slice(2)
const projectIndex = args.indexOf('--project')
if (projectIndex !== -1 && !args[projectIndex + 1])
	throw new Error('--project 缺少路径')
const target = path.resolve(
	root,
	projectIndex === -1 ? '.' : args[projectIndex + 1]!,
)
const manifest = readJson<{
	'uni-app-x': { vapor?: boolean; 'vapor-default-script-lang'?: string }
}>(path.join(target, 'manifest.json'))
const nodeReady =
	compareVersions(process.versions.node, projectConfig.nodeMinimum) >= 0
const hbuilderx = hbuilderxInfo()
const vaporEnabled = manifest['uni-app-x'].vapor === true
const scriptLang =
	manifest['uni-app-x']['vapor-default-script-lang'] ??
	(vaporEnabled ? 'ts' : 'uts')
console.log(
	JSON.stringify(
		{
			phase: projectConfig.phase,
			project: target,
			node: {
				version: process.versions.node,
				minimum: projectConfig.nodeMinimum,
				ready: nodeReady,
			},
			hbuilderx: {
				expected: {
					version: projectConfig.hbuilderxCandidate,
					compiler: projectConfig.hbuilderxCompiler,
				},
				...hbuilderx,
			},
			vaporEnabled,
			scriptLang,
			validation:
				'仅检查本项目配置与本机工具链指纹，不代表真实编译、运行或多端验收。',
		},
		null,
		2,
	),
)
if (
	!nodeReady ||
	(args.includes('--strict') &&
		(!hbuilderx.ready || !vaporEnabled || scriptLang !== 'ts'))
)
	process.exitCode = 1
