import { ref } from 'vue'
export type PopupCloseAction = 'close' | 'overlay' | 'confirm' | 'cancel'
export type BeforeCloseHandler = (
	action: PopupCloseAction,
) => boolean | void | null | Promise<boolean | void | null>
export function createCloseGuard(
	handler: () => BeforeCloseHandler | undefined,
	complete: (action: PopupCloseAction) => void,
) {
	const pending = ref(false),
		action = ref<PopupCloseAction | null>(null)
	let version = 0,
		disposed = false,
		cancelWait: (() => void) | undefined
	function cancel() {
		version++
		pending.value = false
		action.value = null
		cancelWait?.()
		cancelWait = undefined
	}
	async function request(next: PopupCloseAction) {
		if (disposed || pending.value) return false
		const token = ++version
		pending.value = true
		action.value = next
		let allowed = false
		let release: () => void = () => {}
		try {
			// Call the handler exactly once. Await its returned value rather than calling a helper again.
			const result = handler()?.(next)
			if (disposed || token !== version) return false
			allowed = await Promise.race([
				Promise.resolve(result).then((value) => value !== false),
				new Promise<boolean>((resolve) => {
					release = () => resolve(false)
					cancelWait = release
				}),
			])
		} catch {
			allowed = false
		}
		if (disposed || token !== version) return false
		pending.value = false
		action.value = null
		if (cancelWait === release) cancelWait = undefined
		if (allowed) complete(next)
		return allowed
	}
	return {
		pending,
		action,
		request,
		cancel,
		dispose() {
			cancel()
			disposed = true
		},
	}
}
