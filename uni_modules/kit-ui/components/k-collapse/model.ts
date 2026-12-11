import { computed, ref, type InjectionKey } from 'vue'
import { createItemRegistry } from '../k-grid/model.ts'
export type CollapseName = string | number
export type CollapseValue = CollapseName | CollapseName[]
export type CollapseItem = {
	id: string
	name: CollapseName
	disabled: boolean
	order?: number
	expanded?: boolean
}
export function collapseNames(
	value: CollapseValue | undefined,
	accordion: boolean,
): CollapseName[] {
	const names = [
		...new Set(
			(Array.isArray(value)
				? value
				: value === undefined || value === ''
					? []
					: [value]
			).filter(
				(name) =>
					typeof name === 'string' ||
					(typeof name === 'number' && Number.isFinite(name)),
			),
		),
	]
	return accordion ? names.slice(0, 1) : names
}
export function createCollapseState(
	read: () => {
		modelValue?: CollapseValue
		accordion: boolean
		disabled: boolean
	},
	emit: (
		value: CollapseValue,
		detail: {
			name: CollapseName
			index: number
			expanded: boolean
			value: CollapseValue
		},
	) => void,
) {
	const registry = createItemRegistry<CollapseItem>(),
		local = ref<CollapseValue>([])
	const names = computed(() =>
		collapseNames(read().modelValue ?? local.value, read().accordion),
	)
	const nameOf = (item: CollapseItem, index: number) =>
		item.name === '' ? index : item.name
	const expanded = (id: string) => {
		const index = registry.index(id),
			item = registry.items.value[index]
		return !!item && names.value.includes(nameOf(item, index))
	}
	function set(item: CollapseItem) {
		const previous = registry.items.value.find(
			(record) => record.id === item.id,
		)
		registry.set(item)
		if (
			read().modelValue !== undefined ||
			read().accordion ||
			item.expanded === undefined ||
			previous?.expanded === item.expanded
		)
			return
		const name = nameOf(item, registry.index(item.id))
		local.value = item.expanded
			? [...new Set([...names.value, name])]
			: names.value.filter((value) => value !== name)
	}
	function toggle(id: string) {
		const index = registry.index(id),
			item = registry.items.value[index]
		if (!item || read().disabled || item.disabled) return
		const name = nameOf(item, index),
			next = !expanded(id)
		const value: CollapseValue = read().accordion
			? next
				? name
				: ''
			: next
				? [...names.value, name]
				: names.value.filter((key) => key !== name)
		if (read().modelValue === undefined) local.value = value
		emit(value, { name, index, expanded: next, value })
		return next
	}
	return {
		registry,
		set,
		expanded,
		toggle,
		disabled: computed(() => read().disabled),
	}
}
export const collapseKey: InjectionKey<ReturnType<typeof createCollapseState>> =
	Symbol('kit-ui:collapse')

export type CollapseChangeDetail = {
	name: CollapseName
	index: number
	expanded: boolean
	value: CollapseValue
}
export function collapseChangeEvent(
	items: CollapseItem[],
	value: CollapseValue,
	accordion: boolean,
	detail: CollapseChangeDetail,
) {
	return {
		detail: accordion
			? { name: detail.name, index: detail.index, expanded: detail.expanded }
			: items.flatMap((item, index) => {
					const name = item.name === '' ? index : item.name
					return collapseNames(value, false).includes(name)
						? [{ name, index }]
						: []
				}),
	}
}
