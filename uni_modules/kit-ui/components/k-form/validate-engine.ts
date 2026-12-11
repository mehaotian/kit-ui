import { isEmptyValue } from './form-utils.ts'
import { resolvePatternByType } from './validators.ts'
import type {
	FormModel,
	FormValidationRule,
	FormValidateResult,
} from './form.type.ts'
const ok: FormValidateResult = Object.freeze({ valid: true, message: '' })
const fail = (
	message: string | undefined,
	fallback: string,
): FormValidateResult => ({ valid: false, message: message || fallback })
function number(value: unknown) {
	return typeof value === 'number'
		? value
		: typeof value === 'string' && value.trim()
			? Number(value)
			: NaN
}
function matches(value: unknown, pattern: string | RegExp) {
	try {
		// A fresh regexp avoids mutating lastIndex of shared /g or /y rules.
		return new RegExp(pattern).test(String(value))
	} catch {
		return false
	}
}
function customResult(
	result: boolean | string,
	rule: FormValidationRule,
	async = false,
) {
	return result === true || result === ''
		? ok
		: fail(
				typeof result === 'string'
					? result
					: async
						? rule.asyncMessage || rule.message
						: rule.message,
				async ? '异步校验失败' : '校验失败',
			)
}
function validateRule(
	value: unknown,
	rule: FormValidationRule,
	model: FormModel | null,
): FormValidateResult {
	if (isEmptyValue(value))
		return rule.required ? fail(rule.message, '此字段为必填项') : ok
	if (rule.whitespace === false && typeof value === 'string' && !value.trim())
		return fail(rule.message, '此字段不能为空白字符')
	const kind = rule.type
	if (kind) {
		let valid = true
		if (kind === 'array') valid = Array.isArray(value)
		else if (kind === 'string' || kind === 'boolean')
			valid = typeof value === kind
		else if (kind === 'number' || kind === 'integer')
			valid =
				Number.isFinite(number(value)) &&
				(kind !== 'integer' || Number.isInteger(number(value)))
		else {
			const pattern = resolvePatternByType(kind)
			valid = !!pattern && matches(value, pattern)
		}
		if (!valid) return fail(rule.message, `字段类型或格式不符合 ${kind}`)
	}
	const length =
		Array.isArray(value) || typeof value === 'string'
			? value.length
			: String(value).length
	if (rule.len !== undefined && length !== rule.len)
		return fail(rule.message, `长度必须为${rule.len}个字符`)
	if (rule.minLength !== undefined && length < rule.minLength)
		return fail(rule.message, `长度不能少于${rule.minLength}个字符`)
	if (rule.maxLength !== undefined && length > rule.maxLength)
		return fail(rule.message, `长度不能超过${rule.maxLength}个字符`)
	if (rule.enum && !rule.enum.some((item) => Object.is(item, value)))
		return fail(rule.message, '字段值不在允许范围内')
	if (rule.min !== undefined || rule.max !== undefined) {
		const n = number(value)
		if (!Number.isFinite(n)) return fail(rule.message, '字段必须为有效数值')
		if (rule.min !== undefined && n < rule.min)
			return fail(rule.message, `值不能小于${rule.min}`)
		if (rule.max !== undefined && n > rule.max)
			return fail(rule.message, `值不能大于${rule.max}`)
	}
	const pattern = rule.pattern || rule.regexp
	if (pattern && !matches(value, pattern))
		return fail(rule.message, '字段格式不正确')
	if (rule.validator) {
		try {
			return customResult(rule.validator(value, rule, model), rule)
		} catch {
			return fail(rule.message, '校验失败')
		}
	}
	return ok
}
// Synchronous APIs only run synchronous validators; submit always uses validateAsync.
export function validateSync(
	value: unknown,
	rules: readonly FormValidationRule[],
	model: FormModel | null = null,
): FormValidateResult {
	for (const rule of rules) {
		const result = validateRule(value, rule, model)
		if (!result.valid) return result
	}
	return ok
}
export async function validateAsyncRules(
	value: unknown,
	rules: readonly FormValidationRule[],
	model: FormModel | null = null,
	current: () => boolean = () => true,
): Promise<FormValidateResult> {
	// Run only asynchronous callbacks here; the entry point checks sync constraints once.
	for (const rule of rules) {
		if (!current()) return fail(undefined, '校验已取消')
		if (!rule.asyncValidator || (!rule.required && isEmptyValue(value)))
			continue
		let result: FormValidateResult
		try {
			result = customResult(
				await rule.asyncValidator(value, rule, model),
				rule,
				true,
			)
		} catch {
			result = fail(rule.asyncMessage || rule.message, '异步校验失败')
		}
		if (!current()) return fail(undefined, '校验已取消')
		if (!result.valid) return result
	}
	return ok
}

export async function validateAsync(
	value: unknown,
	rules: readonly FormValidationRule[],
	model: FormModel | null = null,
	current: () => boolean = () => true,
): Promise<FormValidateResult> {
	const sync = validateSync(value, rules, model)
	return sync.valid ? validateAsyncRules(value, rules, model, current) : sync
}
