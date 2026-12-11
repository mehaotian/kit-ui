import { parseIconSize } from '../k-icon/model.ts'
const sizes: Record<string, number> = { xs: 16, sm: 20, md: 24, lg: 32, xl: 40 }
export const loadingSize = (size: string | number) =>
	typeof size === 'string' && Object.hasOwn(sizes, size)
		? `${sizes[size]}px`
		: parseIconSize(size)
