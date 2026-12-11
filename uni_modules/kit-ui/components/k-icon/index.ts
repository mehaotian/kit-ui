export * from './icons.ts'
export { loadIconFont } from './font.ts'
export interface KIconProps {
	name?: string
	size?: string | number
	color?: string
	prefix?: string
	iconHost?: string
	customStyle?: string
	disabled?: boolean
	loading?: boolean
	spin?: boolean
	spinSpeed?: number
	spinReverse?: boolean
	label?: string
}
