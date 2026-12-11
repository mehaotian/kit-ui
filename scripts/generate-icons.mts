import fs from 'node:fs'
import path from 'node:path'
import { root, readJson } from './lib/project.mts'

const directory = path.join(root, 'uni_modules/kit-ui/components/k-icon/fonts')
const source = readJson<{
	glyphs: { name?: string; font_class?: string; unicode: string }[]
}>(path.join(directory, 'k-icon.json'))
const mapping = new Map<string, string>()
for (const glyph of source.glyphs) {
	if (!/^[\da-f]+$/i.test(glyph.unicode))
		throw new Error(`图标码点无效：${glyph.unicode}`)
	const character = String.fromCodePoint(parseInt(glyph.unicode, 16))
	for (const name of [glyph.font_class, glyph.name]) {
		if (!name) continue
		if (mapping.has(name) && mapping.get(name) !== character)
			throw new Error(`图标别名冲突：${name}`)
		mapping.set(name, character)
	}
}
const entries = [...mapping].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
const header = '// 由 scripts/generate-icons.mts 生成，请勿手改。\n'
const outputs = {
	'k-icon.ts':
		header +
		'export const ICON_UNICODE_MAP: Readonly<Record<string, string>> = Object.freeze({\n' +
		entries
			.map(
				([name, value]) =>
					`\t${JSON.stringify(name)}: ${JSON.stringify(value)},`,
			)
			.join('\n') +
		'\n})\n',
	'k-icon-base64.ts':
		header +
		`export const base64 = 'data:font/ttf;base64,${fs.readFileSync(path.join(directory, 'k-icon.ttf')).toString('base64')}'\n`,
}
let failed = false
for (const [name, content] of Object.entries(outputs)) {
	const file = path.join(directory, name)
	if (process.argv.includes('--check')) {
		if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== content) {
			console.error(`图标产物不同步：${name}`)
			failed = true
		}
	} else fs.writeFileSync(file, content)
}
if (!process.argv.includes('--check'))
	console.log(`生成 ${entries.length} 个图标映射；字体从实际 TTF 同源生成。`)
process.exitCode = failed ? 1 : 0
