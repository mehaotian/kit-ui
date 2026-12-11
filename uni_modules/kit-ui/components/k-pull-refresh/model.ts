import { computed, ref } from 'vue'
export function refreshNumber(
	value: string | number,
	fallback: number,
	min = 0,
) {
	const number =
		typeof value === 'number'
			? value
			: /^\d+(?:\.\d+)?$/.test(value.trim())
				? Number(value)
				: NaN
	return Number.isFinite(number)
		? Math.max(min, Math.min(60000, number))
		: fallback
}
export function createPullRefreshState(
	read: () => {
		loading: boolean
		disabled: boolean
		threshold: string | number
		completeDuration: string | number
		completeText: string
	},
	update: (loading: boolean) => void,
	refresh: () => void,
) {
	const phase = ref<'idle' | 'loading' | 'complete'>(
			read().loading ? 'loading' : 'idle',
		),
		distance = ref(0)
	let timer: ReturnType<typeof setTimeout> | undefined,
		disposed = false,
		shown = true
	function clear() {
		clearTimeout(timer)
		timer = undefined
	}
	function finish(notify = true) {
		if (disposed || phase.value !== 'loading') return
		clear()
		distance.value = 0
		const duration = refreshNumber(read().completeDuration, 600)
		phase.value = shown && read().completeText && duration ? 'complete' : 'idle'
		if (phase.value === 'complete')
			timer = setTimeout(() => {
				timer = undefined
				if (!disposed) phase.value = 'idle'
			}, duration)
		if (notify) update(false)
	}
	return {
		phase,
		distance,
		status: computed(() =>
			phase.value !== 'idle'
				? phase.value
				: distance.value >= refreshNumber(read().threshold, 45, 1)
					? 'loosing'
					: distance.value > 0
						? 'pulling'
						: 'idle',
		),
		active: computed(() => phase.value !== 'idle'),
		pull(value: number) {
			if (!disposed && !read().disabled && phase.value === 'idle')
				distance.value = Number.isFinite(value) ? Math.max(0, value) : 0
		},
		start() {
			if (disposed || read().disabled || phase.value === 'loading') return
			clear()
			distance.value = 0
			phase.value = 'loading'
			update(true)
			refresh()
		},
		sync(loading: boolean) {
			if (disposed) return
			if (loading) {
				clear()
				phase.value = 'loading'
				distance.value = 0
			} else finish(false)
		},
		restore() {
			if (phase.value === 'idle') distance.value = 0
		},
		finish,
		show() {
			shown = true
		},
		hide() {
			shown = false
			clear()
			distance.value = 0
			if (phase.value === 'complete') phase.value = 'idle'
		},
		dispose() {
			disposed = true
			clear()
			distance.value = 0
			phase.value = 'idle'
		},
	}
}
