import { inject, onScopeDispose, provide } from 'vue'
import {
	createThemeContext,
	createThemeObserver,
	type ThemeContext,
} from './engine.ts'
import { hostThemeSource } from './host.ts'
import type { ThemeProps } from './model.ts'

const key = 'kit-ui:theme'
const host = createThemeObserver(hostThemeSource)
const defaults = createThemeContext({}, host.mode)

export function useKitTheme(): ThemeContext {
	const inherited = inject<ThemeContext | null>(key, null)
	if (inherited) return inherited
	onScopeDispose(host.acquire())
	return defaults
}

export function provideKitTheme(props: ThemeProps): ThemeContext {
	const context = createThemeContext(props, host.mode, useKitTheme())
	provide(key, context)
	return context
}

export type { ThemeContext } from './engine.ts'
export type {
	ThemeConfig,
	ThemeMode,
	ThemeOverrides,
	ResolvedTheme,
} from './model.ts'
export type { ThemeTokens, ThemeTokenName } from './tokens.ts'
