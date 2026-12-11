import { ref, type ComputedRef, type InjectionKey } from 'vue'
export type SwiperItem = string | Record<string, unknown>
export type SwiperMode = 'default' | 'banner' | 'card' | 'vertical'
export type SwiperSource = 'touch' | 'autoplay' | 'programmatic'
export type SwiperExpose = { prev: () => void; next: () => void }
export function swiperPreset(mode: string) {
	return {
		autoplay: mode === 'banner',
		circular: mode === 'banner',
		vertical: mode === 'vertical',
		height: mode === 'card' ? '196px' : mode === 'vertical' ? '180px' : '160px',
		previousMargin: mode === 'card' ? '52px' : '0px',
		nextMargin: mode === 'card' ? '52px' : '0px',
		radius: mode === 'card' ? '12px' : '8px',
		indicatorType: mode === 'banner' || mode === 'card' ? 'line' : 'dot',
	}
}
export function swiperList(
	list: readonly SwiperItem[],
	imageKey: string,
	titleKey: string,
	descKey: string,
) {
	const field = (item: Record<string, unknown>, key: string) =>
		Object.hasOwn(item, key) ? item[key] : undefined
	const text = (value: unknown) =>
		typeof value === 'string' ||
		typeof value === 'number' ||
		typeof value === 'boolean'
			? String(value)
			: ''
	return list.map((original) => {
		if (typeof original === 'string')
			return { image: original, title: '', desc: '', original }
		if (!original || typeof original !== 'object')
			return { image: '', title: '', desc: '', original }
		const image = field(original, imageKey) || field(original, 'src')
		return {
			image: typeof image === 'string' ? image : '',
			title: text(field(original, titleKey)),
			desc: text(field(original, descKey)),
			original,
		}
	})
}
export function swiperCount(value: number) {
	return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
}
export function swiperMultiple(requested: number, total: number) {
	return Math.max(
		1,
		Math.min(swiperCount(total) || 1, swiperCount(requested) || 1),
	)
}
export function swiperIndex(
	value: number,
	total: number,
	multiple = 1,
	circular = false,
) {
	const limit = Math.max(
		0,
		swiperCount(total) - (circular ? 1 : swiperMultiple(multiple, total)),
	)
	return Number.isFinite(value)
		? Math.max(0, Math.min(limit, Math.floor(value)))
		: 0
}
export function createSwiperState(
	read: () => {
		modelValue: number
		total: number
		multiple: number
		circular: boolean
	},
	emit: (
		event: 'update:modelValue' | 'change' | 'animationfinish',
		index: number,
		source: SwiperSource,
	) => void,
) {
	const current = ref(0)
	let pending: number | undefined,
		alive = true
	const options = () => read()
	function sync() {
		if (!alive) return
		const p = options(),
			next = swiperIndex(p.modelValue, p.total, p.multiple, p.circular)
		if (next !== current.value) {
			current.value = next
			pending = next
		}
		if (next !== p.modelValue) emit('update:modelValue', next, 'programmatic')
	}
	function move(delta: number) {
		if (!alive) return
		const p = options(),
			total = swiperCount(p.total)
		if (!total) return
		const next = p.circular
			? (current.value + (delta % total) + total) % total
			: swiperIndex(current.value + delta, total, p.multiple, false)
		if (next === current.value) return
		current.value = next
		pending = next
		emit('update:modelValue', next, 'programmatic')
		emit('change', next, 'programmatic')
	}
	function change(index: number, source: string) {
		if (!alive) return
		const p = options(),
			next = swiperIndex(index, p.total, p.multiple, p.circular)
		if (next !== index) return
		const user = source === 'touch' || source === 'autoplay'
		if (pending !== undefined && !user) {
			if (next === pending) pending = undefined
			return
		}
		pending = undefined
		if (next === current.value) return
		current.value = next
		const kind = user ? source : 'programmatic'
		emit('update:modelValue', next, kind)
		emit('change', next, kind)
	}
	function finish(index: number, source: string) {
		if (!alive || index !== current.value) return
		if (pending === index) pending = undefined
		emit(
			'animationfinish',
			index,
			source === 'touch' || source === 'autoplay' ? source : 'programmatic',
		)
	}
	return {
		current,
		sync,
		move,
		change,
		finish,
		dispose() {
			alive = false
			pending = undefined
		},
	}
}
export type SwiperContext = {
	mode: ComputedRef<string>
	current: ComputedRef<number>
	radius: ComputedRef<string>
	register: (id: string) => void
	unregister: (id: string) => void
	index: (id: string) => number
}
export const swiperKey: InjectionKey<SwiperContext> = Symbol('kit-ui:swiper')
