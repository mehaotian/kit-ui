import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {
	ICON_UNICODE_MAP,
	getIconUnicode,
	hasIcon,
	getIconBaseName,
	getIconVariants,
} from '../uni_modules/kit-ui/components/k-icon/fonts/k-icon.uts'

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
