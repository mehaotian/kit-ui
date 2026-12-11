import type {
	FormModel,
	FormRuleInput,
	FormRules,
	FormValidationRule,
} from './form.type.ts'

// Read reactive values directly. Exact keys take precedence over nested paths.
export function readModelProperty(
	model: FormModel | null | undefined,
	path: string,
): unknown {
	if (!model || !path) return undefined
	if (Object.hasOwn(model, path)) return model[path]
	const segments = path.replace(/\[(\d+)\]/g, '.$1').split('.')
	let value: unknown = model
	for (const key of segments) {
		if (
			!key ||
			key === '__proto__' ||
			key === 'prototype' ||
			key === 'constructor' ||
			value === null ||
			typeof value !== 'object' ||
			!Object.hasOwn(value, key)
		)
			return undefined
		value = (value as Record<string, unknown>)[key]
	}
	return value
}
export const normalizeRulesList = (
	rules?: FormRuleInput | null,
): readonly FormValidationRule[] =>
	rules == null
		? []
		: Array.isArray(rules)
			? rules
			: [rules as FormValidationRule]
export const isEmptyValue = (value: unknown) =>
	value == null || value === '' || (Array.isArray(value) && value.length === 0)
export const isRuleRequired = (rule: FormValidationRule) =>
	rule.required === true
export function isRuleMatchTrigger(rule: FormValidationRule, trigger: string) {
	return (
		!trigger ||
		trigger === 'submit' ||
		(Array.isArray(rule.trigger)
			? rule.trigger.includes(trigger)
			: rule.trigger === trigger)
	)
}
export const filterRulesByTrigger = (
	rules: readonly FormValidationRule[],
	trigger: string,
) => rules.filter((rule) => isRuleMatchTrigger(rule, trigger))

function sameFeature(a: FormValidationRule, b: FormValidationRule) {
	const keys = [
		'required',
		'type',
		'len',
		'minLength',
		'maxLength',
		'min',
		'max',
		'whitespace',
		'pattern',
		'regexp',
		'trigger',
		'enum',
		'validator',
		'asyncValidator',
	] as const
	return keys.every((key) => {
		const x = a[key],
			y = b[key]
		if (typeof x === 'function' || typeof y === 'function') return x === y
		if (Array.isArray(x) && Array.isArray(y))
			return (
				x.length === y.length && x.every((value, i) => Object.is(value, y[i]))
			)
		if (x instanceof RegExp && y instanceof RegExp)
			return x.source === y.source && x.flags === y.flags
		return (
			Object.is(x, y) ||
			(key === 'trigger' && (x || 'submit') === (y || 'submit'))
		)
	})
}
// Explicit item rules replace field rules. Only equivalent rules supply missing messages.
// Copy rule objects without serializing or mutating caller-owned/frozen rules.
export function getFieldRules(
	rules: FormRules | null | undefined,
	prop: string,
	localRules?: FormRuleInput | null,
): readonly FormValidationRule[] {
	const field = normalizeRulesList(
		rules && Object.hasOwn(rules, prop) ? rules[prop] : undefined,
	)
	const local = normalizeRulesList(localRules)
	if (!local.length) return field
	const used = new Set<number>()
	return local.map((rule) => {
		const index = field.findIndex(
			(other, i) => !used.has(i) && sameFeature(rule, other),
		)
		if (index < 0) return rule
		used.add(index)
		return {
			...rule,
			message: rule.message || field[index]!.message,
			asyncMessage: rule.asyncMessage || field[index]!.asyncMessage,
		}
	})
}
