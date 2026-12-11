export type InputSize = 'small' | 'medium' | 'large'
export interface InputProps {
	modelValue?: string
	type?: string
	placeholder?: string
	disabled?: boolean
	readonly?: boolean
	clearable?: boolean
	clearTrigger?: 'focus' | 'always'
	showPassword?: boolean
	maxlength?: number
	size?: InputSize
	error?: boolean
	errorMessage?: string
	prefixIcon?: string
	suffixIcon?: string
	border?: boolean
	round?: boolean
	confirmType?: string
	showWordLimit?: boolean
	inputAlign?: 'left' | 'center' | 'right'
	customStyle?: string
	name?: string
	label?: string
	adjustPosition?: boolean
}
export function inputMaxlength(value: number) {
	return Number.isInteger(value) && value >= 0 ? value : -1
}
export function readonlyValue(
	value: string,
	password: boolean,
	placeholder: string,
) {
	return value
		? password
			? '•'.repeat(Array.from(value).length)
			: value
		: placeholder
}
export type InputNotification =
	| 'update:modelValue'
	| 'input'
	| 'change'
	| 'clear'
	| 'focus'
	| 'blur'
	| 'confirm'
// Native change/blur ordering varies by host; commit once at blur (or unfocused clear).
export function createInputEvents(
	initial: string,
	notify: (event: InputNotification, value: string) => void,
	write: (value: string) => void,
	validate: (trigger: 'change' | 'blur') => void,
) {
	let value = initial
	let committed = initial
	let focused = false
	const commit = () => {
		if (value === committed) return
		committed = value
		notify('change', value)
	}
	const input = (next: string) => {
		if (next === value) return false
		value = next
		write(value)
		notify('update:modelValue', value)
		notify('input', value)
		validate('change')
		return true
	}
	return {
		sync(next: string) {
			if (next === value) return
			value = committed = next
			write(value)
		},
		input,
		focus() {
			focused = true
			committed = value
			notify('focus', value)
		},
		blur() {
			focused = false
			commit()
			notify('blur', value)
			validate('blur')
		},
		clear() {
			if (!input('')) return
			notify('clear', '')
			if (!focused) commit()
		},
		confirm() {
			notify('confirm', value)
		},
	}
}
