import assert from 'node:assert/strict'
import test from 'node:test'
import { reactive, ref, watchEffect, effectScope } from 'vue'
import {
	createThemeContext,
	createThemeObserver,
} from '../uni_modules/kit-ui/theme/engine.ts'
import {
	cssTokenName,
	themeVariables,
} from '../uni_modules/kit-ui/theme/model.ts'
import { themeTokens } from '../uni_modules/kit-ui/theme/tokens.ts'

test('共享主题监听只注册一次，最后释放、重复释放及过期回调安全', () => {
	let current = 'dark'
	let starts = 0
	let stops = 0
	const callbacks = []
	const source = createThemeObserver({
		read: () => current,
		subscribe: (callback) => {
			starts++
			callbacks.push(callback)
			return () => {
				stops++
			}
		},
	})
	const first = source.acquire()
	const second = source.acquire()
	assert.equal(starts, 1)
	assert.equal(source.mode.value, 'dark')
	callbacks[0]('light')
	assert.equal(source.mode.value, 'light')
	first()
	first()
	assert.equal(stops, 0)
	second()
	assert.equal(stops, 1)
	current = 'dark'
	const third = source.acquire()
	callbacks[0]('light')
	assert.equal(source.mode.value, 'dark')
	callbacks[1]('light')
	assert.equal(source.mode.value, 'light')
	third()
	assert.equal(stops, 2)
})

test('嵌套继承、显式模式与 auto 独立跟随宿主，覆盖按每层每模式合并', () => {
	const host = ref('light')
	const parentProps = reactive({
		mode: 'dark',
		theme: {
			colorPrimary: '#111111',
			light: { bgColor: '#eeeeee' },
			dark: { bgColor: '#222222' },
		},
	})
	const parent = createThemeContext(parentProps, host)
	const inherited = createThemeContext({}, host, parent)
	assert.equal(inherited.resolvedMode.value, 'dark')
	assert.equal(inherited.tokens.value.bgColor, '#222222')
	const localProps = reactive({ mode: 'light', theme: { bgColor: '#ffffff' } })
	const local = createThemeContext(localProps, host, parent)
	assert.equal(local.tokens.value.bgColor, '#ffffff')
	assert.equal(local.tokens.value.colorPrimary, '#111111')
	assert.equal(
		local.tokens.value.textColorPrimary,
		themeTokens.light.textColorPrimary,
	)
	const automatic = createThemeContext({ mode: 'auto' }, host, parent)
	assert.equal(automatic.resolvedMode.value, 'light')
	assert.equal(automatic.tokens.value.bgColor, '#eeeeee')
	host.value = 'dark'
	assert.equal(automatic.resolvedMode.value, 'dark')
	assert.equal(automatic.tokens.value.bgColor, '#222222')
	parentProps.mode = 'light'
	assert.equal(inherited.resolvedMode.value, 'light')
	assert.equal(local.tokens.value.bgColor, '#ffffff')
})

test('配置对象替换、删键、撤销和空值回退，不残留旧变量或丢失 0', () => {
	const props = reactive({
		theme: {
			colorPrimary: '#123456',
			spacingMd: '0px',
			dark: { colorPrimary: '#abcdef' },
		},
	})
	const host = ref('light')
	const theme = createThemeContext(props, host)
	assert.equal(theme.style.value['--k-color-primary'], '#123456')
	assert.equal(theme.style.value['--k-spacing-md'], '0px')
	props.theme = { colorPrimary: '#654321' }
	assert.equal(theme.style.value['--k-color-primary'], '#654321')
	assert.equal(theme.style.value['--k-spacing-md'], undefined)
	host.value = 'dark'
	assert.equal(theme.tokens.value.colorPrimary, '#654321')
	delete props.theme.colorPrimary
	assert.equal(theme.tokens.value.colorPrimary, themeTokens.dark.colorPrimary)
	props.theme = { colorPrimary: '', bgColor: null, wrongToken: 'red' }
	assert.deepEqual(theme.style.value, {})
	assert.equal(theme.tokens.value.bgColor, themeTokens.dark.bgColor)
	props.theme = undefined
	assert.equal(theme.tokens.value, themeTokens.dark)
})

test('默认无 Config 复用只读默认令牌，自动主题不重写空内联样式', () => {
	const host = ref('light')
	const theme = createThemeContext({}, host)
	assert.equal(theme.mode.value, 'auto')
	assert.equal(theme.tokens.value, themeTokens.light)
	let styleUpdates = 0
	const scope = effectScope()
	scope.run(() =>
		watchEffect(
			() => {
				void theme.style.value
				styleUpdates++
			},
			{ flush: 'sync' },
		),
	)
	host.value = 'dark'
	assert.equal(theme.tokens.value, themeTokens.dark)
	assert.equal(styleUpdates, 1)
	assert.deepEqual(theme.style.value, {})
	scope.stop()
})

test('局部固定亮色会重置仅暗色覆盖的祖先 CSS 变量，和实色一致', () => {
	const host = ref('dark')
	const parent = createThemeContext(
		{ mode: 'dark', theme: { dark: { bgColor: '#123456' } } },
		host,
	)
	const child = createThemeContext({ mode: 'light' }, host, parent)
	assert.equal(parent.style.value['--k-bg-color'], '#123456')
	assert.equal(child.style.value['--k-bg-color'], themeTokens.light.bgColor)
	assert.equal(child.tokens.value.bgColor, themeTokens.light.bgColor)
})

test('CSS 命名、旧别名与实色来自同一覆盖', () => {
	assert.equal(cssTokenName('colorPrimary500'), 'color-primary-500')
	const values = { colorError: '#b91c1c', textColorPrimary: '#123456' }
	const css = themeVariables(values)
	assert.equal(css['--k-color-danger'], values.colorError)
	assert.equal(css['--k-text-color'], values.textColorPrimary)
})

function contrast(first, second) {
	const luminance = (hex) => {
		const channels = [1, 3, 5]
			.map((index) => parseInt(hex.slice(index, index + 2), 16) / 255)
			.map((value) =>
				value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
			)
		return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
	}
	const a = luminance(first),
		b = luminance(second)
	return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

test('默认亮暗语义文字与填充色对达到 4.5:1，使用实际令牌计算', () => {
	for (const [mode, tokens] of Object.entries(themeTokens)) {
		for (const role of ['Primary', 'Success', 'Warning', 'Error', 'Info']) {
			assert.ok(
				contrast(tokens['color' + role], tokens['colorOn' + role]) >= 4.5,
				`${mode} ${role} 填充色对`,
			)
			assert.ok(
				contrast(tokens['color' + role], tokens.bgColor) >= 4.5,
				`${mode} ${role} 文字`,
			)
		}
		for (const key of [
			'textColorPrimary',
			'textColorSecondary',
			'textColorTertiary',
			'textColorPlaceholder',
		]) {
			assert.ok(contrast(tokens[key], tokens.bgColor) >= 4.5, `${mode} ${key}`)
		}
	}
})
