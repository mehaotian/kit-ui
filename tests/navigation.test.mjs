import assert from 'node:assert/strict'
import test from 'node:test'
import { reactive } from 'vue'
import {
	createTabsState,
	tabIndex,
	nextTabIndex,
	tabIndicator,
} from '../uni_modules/kit-ui/components/k-tabs/model.ts'
import {
	swiperList,
	swiperPreset,
	swiperIndex,
	swiperMultiple,
	createSwiperState,
} from '../uni_modules/kit-ui/components/k-swiper/model.ts'
import {
	createImageSource,
	imageDimension,
} from '../uni_modules/kit-ui/components/k-image/model.ts'
import {
	navbarLayout,
	navbarTitleInset,
	navbarBackDelta,
} from '../uni_modules/kit-ui/components/k-navbar/model.ts'
import {
	badgeText,
	badgePosition,
} from '../uni_modules/kit-ui/components/k-badge/model.ts'
const pane = (id, name, order) => ({
	id,
	name,
	order,
	title: id,
	disabled: false,
	dot: false,
	badge: '',
	icon: '',
})
const deferred = () => {
	let resolve
	const promise = new Promise((r) => {
		resolve = r
	})
	return { promise, resolve }
}

test('Tabs 严格区分 0/字符串，禁用项不回退；删项和显式排序更新所有索引', () => {
	const props = reactive({
			modelValue: 0,
			valueType: 'name',
			disabled: false,
			lazy: false,
			destroyOnHide: false,
		}),
		events = []
	const tabs = createTabsState(
		() => props,
		(event, value) => {
			events.push([event, value])
			if (event === 'update:modelValue') props.modelValue = value
		},
	)
	tabs.register(pane('a', 'a'))
	tabs.register(pane('zero', 0))
	tabs.register(pane('text', '0'))
	assert.equal(tabs.active.value, 'zero')
	assert.equal(tabIndex(tabs.panes.value, '0', 'name'), 2)
	tabs.unregister('a')
	assert.equal(tabs.activeIndex.value, 0)
	props.valueType = 'index'
	props.modelValue = 1
	assert.equal(tabs.active.value, 'text')
	tabs.update(pane('text', '0', -1))
	assert.equal(tabs.active.value, 'zero')
	tabs.update({ ...pane('text', '0', -1), disabled: true })
	props.modelValue = 0
	tabs.repair()
	assert.equal(tabs.active.value, 'zero')
	assert.deepEqual(events.at(-1), ['update:modelValue', 1])
	tabs.unregister('text')
	tabs.repair()
	assert.equal(props.modelValue, 0)
	tabs.dispose()
})
test('Tabs beforeChange 只调用一次，快速选择仅最后一项生效，拒绝/异常与卸载不提交', async () => {
	const remote = deferred(),
		events = [],
		props = {
			modelValue: 'a',
			valueType: 'name',
			disabled: false,
			lazy: false,
			destroyOnHide: false,
			beforeChange: undefined,
		}
	const tabs = createTabsState(
		() => props,
		(...args) => events.push(args),
	)
	for (const id of ['a', 'b', 'c']) tabs.register(pane(id, id))
	let calls = 0
	props.beforeChange = () => {
		calls++
		return remote.promise
	}
	const old = tabs.select(1)
	const latest = tabs.select(2)
	assert.equal(await old, false)
	remote.resolve(true)
	assert.equal(await latest, true)
	assert.equal(calls, 2)
	assert.deepEqual(
		events.filter((e) => e[0] === 'change'),
		[['change', 'c', 2]],
	)
	for (const guard of [
		() => false,
		() => Promise.reject(Error('fail')),
		() => {
			throw Error('fail')
		},
	]) {
		props.beforeChange = guard
		assert.equal(await tabs.select(1), false)
	}
	props.beforeChange = () => new Promise(() => {})
	const pending = tabs.select(1)
	tabs.dispose()
	assert.equal(await pending, false)
	assert.equal(tabs.pending.value, false)
})
test('Tabs 外部 model 在切换拦截完成前改变时，不回写旧选择；禁用不发点击', async () => {
	const remote = deferred(),
		events = [],
		props = {
			modelValue: 'a',
			valueType: 'name',
			disabled: false,
			lazy: false,
			destroyOnHide: false,
			beforeChange: () => remote.promise,
		}
	const tabs = createTabsState(
		() => props,
		(...args) => events.push(args),
	)
	tabs.register(pane('a', 'a'))
	tabs.register(pane('b', 'b'))
	const pending = tabs.select(1)
	props.modelValue = 'b'
	remote.resolve(true)
	assert.equal(await pending, false)
	props.disabled = true
	assert.equal(await tabs.select(0), false)
	assert.deepEqual(events, [['click', 'b', 1]])
	tabs.dispose()
})
test('Tabs 键盘跨越禁用项并循环，指示器限制在当前按钮内', () => {
	const panes = [
		pane('a', 'a'),
		{ ...pane('b', 'b'), disabled: true },
		pane('c', 'c'),
	]
	assert.equal(nextTabIndex(panes, 0, 'ArrowRight'), 2)
	assert.equal(nextTabIndex(panes, 0, 'ArrowLeft'), 2)
	assert.equal(nextTabIndex(panes, 2, 'Home'), 0)
	assert.equal(nextTabIndex(panes, 0, 'End'), 2)
	assert.deepEqual(tabIndicator(40, 80, 16, ''), { left: 56, width: 48 })
	assert.deepEqual(tabIndicator(40, 80, 16, '200px'), { left: 40, width: 80 })
})
test('Swiper 字符串图片不变成标题/描述；标准对象保留 0/false、原引用与循环数据', () => {
	const original = { image: 'a.png', title: 0, desc: false }
	original.self = original
	const list = swiperList(['b.png', original], 'image', 'title', 'desc')
	assert.deepEqual(list[0], {
		image: 'b.png',
		title: '',
		desc: '',
		original: 'b.png',
	})
	assert.equal(list[1].title, '0')
	assert.equal(list[1].desc, 'false')
	assert.equal(list[1].original, original)
	assert.equal(
		swiperList([{ cover: 'x.png', name: '标题' }], 'cover', 'name', 'desc')[0]
			.image,
		'x.png',
	)
	assert.equal(swiperPreset('banner').autoplay, true)
	assert.equal(swiperMultiple(9, 3), 3)
	assert.equal(swiperIndex(NaN, 3), 0)
	assert.equal(swiperIndex(8, 3, 2, false), 1)
})
test('Swiper 程序切屏和原生回声只发一次，快速 next 不被旧回声回退，边界无假 change', () => {
	const props = { modelValue: 0, total: 3, multiple: 1, circular: false },
		events = []
	const state = createSwiperState(
		() => props,
		(event, index, source) => {
			events.push([event, index, source])
			if (event === 'update:modelValue') props.modelValue = index
		},
	)
	state.sync()
	state.move(-1)
	assert.equal(events.length, 0)
	state.move(1)
	state.move(1)
	state.sync()
	state.change(1, '')
	assert.equal(state.current.value, 2)
	state.change(2, '')
	assert.equal(events.filter((e) => e[0] === 'change').length, 2)
	state.move(1)
	assert.equal(events.length, 4)
	state.change(1, 'touch')
	assert.deepEqual(events.at(-1), ['change', 1, 'touch'])
	state.finish(0, '')
	assert.equal(events.at(-1)[0], 'change')
	state.finish(1, 'touch')
	assert.deepEqual(events.at(-1), ['animationfinish', 1, 'touch'])
	state.dispose()
	state.change(0, 'touch')
	assert.equal(state.current.value, 1)
})
test('Swiper 列表收缩同步索引，外部绑定静默；空数组不会循环', () => {
	const props = { modelValue: 9, total: 3, multiple: 1, circular: false },
		events = []
	const state = createSwiperState(
		() => props,
		(...e) => events.push(e),
	)
	state.sync()
	assert.equal(state.current.value, 2)
	assert.deepEqual(events, [['update:modelValue', 2, 'programmatic']])
	props.modelValue = 1
	state.sync()
	state.change(1, '')
	assert.equal(events.length, 1)
	props.total = 0
	state.sync()
	assert.equal(state.current.value, 0)
	state.move(1)
	assert.equal(events.filter((e) => e[0] === 'change').length, 0)
	state.dispose()
})
test('Image 请求切换/重试拒绝过期回调，备用图去重，最终失败只发一次；卸载不回写', () => {
	const events = [],
		source = createImageSource(
			(e) => events.push(['load', e]),
			(e) => events.push(['error', e]),
		)
	source.reset('a', ['a', '', 'b', 'b'])
	const first = source.state.value
	first.error('first')
	assert.equal(source.state.value.src, 'b')
	first.load('stale')
	assert.equal(source.state.value.status, 'loading')
	const second = source.state.value
	second.load('ok')
	second.load('duplicate')
	assert.deepEqual(events, [['load', 'ok']])
	source.reset('c', [])
	const third = source.state.value
	source.reset('', [])
	third.error('stale')
	assert.equal(source.state.value.status, 'empty')
	source.reset('d', [])
	source.state.value.error('last')
	source.state.value.error('duplicate')
	assert.deepEqual(events, [
		['load', 'ok'],
		['error', 'last'],
	])
	source.reset('e', [])
	const pending = source.state.value
	source.dispose()
	pending.load('late')
	assert.equal(events.length, 2)
	assert.equal(imageDimension(0), '0px')
	assert.equal(imageDimension('120'), '120px')
})
test('Navbar 布局按安全区/有效胶囊计算，宽标题避让实际按钮，返回 delta 限制历史栈', () => {
	const info = { windowWidth: 390, safeAreaInsets: { top: 47 } }
	assert.deepEqual(navbarLayout(info, false), {
		top: 0,
		height: 44,
		right: 16,
		total: 44,
	})
	assert.deepEqual(
		navbarLayout(info, true, { width: 80, height: 32, top: 53, left: 294 }),
		{ top: 47, height: 44, right: 106, total: 91 },
	)
	assert.equal(
		navbarLayout(info, true, { width: 80, height: 32, top: NaN, left: 294 })
			.right,
		16,
	)
	assert.equal(navbarTitleInset(70, 44, 106), 158)
	assert.equal(navbarBackDelta(100, 3), 2)
	assert.equal(navbarBackDelta(NaN, 1), 0)
})
test('Badge 数字零/非有限值与最大值正确，0 偏移仍保留锚点定位', () => {
	assert.equal(badgeText(0, 99, false), '')
	assert.equal(badgeText('0', 99, false), '')
	assert.equal(badgeText(0, 99, true), '0')
	assert.equal(badgeText(NaN, 99, true), '')
	assert.equal(badgeText(100, 99, false), '99+')
	assert.deepEqual(badgePosition('top-right', 20, [0, 0]), {
		right: '-10px',
		top: '-10px',
	})
})
