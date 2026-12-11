import type { ComputedRef } from 'vue'
export type ChoiceValue = string | number
export type ChoiceSize = 'small' | 'medium' | 'large'
export type CheckboxGroupContext = {
	values: ComputedRef<readonly ChoiceValue[]>
	disabled: ComputedRef<boolean>
	size: ComputedRef<ChoiceSize>
	fillMode: ComputedRef<'solid' | 'inset'>
	toggle: (name: ChoiceValue) => boolean
}
export const checkboxGroupKey = 'kit-ui:checkbox-group'
export function toggleChoice(
	values: readonly ChoiceValue[],
	name: ChoiceValue,
	min = 0,
	max = -1,
): ChoiceValue[] | null {
	const next = [...new Set(values)]
	const index = next.indexOf(name)
	const minimum = Number.isFinite(min) ? Math.max(0, Math.floor(min)) : 0
	const maximum = Number.isFinite(max) && max >= 0 ? Math.floor(max) : Infinity
	if (index >= 0) {
		if (next.length <= minimum) return null
		next.splice(index, 1)
	} else {
		if (next.length >= maximum) return null
		next.push(name)
	}
	return next
}
