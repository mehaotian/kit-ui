import { shallowRef } from 'vue'
export type ToastPosition = 'top' | 'center' | 'bottom'
export type ToastType = 'text' | 'success' | 'fail' | 'loading'
export type ToastShowOptions = {
	message: string
	type?: ToastType
	position?: ToastPosition
	duration?: number
	overlay?: boolean
	icon?: string
}
export const toastState = shallowRef({
	show: false,
	message: '',
	type: 'text' as ToastType,
	position: 'center' as ToastPosition,
	duration: 2000,
	overlay: false,
	icon: '',
	session: 0,
})
export function showToastOptions(options: ToastShowOptions) {
	// Replace once, so all consumers see a coherent message/session even for identical repeated calls.
	toastState.value = {
		show: true,
		message: options.message,
		type: options.type || 'text',
		position: options.position || 'center',
		duration: options.duration ?? 2000,
		overlay: options.overlay ?? false,
		icon: options.icon || '',
		session: toastState.value.session + 1,
	}
}
export const applyToastOptions = showToastOptions
export function showToast(message: string, duration = 2000) {
	showToastOptions({ message, duration })
}
export function hideToast(session = toastState.value.session) {
	if (session === toastState.value.session)
		toastState.value = { ...toastState.value, show: false }
}
let host: symbol | undefined
export function acquireToastHost(id: symbol) {
	if (host && host !== id) return false
	host = id
	return true
}
export function releaseToastHost(id: symbol) {
	if (host !== id) return
	host = undefined
	hideToast()
}
