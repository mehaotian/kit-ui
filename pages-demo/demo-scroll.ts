import { watch, onBeforeUnmount, type Ref } from 'vue'
/** Web fallback for Dev 5.42's page-meta Vapor compilation defect, demo-only.
 * Remove the WEB branch when the locked compiler's page-meta uses setup and
 * the popup/modal scroll-lock scenarios compile and pass on Web again.
 */
export function useDemoScrollLock(active: Readonly<Ref<boolean>>) {
	let release: (() => void) | undefined
	function clear() {
		release?.()
		release = undefined
	}
	function sync(locked = active.value) {
		clear()
		// #ifdef WEB
		if (locked) {
			const nodes = [document.documentElement, document.body]
			const previous = nodes.map((node) => node.style.overflow)
			nodes.forEach((node) => {
				node.style.overflow = 'hidden'
			})
			release = () =>
				nodes.forEach((node, index) => {
					node.style.overflow = previous[index] || ''
				})
		}
		// #endif
	}
	watch(active, sync, { immediate: true, flush: 'sync' })
	onBeforeUnmount(clear)
	return { clear, sync }
}
