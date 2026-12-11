import { themeTokens } from '../../theme/tokens.ts'
export const Z_INDEX_POPPER = Number(themeTokens.light.zIndexPopper),
	Z_INDEX_TOAST = Number(themeTokens.light.zIndexToast),
	Z_INDEX_MODAL = Number(themeTokens.light.zIndexModal),
	Z_INDEX_LOADING = Number(themeTokens.light.zIndexLoading)
export const POPUP_TRANSITION_EASING = 'cubic-bezier(0.32, 0.72, 0, 1)'
export function createLayerStack() {
	const layers = new Map<symbol, number>()
	return {
		acquire(id: symbol, base = Z_INDEX_POPPER, fixed = false) {
			const floor =
				Number.isFinite(base) && base > 0 ? Math.floor(base) : Z_INDEX_POPPER
			const top = Math.max(floor - 1, ...layers.values())
			const value = fixed ? floor : top + 2 // Reserve the adjacent lower number for this layer's backdrop.
			layers.set(id, value)
			return value
		},
		release(id: symbol) {
			layers.delete(id)
		},
		top(id: symbol) {
			return layers.has(id) && layers.get(id) === Math.max(...layers.values())
		},
		size() {
			return layers.size
		},
	}
}
export const layerStack = createLayerStack()
export function buildOverlayBackground(opacity: number) {
	return `rgba(0, 0, 0, ${Number.isFinite(opacity) ? Math.max(0, Math.min(1, opacity)) : 0.5})`
}
