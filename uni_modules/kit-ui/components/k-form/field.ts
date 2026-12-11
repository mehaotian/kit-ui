import { ref } from 'vue'
import { filterRulesByTrigger } from './form-utils.ts'
import {
	validateSync,
	validateAsync,
	validateAsyncRules,
} from './validate-engine.ts'
import type { FormModel, FormValidationRule } from './form.type.ts'
export type FieldInput = {
	value: unknown
	model: FormModel | null
	rules: readonly FormValidationRule[]
}
// State shared by the actual SFC and source tests; timers never outlive the field.
export function createFieldValidation(
	read: () => FieldInput,
	debounce = () => 300,
) {
	const error = ref(''),
		pending = ref(false)
	let version = 0,
		disposed = false
	const cancelled = new Set<() => void>()
	let timer: ReturnType<typeof setTimeout> | undefined
	const cancel = () => {
		version++
		cancelled.forEach((resolve) => resolve())
		cancelled.clear()
		if (timer !== undefined) clearTimeout(timer)
		timer = undefined
		pending.value = false
	}
	const rulesFor = (trigger: string) => {
		const input = read()
		return { ...input, rules: filterRulesByTrigger(input.rules, trigger) }
	}
	const apply = (message: string) => {
		error.value = message
		return !message
	}
	async function run(input: FieldInput, token: number, sync: boolean) {
		const current = () => !disposed && token === version
		if (!current()) return false
		pending.value = input.rules.some((rule) => !!rule.asyncValidator)
		let release: () => void = () => {}
		const cancellation = new Promise<null>((resolve) => {
			release = () => resolve(null)
			cancelled.add(release)
		})
		const result = await Promise.race([
			(sync ? validateAsync : validateAsyncRules)(
				input.value,
				input.rules,
				input.model,
				current,
			),
			cancellation,
		])
		cancelled.delete(release)
		if (!current() || !result) return false
		pending.value = false
		return apply(result.message)
	}
	const validate = (trigger = 'submit') => {
		cancel()
		if (disposed) return false
		const input = rulesFor(trigger)
		return apply(validateSync(input.value, input.rules, input.model).message)
	}
	const validateByTrigger = (trigger: string) => {
		cancel() // Invalidate in-flight results immediately, including during debounce.
		if (disposed) return false
		const input = rulesFor(trigger)
		if (input.rules.length === 0 && trigger && trigger !== 'submit') return true
		const result = validateSync(input.value, input.rules, input.model)
		apply(result.message)
		if (!result.valid || !input.rules.some((rule) => !!rule.asyncValidator))
			return result.valid
		const token = version
		if (trigger === 'change' && debounce() > 0) {
			timer = setTimeout(() => {
				timer = undefined
				void run(input, token, false)
			}, debounce())
		} else void run(input, token, false)
		return true
	}
	const validateByTriggerAsync = (trigger = 'submit') => {
		cancel()
		return run(rulesFor(trigger), version, true)
	}
	return {
		error,
		pending,
		cancel,
		validate,
		validateByTrigger,
		validateByTriggerAsync,
		validateAsync: () => validateByTriggerAsync(),
		resetValidation() {
			cancel()
			error.value = ''
		},
		dispose() {
			cancel()
			disposed = true
		},
	}
}
