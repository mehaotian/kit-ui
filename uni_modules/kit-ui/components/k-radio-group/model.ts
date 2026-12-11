import type { ComputedRef } from 'vue'
import type { ChoiceValue, ChoiceSize } from '../k-checkbox-group/model.ts'
export const radioGroupKey = 'kit-ui:radio-group'
export type RadioGroupContext = {
	value: ComputedRef<ChoiceValue>
	disabled: ComputedRef<boolean>
	size: ComputedRef<ChoiceSize>
	shape: ComputedRef<'dot' | 'button'>
	iconPlacement: ComputedRef<'left' | 'right'>
	update: (value: ChoiceValue) => boolean
}
