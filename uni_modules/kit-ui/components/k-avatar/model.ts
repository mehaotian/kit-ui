import { kitLength } from '../../utils/length.ts'
export function avatarSize(value: string | number) {
	const presets: Record<string, number> = { small: 32, medium: 40, large: 56 }
	return kitLength(
		typeof value === 'string' && Object.hasOwn(presets, value)
			? presets[value]!
			: value,
		40,
	)
}
export function avatarInitials(text: string) {
	const clean = text.trim()
	if (!clean) return ''
	if (/[\u3400-\u9fff]/.test(clean))
		return Array.from(clean).slice(0, 2).join('')
	const words = clean.split(/\s+/)
	return (
		words.length > 1
			? Array.from(words[0]!)[0]! + Array.from(words[1]!)[0]!
			: Array.from(clean).slice(0, 2).join('')
	).toUpperCase()
}
