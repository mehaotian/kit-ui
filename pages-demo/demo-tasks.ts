import { onBeforeUnmount } from 'vue'
/** Bounded demo jobs only; release callbacks and settle waits when leaving the page. */
export function useDemoTasks() {
	const jobs = new Map<
		ReturnType<typeof setTimeout>,
		(() => void) | undefined
	>()
	function cancel(id: ReturnType<typeof setTimeout> | number) {
		clearTimeout(id)
		const release = jobs.get(id as ReturnType<typeof setTimeout>)
		jobs.delete(id as ReturnType<typeof setTimeout>)
		release?.()
	}
	function later(callback: () => void, ms: number) {
		const id = setTimeout(() => {
			jobs.delete(id)
			callback()
		}, ms)
		jobs.set(id, undefined)
		return id
	}
	function delay(ms: number) {
		return new Promise<boolean>((resolve) => {
			const id = later(() => resolve(true), ms)
			jobs.set(id, () => resolve(false))
		})
	}
	function clear() {
		for (const id of [...jobs.keys()]) cancel(id)
	}
	onBeforeUnmount(clear)
	return { later, delay, cancel, clear }
}
