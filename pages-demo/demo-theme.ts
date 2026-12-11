import { computed, ref } from 'vue'
import {
	provideKitTheme,
	type ThemeMode,
} from '../uni_modules/kit-ui/theme/context.ts'
import { themeVariables } from '../uni_modules/kit-ui/theme/model.ts'
const mode = ref<ThemeMode>('auto')
export function useDemoTheme() {
	const theme = provideKitTheme({
		get mode() {
			return mode.value
		},
	})
	const style = computed(() =>
		themeVariables(
			Object.fromEntries(
				[
					'bgColor',
					'bgColorPage',
					'bgColorActive',
					'bgColorDisabled',
					'textColorPrimary',
					'textColorSecondary',
					'textColorRegular',
					'textColorPlaceholder',
					'textColorDisabled',
					'borderColor',
					'borderColorLight',
					'borderColorDarker',
					'colorPrimary',
					'colorPrimaryBg',
					'colorSuccess',
					'colorWarning',
					'colorError',
					'colorInfo',
					'colorOnPrimary',
					'colorOnSuccess',
					'colorOnWarning',
					'colorOnError',
					'colorOnInfo',
					'gradientPrimary',
					'gradientSuccess',
					'gradientWarning',
					'gradientError',
					'gradientInfo',
					'boxShadowSm',
				].map((key) => [
					key,
					theme.tokens.value[key as keyof typeof theme.tokens.value],
				]),
			),
		),
	)
	return {
		mode,
		style,
		set: (value: ThemeMode) => {
			mode.value = value
		},
	}
}
