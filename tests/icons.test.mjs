import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {
	ICON_UNICODE_MAP,
	getIconUnicode,
	hasIcon,
	getIconBaseName,
	getIconVariants,
	getAllIconNames,
	getIconNamesByType,
	searchIcons,
} from '../uni_modules/kit-ui/components/k-icon/icons.ts'
import { createFontTask } from '../uni_modules/kit-ui/components/k-icon/font-task.ts'
import {
	parseIconSize,
	iconSource,
	resolveIconColor,
	buildSvgUrl,
} from '../uni_modules/kit-ui/components/k-icon/model.ts'
import { themeTokens } from '../uni_modules/kit-ui/theme/tokens.ts'

test('实际图标映射与源 JSON 的名称和码点完全一致', () => {
	const source = JSON.parse(
		fs.readFileSync(
			new URL(
				'../uni_modules/kit-ui/components/k-icon/fonts/k-icon.json',
				import.meta.url,
			),
			'utf8',
		),
	)
	const expected = Object.fromEntries(
		source.glyphs.flatMap(({ name, font_class, unicode }) =>
			[...new Set([name, font_class].filter(Boolean))].map((key) => [
				key,
				String.fromCodePoint(parseInt(unicode, 16)),
			]),
		),
	)
	assert.deepEqual(ICON_UNICODE_MAP, expected)
	assert.equal(getIconUnicode('not-a-kit-icon'), null)
	assert.equal(hasIcon('not-a-kit-icon'), false)
	assert.equal(hasIcon('toString'), false)
	assert.equal(getIconUnicode('__proto__'), null)
})

test('真实 TS 图标枚举、类型和搜索，不污染共享映射', () => {
	const names = getAllIconNames()
	assert.equal(names.length, 485)
	assert.deepEqual(names, [...names].sort())
	assert.deepEqual(
		searchIcons(' CHECK '),
		names.filter((name) => name.includes('check')),
	)
	assert.deepEqual(searchIcons(''), [])
	assert.deepEqual(searchIcons('not-a-kit-icon'), [])
	assert.ok(getIconNamesByType('line').every((name) => name.endsWith('-line')))
	names.length = 0
	assert.equal(getAllIconNames().length, 485)
})

test('字体初始化并发合并，成功复用，失败可显式重试', async () => {
	let loads = 0
	let fail = true
	const load = createFontTask(async () => {
		loads++
		if (fail) throw new Error('offline')
	})
	const first = load()
	assert.equal(first, load())
	await assert.rejects(first, /offline/)
	fail = false
	const retried = load()
	assert.equal(retried, load())
	await retried
	await load()
	assert.equal(loads, 2)
})

test('图标 URL、尺寸与亮暗实色解析，图片优先于冒号判断', () => {
	assert.equal(parseIconSize('sm'), '16px')
	assert.equal(parseIconSize('18.5'), '18.5px')
	assert.equal(parseIconSize(NaN), '20px')
	assert.equal(parseIconSize('0px'), '20px')
	assert.equal(parseIconSize('-1rem'), '20px')
	assert.equal(parseIconSize('1.5rem'), '1.5rem')
	assert.equal(iconSource('https://example.com/a.png?v=1'), 'image')
	assert.equal(iconSource('data:image/svg+xml;base64,abc'), 'image')
	assert.equal(iconSource('tabler:check'), 'svg')
	assert.equal(iconSource('check-line'), 'text')
	for (const tokens of Object.values(themeTokens)) {
		assert.equal(resolveIconColor('primary', tokens), tokens.colorPrimary)
		assert.equal(
			resolveIconColor('text-secondary', tokens),
			tokens.textColorSecondary,
		)
		assert.equal(
			resolveIconColor('var(--k-color-primary)', tokens),
			tokens.colorPrimary,
		)
		assert.ok(
			buildSvgUrl(
				'tabler:check',
				resolveIconColor('primary', tokens),
				'20px',
			).includes(encodeURIComponent(tokens.colorPrimary)),
		)
	}
	assert.equal(buildSvgUrl('invalid', 'red', '20px'), '')
})

test('图标变体从真实映射查询，不允许伪造配对', () => {
	assert.equal(getIconBaseName('arrow-left-line'), 'arrow-left')
	for (const name of Object.keys(ICON_UNICODE_MAP)) {
		const base = getIconBaseName(name)
		assert.deepEqual(
			getIconVariants(base),
			[base + '-fill', base + '-line', base].filter((key) =>
				Object.hasOwn(ICON_UNICODE_MAP, key),
			),
		)
	}
})

test('组件内置图标名称都存在于真实字体映射，避免空态和错误占位静默缺失', () => {
	const root = new URL('../uni_modules/kit-ui/components/', import.meta.url)
	for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue
		for (const file of fs.readdirSync(new URL(entry.name + '/', root))) {
			if (!file.endsWith('.uvue')) continue
			const source = fs.readFileSync(
				new URL(entry.name + '/' + file, root),
				'utf8',
			)
			const literals = [
				...source.matchAll(/<(?:KIcon|k-icon)\b[^>]*?\sname="([^"\n]+)"/g),
			].map((match) => match[1])
			const defaults = [
				...source.matchAll(
					/\b(?:icon|emptyIcon|closeIcon|expandIcon|loadingIcon|errorIcon|placeholderIcon):\s*'([^']+)'/g,
				),
			].map((match) => match[1])
			for (const name of [...literals, ...defaults]) {
				if (name.includes(':') || name.startsWith('/')) continue
				assert.ok(hasIcon(name), entry.name + '/' + file + ': ' + name)
			}
		}
	}
})
