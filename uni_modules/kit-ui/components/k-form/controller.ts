import type { FormItemInstance, FormModel } from './form.type.ts'
export function createFormController(
	model: () => FormModel,
	notify: (valid: boolean, errors: Record<string, string>) => void,
	submitted: (model: FormModel) => void,
) {
	const items = new Map<string, FormItemInstance>()
	let version = 0,
		disposed = false
	const all = () => [...items.values()]
	const select = (names?: string | string[]) => {
		if (names === undefined || names === '') return all()
		const targets = typeof names === 'string' ? [names] : names
		return targets.length
			? all().filter((item) => targets.includes(item.prop))
			: all()
	}
	const getFieldsError = () =>
		Object.fromEntries(
			all()
				.filter((item) => item.prop && item.getErrorMessage())
				.map((item) => [item.prop, item.getErrorMessage()]),
		)
	const validate = () => {
		version++
		const valid =
			!disposed &&
			all()
				.map((item) => item.validate())
				.every(Boolean)
		notify(valid, getFieldsError())
		return valid
	}
	async function validateAsync() {
		const token = ++version
		const fields = all()
		const results = await Promise.all(
			fields.map((item) => item.validateAsync().catch(() => false)),
		)
		const valid =
			!disposed &&
			token === version &&
			fields.every((item) => items.get(item.id) === item) &&
			results.every(Boolean)
		if (!disposed && token === version) notify(valid, getFieldsError())
		return valid
	}
	const resetValidation = (names?: string | string[]) => {
		version++
		select(names).forEach((item) => item.resetValidation())
	}
	return {
		register(item: FormItemInstance) {
			version++
			items.set(item.id, item)
		},
		unregister(id: string) {
			version++
			items.get(id)?.cancelValidation()
			items.delete(id)
		},
		invalidate() {
			version++
			// A single model watcher invalidates cross-field async work without N deep watchers.
			items.forEach((item) => item.cancelValidation())
		},
		validate,
		validateAsync,
		getFieldsError,
		resetValidation,
		clearValidate: resetValidation,
		validateField(prop: string, trigger = 'submit') {
			return select(prop)
				.map((item) => item.validateByTrigger(trigger || 'submit'))
				.every(Boolean)
		},
		async validateFieldAsync(prop: string, trigger = 'submit') {
			return (
				await Promise.all(
					select(prop).map((item) =>
						item.validateByTriggerAsync(trigger || 'submit').catch(() => false),
					),
				)
			).every(Boolean)
		},
		async submit() {
			const validation = validateAsync()
			const token = version
			const valid = await validation
			if (!valid || disposed || token !== version) return false
			submitted(model()) // Keep standard object values and references; no lossy JSON conversion.
			return true
		},
		dispose() {
			version++
			disposed = true
			all().forEach((item) => item.resetValidation())
			items.clear()
		},
	}
}
