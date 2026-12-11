import type { ComputedRef, Ref, InjectionKey } from 'vue'
export function gridUnits(value: number, fallback = 0) {
	return Number.isFinite(value)
		? Math.max(0, Math.min(24, Math.floor(value)))
		: fallback
}
export function nonnegative(value: number) {
	return Number.isFinite(value) ? Math.max(0, value) : 0
}
export type ColConfig = {
	span?: number
	offset?: number
	push?: number
	pull?: number
}
export type ResponsiveCol = ColConfig & {
	xs?: number | ColConfig
	sm?: number | ColConfig
	md?: number | ColConfig
	lg?: number | ColConfig
	xl?: number | ColConfig
}
export function resolveCol(props: ResponsiveCol, width: number) {
	let config: ColConfig = {
		span: props.span ?? 24,
		offset: props.offset ?? 0,
		push: props.push ?? 0,
		pull: props.pull ?? 0,
	}
	for (const [key, limit] of [
		['xs', 0],
		['sm', 576],
		['md', 768],
		['lg', 992],
		['xl', 1200],
	] as const) {
		if (width < limit) break
		const next = props[key]
		if (typeof next === 'number') config = { ...config, span: next }
		else if (next) {
			for (const name of ['span', 'offset', 'push', 'pull'] as const)
				if (next[name] !== undefined) config[name] = next[name]
		}
	}
	return {
		span: gridUnits(config.span!, 24),
		offset: gridUnits(config.offset!),
		push: gridUnits(config.push!),
		pull: gridUnits(config.pull!),
	}
}
export const rowKey: InjectionKey<{
	gutter: ComputedRef<number>
	width: Ref<number>
}> = Symbol('kit-ui:row')
