import { inject, type ComputedRef } from 'vue'
import type { FormItemInstance, FormModel, FormRules } from './form.type.ts'
export const K_FORM_CONTEXT = 'kit-ui:form'
export const K_FORM_ITEM_VALIDATE_KEY = 'k-form-item-validate'
export const K_FORM_ITEM_VALIDATE_TRIGGER_KEY = 'k-form-item-validate-trigger'
export const K_FORM_ITEM_PROP_KEY = 'k-form-item-prop'
export const K_FORM_ITEM_DISABLED_KEY = 'k-form-item-disabled'
export const K_FORM_ITEM_STATUS_KEY = 'k-form-item-status'
export type FormContext = {
	model: ComputedRef<FormModel>
	rules: ComputedRef<FormRules>
	labelWidth: ComputedRef<string>
	labelAlign: ComputedRef<string>
	labelPosition: ComputedRef<string>
	disabled: ComputedRef<boolean>
	showError: ComputedRef<boolean>
	register: (item: FormItemInstance) => void
	unregister: (id: string) => void
}
export function useFormItemContext() {
	const validate = inject<(() => boolean) | null>(
		K_FORM_ITEM_VALIDATE_KEY,
		null,
	)
	const validateByTrigger = inject<((trigger: string) => boolean) | null>(
		K_FORM_ITEM_VALIDATE_TRIGGER_KEY,
		null,
	)
	const prop = inject<ComputedRef<string> | string>(K_FORM_ITEM_PROP_KEY, '')
	return validate && validateByTrigger
		? {
				get prop() {
					return typeof prop === 'string' ? prop : prop.value
				},
				validate,
				validateByTrigger,
			}
		: null
}
export function createFieldHandler(trigger = 'blur') {
	// inject belongs to setup, never to the later event callback.
	const context = useFormItemContext()
	return () => {
		context?.validateByTrigger(trigger)
	}
}
export const createFormBlurHandler = () => createFieldHandler('blur')
