import { computed, nextTick, ref } from 'vue'
export type PresenceEvent = 'open' | 'opened' | 'close' | 'closed'
export function durationMs(value: number, fallback = 300) {
	return Number.isFinite(value) ? Math.max(0, value) : fallback
}
// One bounded timeline owns mount/active/completion state for all overlay consumers.
export function createPresence(
	duration: () => number,
	notify: (event: PresenceEvent) => void,
	afterRender: (callback: () => void) => void = (callback) => {
		void nextTick(callback)
	},
) {
	const phase = ref<'closed' | 'enter-from' | 'enter' | 'open' | 'leave'>(
		'closed',
	)
	let desired = false,
		disposed = false,
		version = 0
	let timer: ReturnType<typeof setTimeout> | undefined
	const clear = () => {
		version++
		if (timer !== undefined) clearTimeout(timer)
		timer = undefined
	}
	const complete = (show: boolean) => {
		phase.value = show ? 'open' : 'closed'
		notify(show ? 'opened' : 'closed')
	}
	function set(show: boolean) {
		if (disposed || show === desired) return
		clear()
		desired = show
		phase.value = show ? 'enter-from' : 'leave'
		const token = version
		notify(show ? 'open' : 'close')
		if (token !== version || disposed) return
		const ms = durationMs(duration())
		if (ms === 0) {
			complete(show)
			return
		}
		if (!show) {
			timer = setTimeout(() => {
				timer = undefined
				if (token === version) complete(false)
			}, ms)
			return
		}
		afterRender(() => {
			if (token !== version || disposed) return
			timer = setTimeout(() => {
				if (token !== version || disposed) return
				phase.value = 'enter'
				timer = setTimeout(() => {
					timer = undefined
					if (token === version) complete(true)
				}, ms)
			}, 16)
		})
	}
	return {
		phase,
		displayed: computed(() => phase.value !== 'closed'),
		active: computed(() => phase.value === 'enter' || phase.value === 'open'),
		set,
		settle() {
			if (disposed) return
			const pending = phase.value !== (desired ? 'open' : 'closed')
			clear()
			if (pending) complete(desired)
		},
		dispose() {
			clear()
			disposed = true
			phase.value = 'closed'
		},
	}
}
