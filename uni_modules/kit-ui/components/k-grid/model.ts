import {
	computed,
	shallowRef,
	type ComputedRef,
	type Ref,
	type InjectionKey,
} from 'vue'
export function createItemRegistry<T extends { id: string; order?: number }>() {
	const records = shallowRef<T[]>([])
	const items = computed(() =>
		records.value
			.map((item, index) => ({ item, index }))
			.sort((a, b) => (a.item.order ?? a.index) - (b.item.order ?? b.index))
			.map((record) => record.item),
	)
	function set(item: T) {
		const index = records.value.findIndex((record) => record.id === item.id)
		records.value =
			index < 0
				? [...records.value, item]
				: records.value.map((record) => (record.id === item.id ? item : record))
	}
	return {
		items,
		set,
		remove(id: string) {
			records.value = records.value.filter((item) => item.id !== id)
		},
		index: (id: string) => items.value.findIndex((item) => item.id === id),
	}
}
export function gridColumns(value: number) {
	return Number.isFinite(value)
		? Math.max(1, Math.min(24, Math.floor(value)))
		: 4
}
export function gridCellWidth(width: number, columns: number, gutter: number) {
	return Math.max(0, (width - Math.max(0, gutter) * (columns - 1)) / columns)
}
export type GridConfig = {
	column: number
	border: boolean
	borderColor: string
	gutter: number
	square: boolean
	clickable: boolean
	direction: string
	center: boolean
	iconSize: string | number
	bgColor: string
	reverse: boolean
}
export type GridRecord = { id: string; order?: number }
export const gridKey: InjectionKey<{
	config: ComputedRef<GridConfig>
	width: Ref<number>
	registry: ReturnType<typeof createItemRegistry<GridRecord>>
	select: (id: string, event: UniPointerEvent | UniKeyEvent) => void
}> = Symbol('kit-ui:grid')

export function gridRoute(
	url: string,
	to: string,
	replace: boolean,
	linkType: string,
) {
	return {
		url: url || to,
		type: replace && linkType === 'navigateTo' ? 'redirectTo' : linkType,
	}
}
