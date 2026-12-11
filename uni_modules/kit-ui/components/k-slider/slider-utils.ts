export type SliderRangeValue = [number, number]
export type SliderDragTarget = 'start' | 'end'
export type SliderTrackRect = { left: number; width: number }
export function toSliderNumber(value: unknown, fallback = 0): number {
	const n =
		typeof value === 'number'
			? value
			: typeof value === 'string' && value.trim()
				? Number(value)
				: NaN
	return Number.isFinite(n) ? n : fallback
}
export function resolveSliderBounds(min: number, max: number) {
	let start = toSliderNumber(min)
	let end = toSliderNumber(max, start + 1)
	if (end <= start) end = start + 1
	if (!Number.isFinite(end - start) || end <= start) {
		start = 0
		end = 1
	}
	return { min: start, max: end }
}
export const clampValue = (value: number, min: number, max: number) =>
	Math.min(max, Math.max(min, toSliderNumber(value, min)))
export function snapToStep(
	value: number,
	min: number,
	max: number,
	step: number,
) {
	const clamped = clampValue(value, min, max)
	if (clamped === min || clamped === max || !Number.isFinite(step) || step <= 0)
		return clamped
	const snapped = min + Math.round((clamped - min) / step) * step
	return clampValue(Number(snapped.toPrecision(15)), min, max)
}
export const valueToRatio = (value: number, min: number, max: number) =>
	max > min ? clampValue((value - min) / (max - min), 0, 1) : 0
export const ratioToValue = (
	ratio: number,
	min: number,
	max: number,
	step: number,
) => snapToStep(min + clampValue(ratio, 0, 1) * (max - min), min, max, step)
export const normalizeRangePair = (
	start: number,
	end: number,
): SliderRangeValue => (start <= end ? [start, end] : [end, start])
export function normalizeRangeModel(
	start: number,
	end: number,
	min: number,
	max: number,
	step: number,
): SliderRangeValue {
	const bounds = resolveSliderBounds(min, max)
	return normalizeRangePair(
		snapToStep(start, bounds.min, bounds.max, step),
		snapToStep(end, bounds.min, bounds.max, step),
	)
}
export function parseRangeModelValue(
	value: unknown,
	min: number,
	max: number,
): SliderRangeValue {
	const bounds = resolveSliderBounds(min, max)
	return Array.isArray(value)
		? normalizeRangePair(
				clampValue(
					toSliderNumber(value[0], bounds.min),
					bounds.min,
					bounds.max,
				),
				clampValue(
					toSliderNumber(value[1], bounds.max),
					bounds.min,
					bounds.max,
				),
			)
		: [bounds.min, bounds.max]
}
export function clientXToRatio(
	x: number,
	rect: SliderTrackRect,
	blockSize = 0,
) {
	const width = rect.width - Math.max(0, blockSize)
	return width > 0
		? clampValue((x - rect.left - blockSize / 2) / width, 0, 1)
		: 0
}
export const pickRangeThumbByRatio = (
	ratio: number,
	start: number,
	end: number,
): SliderDragTarget =>
	Math.abs(end - start) < 0.000001
		? ratio >= start
			? 'end'
			: 'start'
		: Math.abs(ratio - start) <= Math.abs(ratio - end)
			? 'start'
			: 'end'
export function resolveRangeDragUpdate(
	target: string,
	value: number,
	start: number,
	end: number,
	collapsed: boolean,
	anchorStart: number,
	anchorEnd: number,
): SliderRangeValue | null {
	if (target === 'start') {
		if (value === start) return null
		return normalizeRangePair(
			value,
			collapsed
				? value > anchorStart
					? value
					: anchorEnd
				: Math.max(value, end),
		)
	}
	if (target === 'end') {
		if (value === end) return null
		return normalizeRangePair(
			collapsed ? anchorStart : Math.min(value, start),
			value,
		)
	}
	return null
}
export function parseSliderSize(size: string, blockSize = 0, barHeight = 0) {
	const block =
		Number.isFinite(blockSize) && blockSize > 0
			? clampValue(blockSize, 12, 28)
			: size === 'small'
				? 18
				: size === 'large'
					? 28
					: 24
	return {
		blockSize: block,
		barHeight:
			Number.isFinite(barHeight) && barHeight > 0
				? Math.min(barHeight, block)
				: 4,
		trackHeight: Math.max(40, block + 8),
	}
}
