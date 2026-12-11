export type FormModel = Record<string, unknown>
export type FormValidateResult = { valid: boolean; message: string }
export type FormRuleValidatorFn = (
	value: unknown,
	rule: FormValidationRule,
	model: FormModel | null,
) => boolean | string
export type FormRuleAsyncValidatorFn = (
	value: unknown,
	rule: FormValidationRule,
	model: FormModel | null,
) => Promise<boolean | string>
export type FormValidationRule = {
	required?: boolean
	message?: string
	enum?: readonly unknown[]
	len?: number
	minLength?: number
	maxLength?: number
	min?: number
	max?: number
	whitespace?: boolean
	pattern?: string | RegExp
	regexp?: string | RegExp
	type?:
		| 'string'
		| 'number'
		| 'integer'
		| 'phone'
		| 'mobile'
		| 'email'
		| 'url'
		| 'array'
		| 'boolean'
	trigger?: string | readonly string[]
	validator?: FormRuleValidatorFn
	asyncValidator?: FormRuleAsyncValidatorFn
	asyncMessage?: string
}
export type FormRuleInput = FormValidationRule | readonly FormValidationRule[]
export type FormRules = Record<string, FormRuleInput>
export type FormItemInstance = {
	readonly id: string
	readonly prop: string
	validate: () => boolean
	validateByTrigger: (trigger: string) => boolean
	validateAsync: () => Promise<boolean>
	validateByTriggerAsync: (trigger: string) => Promise<boolean>
	isValidating: () => boolean
	resetValidation: () => void
	cancelValidation: () => void
	getErrorMessage: () => string
}
export type KFormExpose = {
	validate: () => boolean
	validateField: (prop: string, trigger?: string) => boolean
	validateAsync: () => Promise<boolean>
	validateFieldAsync: (prop: string, trigger?: string) => Promise<boolean>
	resetValidation: (props?: string[] | string) => void
	clearValidate: (props?: string[] | string) => void
	submit: () => Promise<boolean>
	getFieldsError: () => Record<string, string>
}
