export function createToastTimer(close: () => void) {
	let timer: ReturnType<typeof setTimeout> | undefined,
		version = 0,
		disposed = false
	const clear = () => {
		version++
		if (timer !== undefined) clearTimeout(timer)
		timer = undefined
	}
	return {
		start(duration: number) {
			clear()
			if (disposed || !Number.isFinite(duration) || duration <= 0) return
			const token = version
			timer = setTimeout(() => {
				timer = undefined
				if (token === version && !disposed) close()
			}, duration)
		},
		clear,
		dispose() {
			clear()
			disposed = true
		},
	}
}
