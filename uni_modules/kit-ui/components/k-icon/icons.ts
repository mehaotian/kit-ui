import { ICON_UNICODE_MAP } from './fonts/k-icon.ts'
export { ICON_UNICODE_MAP } from './fonts/k-icon.ts'

const names = Object.keys(ICON_UNICODE_MAP).sort()
export function getIconUnicode(name: string): string | null {
	return Object.hasOwn(ICON_UNICODE_MAP, name) ? ICON_UNICODE_MAP[name]! : null
}
export function hasIcon(name: string): boolean {
	return Object.hasOwn(ICON_UNICODE_MAP, name)
}
export function getAllIconNames(): string[] {
	return [...names]
}
export function getIconNamesByType(type: 'fill' | 'line' | 'other'): string[] {
	return names.filter((name) =>
		type === 'other' ? !/-(fill|line)$/.test(name) : name.endsWith('-' + type),
	)
}
export function searchIcons(keyword: string): string[] {
	const query = keyword.trim().toLowerCase()
	return query ? names.filter((name) => name.toLowerCase().includes(query)) : []
}
export function getIconBaseName(name: string): string {
	return name.replace(/-(fill|line)$/, '')
}
export function getIconVariants(base: string): string[] {
	return [base + '-fill', base + '-line', base].filter(hasIcon)
}
