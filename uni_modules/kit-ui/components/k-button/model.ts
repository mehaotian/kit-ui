import type { ThemeTokens } from '../../theme/tokens.ts'
export type ButtonType =
	| 'default'
	| 'primary'
	| 'success'
	| 'warning'
	| 'danger'
	| 'error'
	| 'info'
export type ButtonSize = 'small' | 'medium' | 'large'
export interface ButtonProps {
	type?: ButtonType
	size?: ButtonSize
	text?: string
	disabled?: boolean
	loading?: boolean
	block?: boolean
	plain?: boolean
	round?: boolean
	circle?: boolean
	icon?: string
	gradient?: boolean
	shadow?: boolean
	label?: string
}
const roles = {
	primary: 'Primary',
	success: 'Success',
	warning: 'Warning',
	danger: 'Error',
	error: 'Error',
	info: 'Info',
} as const
export function buttonAppearance(
	tokens: ThemeTokens,
	type: ButtonType,
	plain: boolean,
	gradient: boolean,
	shadow: boolean,
) {
	const role = type === 'default' ? null : roles[type]
	const background = role ? tokens[`color${role}`] : tokens.bgColor
	const foreground = role
		? plain
			? background
			: tokens[`colorOn${role}`]
		: tokens.textColorPrimary
	return {
		color: foreground,
		backgroundColor: plain ? 'transparent' : background,
		borderColor: role ? background : tokens.borderColor,
		backgroundImage:
			role && gradient && !plain ? tokens[`gradient${role}`] : 'none',
		boxShadow: shadow && !plain ? tokens.boxShadowSm : 'none',
	}
}
