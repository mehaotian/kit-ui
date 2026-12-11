export type RateStarState = 'full' | 'half' | 'void'
export function toRateNumber(value: unknown, fallback = 0): number {
	const n =
		typeof value === 'number'
			? value
			: typeof value === 'string' && value.trim()
				? Number(value)
				: NaN
	return Number.isFinite(n) ? n : fallback
}
export function resolveRateCount(count: number): number {
	return Number.isFinite(count)
		? Math.max(1, Math.min(100, Math.floor(count)))
		: 5
}
export const clampRateValue = (value: number, min: number, max: number) =>
	Math.min(max, Math.max(min, toRateNumber(value, min)))
export function snapRateValue(
	value: number,
	count: number,
	allowHalf: boolean,
) {
	const clamped = clampRateValue(value, 0, resolveRateCount(count))
	return allowHalf ? Math.round(clamped * 2) / 2 : Math.round(clamped)
}
export const normalizeRateValue = (
	value: unknown,
	count: number,
	allowHalf: boolean,
) => snapRateValue(toRateNumber(value), count, allowHalf)
export const parseRateSize = (size: string) =>
	size === 'small'
		? { iconSize: 18, gap: 4 }
		: size === 'large'
			? { iconSize: 28, gap: 8 }
			: { iconSize: 24, gap: 6 }
export function resolveStarState(
	value: number,
	index: number,
	allowHalf: boolean,
): RateStarState {
	return value >= index
		? 'full'
		: allowHalf && value >= index - 0.5
			? 'half'
			: 'void'
}
export const resolveToggleClearValue = (current: number, next: number) =>
	current === next && next > 0 ? 0 : next
export const formatRateScore = (value: number) =>
	Number.isInteger(value) ? String(value) : value.toFixed(1)
