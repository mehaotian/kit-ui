import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { compareVersions, readJson, root } from './lib/project.mts'

const config = readJson<{
	phase: string
	nodeMinimum: string
	hbuilderxMinimum: string
	hbuilderxCandidate: string
}>(path.join(root, 'project.config.json'))
const manifest = readJson<{ 'uni-app-x': { vapor?: boolean } }>(
	path.join(root, 'manifest.json'),
)
const candidates = process.env.KIT_UI_HBUILDERX
	? [process.env.KIT_UI_HBUILDERX]
	: ['/Applications/HBuilderX.app', '/Applications/HBuilderX-Alpha.app']
const installed = candidates
	.filter((p) => fs.existsSync(p))
	.map((app) => {
		const result = spawnSync(
			'/usr/libexec/PlistBuddy',
			[
				'-c',
				'Print :CFBundleShortVersionString',
				path.join(app, 'Contents/Info.plist'),
			],
			{ encoding: 'utf8' },
		)
		return {
			path: app,
			version: result.status === 0 ? result.stdout.trim() : null,
		}
	})
const nodeReady =
	compareVersions(process.versions.node, config.nodeMinimum) >= 0
const compilerReady = installed.some(
	(app) => app.version === config.hbuilderxCandidate,
)
const vaporEnabled = manifest['uni-app-x'].vapor === true
console.log(
	JSON.stringify(
		{
			phase: config.phase,
			node: {
				version: process.versions.node,
				minimum: config.nodeMinimum,
				ready: nodeReady,
			},
			hbuilderx: {
				candidate: config.hbuilderxCandidate,
				minimum: config.hbuilderxMinimum,
				installed,
				candidateAvailable: compilerReady,
			},
			vaporEnabled,
			validation:
				'尚需真实 HBuilderX 编译、基座与设备验收；本命令只检查环境和配置。',
		},
		null,
		2,
	),
)
if (
	!nodeReady ||
	(process.argv.includes('--strict') && (!compilerReady || !vaporEnabled))
)
	process.exitCode = 1
