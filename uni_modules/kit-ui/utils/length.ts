export type KitLength = { value: number; unit: string; css: string }
/** Preserve supported lengths; invalid values fall back without truncating legal units. */
export function kitLength(input: string | number, fallback = 0): KitLength {
	const match = typeof input === 'string' ? input.trim().match(/^(\d+(?:\.\d+)?)(px|rpx|em|rem|%|vw|vh)?$/) : null
	const value = typeof input === 'number' ? input : match ? Number(match[1]) : NaN
	const unit = match?.[2] || 'px'
	return Number.isFinite(value) && value >= 0 ? { value, unit, css: `${value}${unit}` } : { value: fallback, unit: 'px', css: `${fallback}px` }
}
export function scaleLength(length: KitLength, scale: number, offset = 0) {
	return `${Math.max(0, length.value * scale + offset)}${length.unit}`
}
