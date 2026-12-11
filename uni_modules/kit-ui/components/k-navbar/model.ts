export type NavbarWindow = {
	windowWidth: number
	statusBarHeight?: number
	safeAreaInsets?: { top?: number } | null
	safeArea?: { top?: number } | null
}
export type NavbarCapsule = {
	width: number
	height: number
	top: number
	left: number
}
const positive = (value: number | undefined) =>
	typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0
export function navbarLayout(
	info: NavbarWindow,
	page: boolean,
	capsule?: NavbarCapsule,
) {
	const top = page
		? positive(info.safeAreaInsets?.top) ||
			positive(info.statusBarHeight) ||
			positive(info.safeArea?.top)
		: 0
	const valid =
		page &&
		capsule &&
		positive(capsule.width) > 0 &&
		positive(capsule.height) > 0 &&
		Number.isFinite(capsule.top) &&
		Number.isFinite(capsule.left) &&
		capsule.left >= 0 &&
		capsule.left < info.windowWidth
	const height = valid
		? Math.max(44, capsule.height + Math.max(0, capsule.top - top) * 2)
		: 44
	const right = valid ? Math.max(16, info.windowWidth - capsule.left + 10) : 16
	return { top, height, right, total: top + height }
}
export function navbarTitleInset(
	left: number,
	right: number,
	rightInset: number,
) {
	return Math.max(16 + positive(left) + 8, rightInset + positive(right) + 8, 48)
}
export function navbarBackDelta(delta: number, history: number) {
	return Math.max(
		0,
		Math.min(
			history - 1,
			Number.isFinite(delta) ? Math.max(1, Math.floor(delta)) : 1,
		),
	)
}
