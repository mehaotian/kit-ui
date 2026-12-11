import { computed, ref, shallowRef, type InjectionKey } from 'vue'
export type TabValue = string | number
export type TabPane = {
	id: string
	name: TabValue
	title: string
	disabled: boolean
	dot: boolean
	badge: TabValue
	icon: string
	order?: number
}
export type TabBeforeChange = (
	name: TabValue,
	index: number,
) => boolean | void | Promise<boolean | void>
export const tabName = (pane: TabPane, index: number): TabValue =>
	pane.name === '' ? index : pane.name
export const tabKey = (
	pane: TabPane,
	index: number,
	valueType: string,
): TabValue => (valueType === 'index' ? index : tabName(pane, index))
export function tabIndex(panes: TabPane[], value: TabValue, valueType: string) {
	const match = panes.findIndex((p, i) => tabKey(p, i, valueType) === value)
	return match >= 0 && !panes[match]!.disabled
		? match
		: panes.findIndex((p) => !p.disabled)
}
export function nextTabIndex(panes: TabPane[], current: number, key: string) {
	if (key === 'Home') return panes.findIndex((p) => !p.disabled)
	if (key === 'End') {
		for (let index = panes.length - 1; index >= 0; index--)
			if (!panes[index]!.disabled) return index
		return -1
	}
	const direction = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0
	if (!direction || !panes.length) return -1
	for (let offset = 1; offset <= panes.length; offset++) {
		const index = (current + direction * offset + panes.length) % panes.length
		if (!panes[index]!.disabled) return index
	}
	return -1
}
export function tabSize(size: string) {
	return size === 'small'
		? { height: 36, font: 13, padding: 12, icon: 16 }
		: size === 'large'
			? { height: 52, font: 17, padding: 20, icon: 20 }
			: { height: 44, font: 14, padding: 16, icon: 18 }
}
export function tabIndicator(
	left: number,
	width: number,
	padding: number,
	lineWidth: string,
) {
	const explicit = /^\d+(?:\.\d+)?px$/.test(lineWidth)
		? Number(lineWidth.slice(0, -2))
		: NaN
	const resolved = Math.max(
		0,
		Math.min(
			width,
			Number.isFinite(explicit) ? explicit : Math.max(0, width - padding * 2),
		),
	)
	return { left: left + (width - resolved) / 2, width: resolved }
}
export function createTabsState(
	read: () => {
		modelValue: TabValue
		valueType: string
		disabled: boolean
		lazy: boolean
		destroyOnHide: boolean
		beforeChange?: TabBeforeChange
	},
	emit: (
		event: 'update:modelValue' | 'change' | 'click',
		value: TabValue,
		index?: number,
	) => void,
) {
	const records = shallowRef<TabPane[]>([]),
		pending = ref(false)
	const panes = computed(() =>
		records.value
			.map((pane, index) => ({ pane, index }))
			.sort((a, b) => (a.pane.order ?? a.index) - (b.pane.order ?? b.index))
			.map((item) => item.pane),
	)
	const activeIndex = computed(() =>
		tabIndex(panes.value, read().modelValue, read().valueType),
	)
	const active = computed(() => panes.value[activeIndex.value]?.id)
	let version = 0,
		disposed = false,
		cancelWait: (() => void) | undefined
	function cancel() {
		version++
		pending.value = false
		cancelWait?.()
		cancelWait = undefined
	}
	function register(pane: TabPane) {
		cancel()
		records.value = [...records.value.filter((p) => p.id !== pane.id), pane]
	}
	function update(pane: TabPane) {
		cancel()
		records.value = records.value.map((p) => (p.id === pane.id ? pane : p))
	}
	function unregister(id: string) {
		cancel()
		records.value = records.value.filter((p) => p.id !== id)
	}
	function repair() {
		if (disposed) return
		const index = activeIndex.value,
			pane = panes.value[index]
		if (!pane) return
		const key = tabKey(pane, index, read().valueType)
		if (key !== read().modelValue) emit('update:modelValue', key)
	}
	async function select(index: number) {
		const pane = panes.value[index]
		if (disposed || !pane || read().disabled || pane.disabled) return false
		const name = tabName(pane, index)
		emit('click', name, index)
		if (pane.id === active.value) return false
		cancel()
		const token = version,
			handler = read().beforeChange,
			originalValue = read().modelValue
		pending.value = true
		let allowed = false
		try {
			const result = handler?.(name, index)
			if (disposed || token !== version) return false
			allowed = await Promise.race([
				Promise.resolve(result).then((value) => value !== false),
				new Promise<boolean>((resolve) => {
					cancelWait = () => resolve(false)
				}),
			])
		} catch {
			allowed = false
		}
		if (disposed || token !== version) return false
		pending.value = false
		cancelWait = undefined
		if (!allowed || read().modelValue !== originalValue) return false
		emit('update:modelValue', tabKey(pane, index, read().valueType))
		emit('change', name, index)
		return true
	}
	return {
		panes,
		activeIndex,
		active,
		pending,
		options: computed(read),
		register,
		update,
		unregister,
		repair,
		select,
		cancel,
		dispose() {
			cancel()
			disposed = true
		},
	}
}
export type TabsState = ReturnType<typeof createTabsState>
export const tabsKey: InjectionKey<TabsState> = Symbol('kit-ui:tabs')
