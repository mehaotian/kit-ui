import {
	normalizeRangePair,
	resolveRangeDragUpdate,
	type SliderRangeValue,
	type SliderDragTarget,
} from './slider-utils.ts'
export function createRangeGesture(
	read: () => SliderRangeValue,
	changing: (value: SliderRangeValue) => void,
	commit: (value: SliderRangeValue) => void,
) {
	let version = 0
	let active:
		| {
				target: SliderDragTarget
				anchor: SliderRangeValue
				draft: SliderRangeValue
		  }
		| undefined
	return {
		begin(target: SliderDragTarget) {
			const pair = read()
			active = { target, anchor: [...pair], draft: [...pair] }
			return ++version
		},
		current(token: number) {
			return !!active && token === version
		},
		update(value: number, token = version) {
			if (!active || token !== version) return null
			const [start, end] = active.draft,
				[a, b] = active.anchor
			const next = resolveRangeDragUpdate(
				active.target,
				value,
				start,
				end,
				a === b,
				a,
				b,
			)
			if (next) {
				active.draft = next
				changing([...next])
			}
			return next
		},
		end() {
			const previous = active
			active = undefined
			version++
			if (
				previous &&
				(previous.draft[0] !== previous.anchor[0] ||
					previous.draft[1] !== previous.anchor[1])
			)
				commit(normalizeRangePair(...previous.draft))
		},
		cancel() {
			active = undefined
			version++
		},
	}
}
