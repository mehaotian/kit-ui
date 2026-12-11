import {
	computed,
	inject,
	nextTick,
	onScopeDispose,
	type ComputedRef,
} from 'vue'
// Shared field contract, also consumed by the standalone provider regression fixture.
export function useInputForm(disabled: () => boolean) {
	const itemDisabled = inject<ComputedRef<boolean> | null>(
		'k-form-item-disabled',
		null,
	)
	const status = inject<ComputedRef<string> | null>('k-form-item-status', null)
	const validate = inject<((trigger: string) => unknown) | null>(
		'k-form-item-validate-trigger',
		null,
	)
	let alive = true
	onScopeDispose(() => {
		alive = false
	})
	return {
		disabled: computed(() => disabled() || itemDisabled?.value === true),
		status: computed(() => status?.value || ''),
		validate,
		notify(trigger: string) {
			void nextTick(() => {
				if (alive) validate?.(trigger)
			})
		},
	}
}
