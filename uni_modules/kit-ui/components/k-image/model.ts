import { shallowRef } from 'vue'
export type ImageStatus = 'empty' | 'loading' | 'loaded' | 'error'
export function imageDimension(value: string | number | undefined) {
	if (typeof value === 'number')
		return Number.isFinite(value) ? `${Math.max(0, value)}px` : undefined
	return value && /^\d+(?:\.\d+)?$/.test(value)
		? `${value}px`
		: value || undefined
}
export function createImageSource<Load, Failure>(
	loaded: (event: Load) => void,
	failed: (event: Failure) => void,
) {
	let version = 0,
		alive = true,
		urls: string[] = [],
		index = 0
	type Request = {
		id: number
		src: string
		status: ImageStatus
		load: (event: Load) => void
		error: (event: Failure) => void
	}
	const state = shallowRef<Request>({
		id: 0,
		src: '',
		status: 'empty',
		load: () => {},
		error: () => {},
	})
	function request() {
		const id = ++version,
			src = urls[index] || ''
		state.value = {
			id,
			src,
			status: src ? 'loading' : 'empty',
			load(event) {
				if (!alive || id !== version || state.value.status !== 'loading') return
				state.value = { ...state.value, status: 'loaded' }
				loaded(event)
			},
			error(event) {
				if (!alive || id !== version || state.value.status !== 'loading') return
				if (index + 1 < urls.length) {
					index++
					request()
					return
				}
				state.value = { ...state.value, status: 'error' }
				failed(event)
			},
		}
	}
	return {
		state,
		reset(src: string, fallback: readonly string[]) {
			if (!alive) return
			urls = src
				? [
						...new Set(
							[src, ...fallback].filter(
								(s) => typeof s === 'string' && s.trim() !== '',
							),
						),
					]
				: []
			index = 0
			request()
		},
		dispose() {
			alive = false
			version++
		},
	}
}
