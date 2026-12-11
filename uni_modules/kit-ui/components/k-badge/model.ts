export function badgeText(
	value: string | number,
	max: number,
	showZero: boolean,
) {
	if (
		value === '' ||
		(typeof value === 'number' && !Number.isFinite(value)) ||
		(!showZero && (value === 0 || value === '0'))
	)
		return ''
	const limit = Number.isFinite(max) ? Math.max(0, Math.floor(max)) : 99
	return typeof value === 'number' && value > limit
		? `${limit}+`
		: String(value)
}
export function badgeSize(size: string | number, dot: boolean) {
	const height =
		typeof size === 'number' && Number.isFinite(size)
			? Math.max(6, size)
			: size === 'small'
				? dot
					? 6
					: 16
				: size === 'large'
					? dot
						? 10
						: 24
					: dot
						? 8
						: 20
	return { height, font: Math.max(12, Math.round(height * 0.6)) }
}
export function badgePosition(
	position: string,
	height: number,
	offset: number[],
) {
	const left = position.endsWith('left'),
		bottom = position.startsWith('bottom')
	const x = Number.isFinite(offset[0]) ? offset[0]! : 0,
		y = Number.isFinite(offset[1]) ? offset[1]! : 0
	return {
		[left ? 'left' : 'right']: `${-height / 2 + (left ? x : -x)}px`,
		[bottom ? 'bottom' : 'top']: `${-height / 2 + (bottom ? -y : y)}px`,
	}
}
