import test from 'node:test'
import assert from 'node:assert/strict'
import { reactive } from 'vue'
import {
	formatDate,
	formatPrice,
	maskText,
	textSize,
	textColor,
} from '../uni_modules/kit-ui/components/k-text/model.ts'
import { tagAppearance } from '../uni_modules/kit-ui/components/k-tag/model.ts'
import {
	avatarInitials,
	avatarSize,
} from '../uni_modules/kit-ui/components/k-avatar/model.ts'
import { resolveCol } from '../uni_modules/kit-ui/components/k-row/model.ts'
import {
	createItemRegistry,
	gridColumns,
	gridCellWidth,
} from '../uni_modules/kit-ui/components/k-grid/model.ts'
import { createTimelineRegistry } from '../uni_modules/kit-ui/components/k-timeline/model.ts'
import { themeTokens } from '../uni_modules/kit-ui/theme/tokens.ts'
test('Text 保留零和空值，严格金额不吞后缀，小数位非法输入不会抛 RangeError', () => {
	assert.equal(formatPrice(0), '¥0.00')
	assert.equal(formatPrice(''), '')
	assert.equal(formatPrice('12x'), '12x')
	assert.equal(formatPrice(1234.5, { digits: 1 }), '¥1,234.5')
	assert.equal(formatPrice(2, { digits: -10 }), '¥2')
	assert.doesNotThrow(() => formatPrice(2, { digits: Infinity }))
	assert.doesNotThrow(() => formatPrice(2, { digits: 999 }))
	assert.equal(formatDate('invalid'), 'invalid')
	assert.equal(
		formatDate('2026-12-08T10:30:45', { format: 'YYYY/MM/DD HH:mm:ss' }),
		'2026/12/08 10:30:45',
	)
	assert.notEqual(formatDate(0), '')
	assert.equal(textSize(themeTokens.light, 'xs'), '12px')
	assert.equal(textSize(themeTokens.light, 'constructor'), '14px')
	assert.equal(
		textColor(themeTokens.light, 'toString'),
		themeTokens.light.textColorPrimary,
	)
	assert.equal(
		tagAppearance(themeTokens.light, 'constructor', 'filled').color,
		themeTokens.light.textColorSecondary,
	)
})
test('Text mask 非法邮箱保持原文，负长度/非有限参数有界，按码点处理姓名', () => {
	assert.equal(maskText('not-email', { type: 'email' }), 'not-email')
	assert.equal(
		maskText('abcdef@example.cn', { type: 'email' }),
		'abc***@example.cn',
	)
	assert.equal(maskText('13812345678', { type: 'phone' }), '138****5678')
	assert.equal(maskText('林晓', { type: 'name' }), '林*')
	assert.equal(maskText('😀张三', { type: 'name' }), '😀**')
	assert.equal(maskText('abc', { startLen: -3, endLen: Infinity }), '***')
})
test('Avatar 缩写过滤多余空白并保留 Unicode，尺寸非有限值不产生 NaN CSS', () => {
	assert.equal(avatarInitials('  kit   ui '), 'KU')
	assert.equal(avatarInitials('林晓'), '林晓')
	assert.equal(avatarInitials('   '), '')
	assert.equal(avatarSize(NaN).css, '40px')
	assert.equal(avatarSize('56px').css, '56px')
	assert.equal(avatarSize(-10).css, '40px')
})
test('Tag 柔和色对在亮暗有可读性，主题覆盖继续生效，solid 保持实色职责', () => {
	function luminance(hex) {
		const rgb = hex
			.slice(1)
			.match(/../g)
			.map((c) => parseInt(c, 16) / 255)
		const linear = rgb.map((v) =>
			v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
		)
		return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722
	}
	function contrast(a, b) {
		const x = luminance(a),
			y = luminance(b)
		return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
	}
	for (const theme of [themeTokens.light, themeTokens.dark]) {
		for (const role of [
			'default',
			'primary',
			'success',
			'warning',
			'error',
			'info',
		]) {
			const filled = tagAppearance(theme, role, 'filled')
			assert.ok(contrast(filled.color, filled.backgroundColor) >= 4.5, role)
			const outlined = tagAppearance(theme, role, 'outlined')
			assert.ok(contrast(outlined.color, theme.bgColor) >= 4.5, role)
			assert.equal(outlined.color, filled.color)
			assert.equal(outlined.backgroundColor, 'transparent')
		}
	}
	const custom = {
		...themeTokens.light,
		colorPrimary: '#7c3aed',
		colorPrimaryBg: '#f5f3ff',
	}
	assert.notDeepEqual(
		tagAppearance(custom, 'primary', 'filled'),
		tagAppearance(themeTokens.light, 'primary', 'filled'),
	)
	assert.equal(
		tagAppearance(custom, 'primary', 'solid').backgroundColor,
		'#7c3aed',
	)
	assert.equal(
		tagAppearance(
			{ ...custom, colorPrimary: 'rgb(80, 60, 120)' },
			'primary',
			'text',
		).color,
		'rgb(80, 60, 120)',
	)
})
test('Col 响应式配置累计覆盖，零值不丢失；窗口/props 改变重新解析，越界有界', () => {
	const props = reactive({
		span: 24,
		xs: 12,
		sm: { span: 8, offset: 2 },
		md: { span: 0 },
		lg: 6,
	})
	assert.deepEqual(resolveCol(props, 400), {
		span: 12,
		offset: 0,
		push: 0,
		pull: 0,
	})
	assert.deepEqual(resolveCol(props, 800), {
		span: 0,
		offset: 2,
		push: 0,
		pull: 0,
	})
	props.md = { span: 16 }
	assert.equal(resolveCol(props, 800).span, 16)
	assert.equal(resolveCol(props, 1100).span, 6)
	assert.equal(resolveCol({ span: NaN, offset: 100 }, 500).span, 24)
})
test('Grid 注册/显式排序/移除更新索引，列数和大间距不会产生负宽度', () => {
	const registry = createItemRegistry()
	registry.set({ id: 'a', order: 0 })
	registry.set({ id: 'b', order: 1 })
	registry.set({ id: 'c', order: 2 })
	registry.set({ id: 'c', order: -1 })
	assert.equal(registry.index('c'), 0)
	registry.remove('a')
	assert.equal(registry.index('b'), 1)
	assert.equal(gridColumns(0), 1)
	assert.equal(gridColumns(NaN), 4)
	assert.equal(gridCellWidth(320, 3, 10), 100)
	assert.equal(gridCellWidth(20, 3, 40), 0)
})
test('Timeline 删项/label 改变/顺序和 pending 注册后，末项与标签列同步释放', () => {
	const registry = createTimelineRegistry()
	registry.set({ id: 'a', label: '09:00', order: 0 })
	registry.set({ id: 'b', label: '', order: 1 })
	assert.equal(registry.last('b'), true)
	assert.equal(registry.showLabel(), true)
	registry.remove('a')
	assert.equal(registry.showLabel(), false)
	registry.set({ id: 'pending', label: '', order: 999 })
	assert.equal(registry.last('b'), false)
	registry.remove('pending')
	assert.equal(registry.last('b'), true)
	registry.remove('b')
	assert.equal(registry.items.value.length, 0)
})
