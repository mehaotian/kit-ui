import type { ThemeTokens, ThemeTokenName } from '../../theme/tokens.ts'
import { cssTokenName } from '../../theme/model.ts'

const sizes: Record<string, number> = {
	xs: 12,
	sm: 16,
	md: 20,
	lg: 24,
	xl: 32,
	'2xl': 48,
}
const colors: Record<string, ThemeTokenName> = {
	primary: 'colorPrimary',
	success: 'colorSuccess',
	warning: 'colorWarning',
	danger: 'colorError',
	error: 'colorError',
	info: 'colorInfo',
	text: 'textColorPrimary',
	'text-secondary': 'textColorSecondary',
	'text-placeholder': 'textColorPlaceholder',
}
export function parseIconSize(size: string | number): string {
	if (typeof size === 'number')
		return Number.isFinite(size) && size > 0 ? size + 'px' : '20px'
	if (Object.hasOwn(sizes, size)) return sizes[size] + 'px'
	if (/^\d+(\.\d+)?$/.test(size)) return parseIconSize(Number(size))
	const dimension = size.match(/^(\d+(\.\d+)?)(px|rpx|em|rem|%)$/)
	return dimension && Number(dimension[1]) > 0 ? size : '20px'
}
export function resolveIconColor(color: string, tokens: ThemeTokens): string {
	if (Object.hasOwn(colors, color)) return tokens[colors[color]!]
	const variable = color.match(/^var\(--k-([a-z\d-]+)\)$/)?.[1]
	if (variable) {
		const key = Object.keys(tokens).find(
			(name) => cssTokenName(name) === variable,
		)
		if (key) return tokens[key as ThemeTokenName]
	}
	return color || tokens.textColorPrimary
}
export function iconSource(name: string): 'text' | 'image' | 'svg' {
	if (
		/^(https?:\/\/|data:image\/|\/|\.\/|\.\.\/)/i.test(name) ||
		/\.(png|jpe?g|gif|webp|svg|bmp)([?#].*)?$/i.test(name)
	)
		return 'image'
	return /^[a-z\d-]+:[a-z\d-]+$/i.test(name) ? 'svg' : 'text'
}
export function buildSvgUrl(
	name: string,
	color: string,
	size: string,
	host = 'https://api.iconify.design',
): string {
	if (!/^[a-z\d-]+:[a-z\d-]+$/i.test(name)) return ''
	const query: string[] = []
	if (/^\d+(\.\d+)?px$/.test(size)) query.push('height=' + size.slice(0, -2))
	if (color && !/var\(|currentColor|inherit/i.test(color))
		query.push('color=' + encodeURIComponent(color))
	return (
		host.replace(/\/$/, '') +
		'/' +
		name.replace(':', '/') +
		'.svg' +
		(query.length ? '?' + query.join('&') : '')
	)
}
