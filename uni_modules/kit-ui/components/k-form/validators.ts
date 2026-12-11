import type {
	FormRuleValidatorFn,
	FormRuleAsyncValidatorFn,
	FormValidationRule,
} from './form.type.ts'
export const PATTERN_PHONE = '^1[3-9]\\d{9}$'
export const PATTERN_EMAIL = '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
export const PATTERN_URL = '^https?://[^\\s/]+(?:/[^\\s]*)?$'
export const PATTERN_INTEGER = '^-?\\d+$'
export function resolvePatternByType(type: string): string | null {
	return (
		(
			{
				phone: PATTERN_PHONE,
				mobile: PATTERN_PHONE,
				email: PATTERN_EMAIL,
				url: PATTERN_URL,
				integer: PATTERN_INTEGER,
			} as Record<string, string>
		)[type] ?? null
	)
}
export const ruleWithTrigger = (
	rule: FormValidationRule,
	trigger: string | readonly string[],
): FormValidationRule => ({ ...rule, trigger })
export const ruleCustom = (
	validator: FormRuleValidatorFn,
	message = '',
	trigger = '',
): FormValidationRule => ({ validator, message, trigger })
export const ruleAsync = (
	asyncValidator: FormRuleAsyncValidatorFn,
	asyncMessage = '',
	trigger = '',
): FormValidationRule => ({ asyncValidator, asyncMessage, trigger })
export const ruleRequired = (
	message = '此字段为必填项',
): FormValidationRule => ({ required: true, message })
export const rulePhone = (
	message = '手机号格式不正确',
): FormValidationRule => ({ type: 'phone', message })
export const ruleEmail = (message = '邮箱格式不正确'): FormValidationRule => ({
	type: 'email',
	message,
})
export const ruleUrl = (message = 'URL 格式不正确'): FormValidationRule => ({
	type: 'url',
	message,
})
export const ruleRange = (
	min: number,
	max: number,
	message = `数值范围 ${min}-${max}`,
): FormValidationRule => ({ type: 'number', min, max, message })
export const ruleMinLength = (
	minLength: number,
	message = `至少 ${minLength} 个字符`,
): FormValidationRule => ({ minLength, message })
export const ruleMaxLength = (
	maxLength: number,
	message = `最多 ${maxLength} 个字符`,
): FormValidationRule => ({ maxLength, message })
export const rulePattern = (
	pattern: string | RegExp,
	message = '格式不正确',
): FormValidationRule => ({ pattern, message })
export const ruleEnum = (
	values: readonly unknown[],
	message = '字段值不在允许范围内',
): FormValidationRule => ({ enum: values, message })
export const ruleLen = (
	len: number,
	message = `长度必须为${len}个字符`,
): FormValidationRule => ({ len, message })
export const ruleNoWhitespace = (
	message = '此字段不能为空白字符',
): FormValidationRule => ({ whitespace: false, message })
