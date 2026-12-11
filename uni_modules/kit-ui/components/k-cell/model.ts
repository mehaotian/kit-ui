export type CellSize = 'small' | 'medium' | 'large'
export interface CellProps {
	title?: string
	value?: string
	label?: string
	size?: CellSize
	icon?: string
	rightText?: string
	isLink?: boolean
	clickable?: boolean
	border?: boolean | null
	disabled?: boolean
	url?: string
	linkType?: 'navigateTo' | 'redirectTo' | 'reLaunch' | 'switchTab'
	required?: boolean
	customStyle?: string
}
// Structural bridge shared with existing List; callbacks are removed on unmount.
export interface CellBorderChild {
	initBorder(): void
	initBorderNull(): void
}
export function createCellBorders() {
	const children: CellBorderChild[] = []
	return {
		register(child: CellBorderChild) {
			if (!children.includes(child)) {
				children[children.length - 1]?.initBorderNull()
				children.push(child)
				child.initBorder()
			}
		},
		unregister(child: CellBorderChild) {
			const index = children.indexOf(child)
			if (index >= 0) {
				const wasLast = index === children.length - 1
				children.splice(index, 1)
				if (wasLast) children[children.length - 1]?.initBorder()
			}
		},
	}
}
