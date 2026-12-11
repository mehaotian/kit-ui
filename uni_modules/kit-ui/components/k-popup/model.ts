export type PopupPosition = 'top' | 'bottom' | 'left' | 'right' | 'center'
export const popupPosition = (value: string): PopupPosition =>
	['top', 'bottom', 'left', 'right', 'center'].includes(value)
		? (value as PopupPosition)
		: 'bottom'
export function popupTransform(
	position: PopupPosition,
	active: boolean,
	zoom: boolean,
) {
	if (position === 'center')
		return `translate(-50%, -50%)${zoom ? (active ? ' scale(1)' : ' scale(.9)') : ''}`
	if (active) return 'translate(0, 0)'
	return position === 'top'
		? 'translateY(-100%)'
		: position === 'bottom'
			? 'translateY(100%)'
			: position === 'left'
				? 'translateX(-100%)'
				: position === 'right'
					? 'translateX(100%)'
					: zoom
						? 'scale(.9)'
						: 'none'
}
