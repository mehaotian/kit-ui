import { kitLength } from '../../utils/length.ts'
import type { ThemeTokens } from '../../theme/tokens.ts'
export const semanticRoles = {
	primary: 'Primary',
	success: 'Success',
	warning: 'Warning',
	danger: 'Error',
	error: 'Error',
	info: 'Info',
} as const
export function semanticRole(type: string) {
	return Object.hasOwn(semanticRoles, type)
		? semanticRoles[type as keyof typeof semanticRoles]
		: undefined
}
export function textColor(tokens: ThemeTokens, type: string) {
	const role = semanticRole(type)
	return role ? tokens[`color${role}`] : tokens.textColorPrimary
}
export function textSize(tokens: ThemeTokens, size: string | number) {
	const keys = {
		xs: 'fontSizeXs',
		sm: 'fontSizeSm',
		base: 'fontSizeBase',
		md: 'fontSizeMd',
		lg: 'fontSizeLg',
		xl: 'fontSizeXl',
		xxl: 'fontSizeXxl',
	} as const
	if (typeof size === 'string' && Object.hasOwn(keys, size))
		return tokens[keys[size as keyof typeof keys]]
	return kitLength(size, 14).css
}
export type TextFormatOptions = {
	format?: string
	digits?: number
	symbol?: string
	thousandsSeparator?: boolean
	type?: string
	startLen?: number
	endLen?: number
	maskChar?: string
}
export function formatDate(
	value: string | number,
	options: TextFormatOptions = {},
) {
	if (value === '') return ''
	const date = new Date(value)
	if (!Number.isFinite(date.getTime())) return String(value)
	const parts: Record<string, string> = {
		YYYY: String(date.getFullYear()),
		YY: String(date.getFullYear()).slice(-2),
		MM: String(date.getMonth() + 1).padStart(2, '0'),
		M: String(date.getMonth() + 1),
		DD: String(date.getDate()).padStart(2, '0'),
		D: String(date.getDate()),
		HH: String(date.getHours()).padStart(2, '0'),
		H: String(date.getHours()),
		mm: String(date.getMinutes()).padStart(2, '0'),
		m: String(date.getMinutes()),
		ss: String(date.getSeconds()).padStart(2, '0'),
		s: String(date.getSeconds()),
	}
	return (options.format || 'YYYY-MM-DD').replace(
		/YYYY|YY|MM|DD|HH|mm|ss|M|D|H|m|s/g,
		(token) => parts[token]!,
	)
}
export function formatPrice(
	value: string | number,
	options: TextFormatOptions = {},
) {
	if (value === '' || (typeof value === 'string' && !value.trim())) return ''
	const amount = Number(value)
	if (!Number.isFinite(amount)) return String(value)
	const digits = Number.isFinite(options.digits)
		? Math.max(0, Math.min(20, Math.floor(options.digits!)))
		: 2
	const parts = amount.toFixed(digits).split('.')
	if (options.thousandsSeparator !== false)
		parts[0] = parts[0]!.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
	return (options.symbol ?? '¥') + parts.join('.')
}
export function maskText(
	value: string,
	options: TextFormatOptions = {},
): string {
	const chars = Array.from(value),
		mask = options.maskChar ?? '*'
	let start = options.startLen ?? 0,
		end = options.endLen ?? 0
	switch (options.type) {
		case 'phone':
			if (chars.length < 7) return value
			start = 3
			end = 4
			break
		case 'idcard':
			if (chars.length < 8) return value
			start = 4
			end = 4
			break
		case 'name':
			start = 1
			end = 0
			break
		case 'email': {
			const at = value.indexOf('@')
			if (at <= 0 || at !== value.lastIndexOf('@') || at === value.length - 1)
				return value
			return (
				maskText(value.slice(0, at), { startLen: 3, maskChar: mask }) +
				value.slice(at)
			)
		}
	}
	start = Number.isFinite(start) ? Math.max(0, Math.floor(start)) : 0
	end = Number.isFinite(end) ? Math.max(0, Math.floor(end)) : 0
	if (start + end >= chars.length) return value
	return (
		chars.slice(0, start).join('') +
		mask.repeat(chars.length - start - end) +
		(end ? chars.slice(-end).join('') : '')
	)
}

const textEntities: Record<string, string> = {
	nbsp: '\u00a0',
	lt: '<',
	gt: '>',
	amp: '&',
	apos: "'",
	quot: '"',
	ensp: '\u2002',
	emsp: '\u2003',
}
export function displayText(value: string, space: string, decode: boolean) {
	const decoded = decode
		? value.replace(
				/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,
				(original, entity: string) => {
					if (entity[0] !== '#')
						return Object.hasOwn(textEntities, entity)
							? textEntities[entity]!
							: original
					const number = parseInt(
						entity[1]?.toLowerCase() === 'x'
							? entity.slice(2)
							: entity.slice(1),
						entity[1]?.toLowerCase() === 'x' ? 16 : 10,
					)
					return number > 0 &&
						number <= 0x10ffff &&
						!(number >= 0xd800 && number <= 0xdfff)
						? String.fromCodePoint(number)
						: original
				},
			)
		: value
	const character =
		space === 'ensp'
			? '\u2002'
			: space === 'emsp'
				? '\u2003'
				: space === 'nbsp'
					? '\u00a0'
					: ''
	return character ? decoded.replace(/ /g, character) : decoded
}
