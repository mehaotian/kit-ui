import { computed, shallowRef, type ComputedRef, type Ref } from 'vue'
import {
	emptyOverrides,
	mergeTheme,
	resolveTokens,
	themeVariables,
	type ResolvedTheme,
	type ThemeLayers,
	type ThemeMode,
	type ThemeProps,
} from './model.ts'
import { themeTokens, type ThemeTokens, type ThemeTokenName } from './tokens.ts'

export interface ThemeSource {
	read(): ResolvedTheme
	subscribe(callback: (theme: ResolvedTheme) => void): () => void
}

export function createThemeObserver(source: ThemeSource) {
	const mode = shallowRef<ResolvedTheme>('light')
	let users = 0
	let generation = 0
	let stop: (() => void) | undefined
	return {
		mode: mode as Readonly<Ref<ResolvedTheme>>,
		acquire() {
			if (users === 0) {
				mode.value = source.read()
				const current = ++generation
				stop = source.subscribe((next) => {
					if (generation === current) mode.value = next
				})
			}
			users++
			let active = true
			return () => {
				if (!active) return
				active = false
				if (--users === 0) {
					generation++
					const dispose = stop
					stop = undefined
					dispose?.()
				}
			}
		},
	}
}

export interface ThemeContext {
	mode: ComputedRef<ThemeMode>
	resolvedMode: ComputedRef<ResolvedTheme>
	overrides: ComputedRef<ThemeLayers>
	tokens: ComputedRef<ThemeTokens>
	style: ComputedRef<Record<string, string>>
}

export function createThemeContext(
	props: ThemeProps,
	host: Readonly<Ref<ResolvedTheme>>,
	parent?: ThemeContext,
): ThemeContext {
	const mode = computed(() => props.mode ?? parent?.mode.value ?? 'auto')
	const resolvedMode = computed(() =>
		mode.value === 'auto' ? host.value : mode.value,
	)
	const overrides = computed(() =>
		props.theme
			? mergeTheme(parent?.overrides.value ?? emptyOverrides, props.theme)
			: (parent?.overrides.value ?? emptyOverrides),
	)
	const tokens = computed(() =>
		resolveTokens(resolvedMode.value, overrides.value[resolvedMode.value]),
	)
	// 默认无覆盖时不生成完整令牌内联样式；有覆盖也仅在提供者处转换一次。
	const emptyStyle = Object.freeze({})
	const styles = computed(() => {
		const layers = overrides.value
		const keys = [
			...new Set([...Object.keys(layers.light), ...Object.keys(layers.dark)]),
		] as ThemeTokenName[]
		if (keys.length === 0) return { light: emptyStyle, dark: emptyStyle }
		// 为另一模式独有的覆盖补回本模式默认值，避免 DOM 祖先变量穿过局部模式。
		const build = (mode: ResolvedTheme) =>
			themeVariables(
				Object.fromEntries(
					keys.map((key) => [key, layers[mode][key] ?? themeTokens[mode][key]]),
				),
			)
		return { light: build('light'), dark: build('dark') }
	})
	const style = computed(() =>
		styles.value.light === emptyStyle && styles.value.dark === emptyStyle
			? emptyStyle
			: styles.value[resolvedMode.value],
	)
	return { mode, resolvedMode, overrides, tokens, style }
}
