import test from 'node:test'
import assert from 'node:assert/strict'
import { avatarSize } from '../uni_modules/kit-ui/components/k-avatar/model.ts'
import {
	tagSize,
	tagAppearance,
} from '../uni_modules/kit-ui/components/k-tag/model.ts'
import { gridRoute } from '../uni_modules/kit-ui/components/k-grid/model.ts'
import { collapseChangeEvent } from '../uni_modules/kit-ui/components/k-collapse/model.ts'
import {
	displayText,
	textSize,
} from '../uni_modules/kit-ui/components/k-text/model.ts'
import { themeTokens } from '../uni_modules/kit-ui/theme/tokens.ts'

test('原 Avatar/Tag 合法长度保留单位，不人为截断有效输入', () => {
	assert.equal(avatarSize('80rpx').css, '80rpx')
	assert.equal(avatarSize('800px').css, '800px')
	assert.equal(avatarSize('2.5rem').css, '2.5rem')
	assert.equal(textSize(themeTokens.light, 10), '10px')
	assert.equal(avatarSize('small').css, '32px')
	assert.equal(avatarSize('constructor').css, '40px')
	assert.deepEqual(tagSize('medium'), {
		font: '14px',
		height: '32px',
		padding: '12px',
	})
	assert.deepEqual(tagSize('18rpx'), {
		font: '18rpx',
		height: '26rpx',
		padding: '13.5rpx',
	})
	assert.equal(tagSize('64px').font, '64px')
})
test('Tag 保留原 filled 浅色底，并以独立 solid 提供新增实色形态', () => {
	for (const theme of [themeTokens.light, themeTokens.dark]) {
		assert.notEqual(
			tagAppearance(theme, 'primary', 'filled').backgroundColor,
			theme.colorPrimary,
		)
		assert.notEqual(
			tagAppearance(theme, 'primary', 'filled').color,
			tagAppearance(theme, 'primary', 'filled').backgroundColor,
		)
		assert.equal(
			tagAppearance(theme, 'primary', 'solid').backgroundColor,
			theme.colorPrimary,
		)
		assert.equal(
			tagAppearance(theme, 'primary', 'solid').color,
			theme.colorOnPrimary,
		)
	}
})
test('Grid 原 to 路由复用单一解析，url 优先，replace 不覆盖其他导航类型', () => {
	assert.deepEqual(gridRoute('', '/pages/old', false, 'switchTab'), {
		url: '/pages/old',
		type: 'switchTab',
	})
	assert.deepEqual(gridRoute('/pages/url', '/pages/to', false, 'navigateTo'), {
		url: '/pages/url',
		type: 'navigateTo',
	})
	assert.equal(
		gridRoute('', '/pages/old', true, 'navigateTo').type,
		'redirectTo',
	)
	assert.equal(gridRoute('', '/pages/old', true, 'reLaunch').type, 'reLaunch')
})
test('Collapse change 保留原手风琴对象/多选数组，完整值由 v-model 独立更新', () => {
	const items = [
		{ id: 'a', name: 0, disabled: false },
		{ id: 'b', name: 'next', disabled: false },
	]
	const detail = { name: 'next', index: 1, expanded: true, value: [0, 'next'] }
	assert.deepEqual(collapseChangeEvent(items, [0, 'next'], false, detail), {
		detail: [
			{ name: 0, index: 0 },
			{ name: 'next', index: 1 },
		],
	})
	assert.deepEqual(collapseChangeEvent(items, 'next', true, detail), {
		detail: { name: 'next', index: 1, expanded: true },
	})
})
test('Text 原 space/decode 不透传废弃属性，用显示转换保留合法用法', () => {
	assert.equal(displayText('a b', 'emsp', false), 'a\u2003b')
	assert.equal(
		displayText('&lt;标签&gt; &#x1f600; &#65;', '', true),
		'<标签> 😀 A',
	)
	assert.equal(
		displayText('&unknown; &#x110000;', '', true),
		'&unknown; &#x110000;',
	)
	assert.equal(displayText('&lt;', '', false), '&lt;')
})

test('原无受控值 Collapse 保留 Item.expanded 初始化，受控值仍优先', async () => {
	const { createCollapseState } = await import(
		'../uni_modules/kit-ui/components/k-collapse/model.ts'
	)
	const options = { accordion: false, disabled: false }
	const state = createCollapseState(
		() => options,
		() => {},
	)
	state.set({ id: 'a', name: 'a', disabled: false, expanded: true })
	assert.equal(state.expanded('a'), true)
	state.toggle('a')
	assert.equal(state.expanded('a'), false)
	state.set({ id: 'a', name: 'a', disabled: false, expanded: false })
	state.set({ id: 'a', name: 'a', disabled: false, expanded: true })
	assert.equal(state.expanded('a'), true)
})
