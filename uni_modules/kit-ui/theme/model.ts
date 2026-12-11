import {
	themeTokens,
	tokenNames,
	type ThemeTokenName,
	type ThemeTokens,
} from './tokens.ts'

export type ThemeMode = 'auto' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'
export type ThemeOverrides = Partial<Record<ThemeTokenName, string>>
export type ThemeConfig = ThemeOverrides & {
	light?: ThemeOverrides
	dark?: ThemeOverrides
}
export type ThemeLayers = Record<ResolvedTheme, ThemeOverrides>
export type ThemeProps = { mode?: ThemeMode; theme?: ThemeConfig }

const names = new Set<string>(tokenNames)
export const emptyOverrides: ThemeLayers = Object.freeze({
	light: Object.freeze({}),
	dark: Object.freeze({}),
})

// 只保留已公开令牌，空值表示撤销本层覆盖，0px / 0 等字符串保留。
function merge(...sources: (ThemeOverrides | undefined)[]): ThemeOverrides {
	const result: ThemeOverrides = {}
	for (const source of sources) {
		if (!source) continue
		for (const key of Object.keys(source)) {
			if (!names.has(key)) continue
			const value = source[key as ThemeTokenName]
			if (typeof value === 'string' && value.trim() !== '')
				result[key as ThemeTokenName] = value
		}
	}
	return result
}

export function mergeTheme(
	parent: ThemeLayers,
	local?: ThemeConfig,
): ThemeLayers {
	return {
		light: merge(parent.light, local, local?.light),
		dark: merge(parent.dark, local, local?.dark),
	}
}

export function resolveTokens(
	mode: ResolvedTheme,
	overrides: ThemeOverrides,
): ThemeTokens {
	return Object.keys(overrides).length
		? Object.freeze({ ...themeTokens[mode], ...overrides })
		: themeTokens[mode]
}

export function cssTokenName(name: string): string {
	return name
		.replace(/([a-zA-Z])(\d)/g, '$1-$2')
		.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase())
}

// 旧 CSS 命名兼容，不再维护第二份实色。
export const cssAliases: Record<string, string> = {
	'text-color': 'text-color-primary',
	'color-danger': 'color-error',
	'color-danger-light': 'color-error-light',
	'color-danger-dark': 'color-error-dark',
	'color-danger-gradient': 'color-error-gradient',
	'color-danger-active': 'color-error-active',
	'color-danger-bg': 'color-error-bg',
	'gradient-danger': 'gradient-error',
	'gradient-danger-active': 'gradient-error-active',
	'shadow-danger': 'shadow-error',
}

export function themeVariables(
	overrides: ThemeOverrides,
): Record<string, string> {
	const style: Record<string, string> = {}
	for (const [key, value] of Object.entries(overrides))
		style['--k-' + cssTokenName(key)] = value
	for (const [alias, token] of Object.entries(cssAliases)) {
		const value = style['--k-' + token]
		if (value !== undefined) style['--k-' + alias] = value
	}
	return style
}
