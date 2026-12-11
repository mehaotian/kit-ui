import type { ThemeSource } from './engine.ts'

export const hostThemeSource: ThemeSource = {
	read() {
		if (typeof uni === 'undefined') return 'light'
		const info = uni.getAppBaseInfo()
		// #ifdef APP
		{
			if (info.appTheme === 'light' || info.appTheme === 'dark')
				return info.appTheme
			return uni.getDeviceInfo().osTheme === 'dark' ? 'dark' : 'light'
		}
		// #endif
		// #ifndef APP
		return info.hostTheme === 'dark' ? 'dark' : 'light'
		// #endif
	},
	subscribe(callback) {
		if (typeof uni === 'undefined') return () => {}
		// #ifdef APP
		{
			const id = uni.onAppThemeChange((event) =>
				callback(event.appTheme === 'dark' ? 'dark' : 'light'),
			)
			return () => uni.offAppThemeChange(id)
		}
		// #endif
		// #ifndef APP
		{
			const id = uni.onHostThemeChange((event) =>
				callback(event.hostTheme === 'dark' ? 'dark' : 'light'),
			)
			return () => uni.offHostThemeChange(id)
		}
		// #endif
	},
}
