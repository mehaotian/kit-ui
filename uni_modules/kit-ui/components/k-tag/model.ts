import type { ThemeTokens } from '../../theme/tokens.ts'
import { semanticRole } from '../k-text/model.ts'
import { kitLength, scaleLength } from '../../utils/length.ts'

// Tone down semantic accents with the current surface/ink, keeping Config colors
// as the source. Unknown CSS colors remain valid instead of being guessed.
function blend(color: string, base: string, weight: number) {
	const hex = (value: string) => {
		const match = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(value)
		if (!match) return null
		const raw = match[1]!
		return (raw.length === 3 ? [...raw].map((c) => c + c).join('') : raw)
			.match(/../g)!
			.map((part) => parseInt(part, 16))
	}
	const foreground = hex(color),
		background = hex(base)
	if (!foreground || !background) return color
	return (
		'#' +
		foreground
			.map((channel, index) =>
				Math.round(channel * weight + background[index]! * (1 - weight))
					.toString(16)
					.padStart(2, '0'),
			)
			.join('')
	)
}
export function tagSize(size: string) {
	const presets: Record<string, [number, number, number]> = {
		small: [12, 24, 8],
		medium: [14, 32, 12],
		large: [16, 40, 16],
	}
	const preset = Object.hasOwn(presets, size) ? presets[size]! : null
	const font = kitLength(preset ? preset[0] : size, 14)
	return {
		font: font.css,
		height: preset ? `${preset[1]}px` : scaleLength(font, 1, 8),
		padding: preset ? `${preset[2]}px` : scaleLength(font, 0.75),
	}
}
export function tagAppearance(
	tokens: ThemeTokens,
	type: string,
	variant: string,
) {
	const role = semanticRole(type),
		color = role ? tokens[`color${role}`] : tokens.textColorPrimary,
		solid = variant === 'solid' || variant === 'gradient',
		ink = role
			? blend(color, tokens.textColorSecondary, 0.6)
			: tokens.textColorSecondary,
		background = role
			? blend(tokens[`color${role}Bg`], tokens.bgColor, 0.65)
			: tokens.bgColorPage
	return {
		color: solid
			? role
				? tokens[`colorOn${role}`]
				: tokens.textColorPrimary
			: ink,
		backgroundColor:
			variant === 'filled'
				? background
				: solid
					? role
						? color
						: tokens.bgColorPage
					: 'transparent',
		borderColor:
			variant === 'outlined' ? blend(ink, tokens.bgColor, 0.35) : 'transparent',
		backgroundImage:
			variant === 'gradient'
				? role
					? tokens[`gradient${role}`]
					: `linear-gradient(to bottom right, ${tokens.colorPrimaryBg}, ${tokens.bgColorPage})`
				: 'none',
	}
}
