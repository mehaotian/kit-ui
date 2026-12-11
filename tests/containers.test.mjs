import assert from 'node:assert/strict'
import test from 'node:test'
import { reactive } from 'vue'
import {
	createCollapseState,
	collapseNames,
} from '../uni_modules/kit-ui/components/k-collapse/model.ts'
import {
	createPullRefreshState,
	refreshNumber,
} from '../uni_modules/kit-ui/components/k-pull-refresh/model.ts'
import {
	shouldShowBuiltInLoadMore,
	resolveAllLoadMoreTexts,
} from '../uni_modules/kit-ui/components/k-list/model.ts'

test('Collapse 受控值区分 0/字符串，双向切换一次，禁用/删除/重排不误删', () => {
	const options = reactive({
		modelValue: [0],
		accordion: false,
		disabled: false,
	})
	const events = [],
		state = createCollapseState(
			() => options,
			(value, detail) => {
				events.push(detail)
				options.modelValue = value
			},
		)
	state.registry.set({ id: 'a', name: 0, disabled: false, order: 0 })
	state.registry.set({ id: 'b', name: '0', disabled: false, order: 1 })
	state.registry.set({ id: 'c', name: 'disabled', disabled: true })
	assert.equal(state.expanded('a'), true)
	assert.equal(state.expanded('b'), false)
	state.toggle('b')
	assert.deepEqual(options.modelValue, [0, '0'])
	assert.equal(events.length, 1)
	state.toggle('c')
	state.registry.remove('missing')
	assert.equal(state.registry.items.value.length, 3)
	assert.equal(events.length, 1)
	options.accordion = true
	assert.equal(state.expanded('b'), false)
	state.toggle('b')
	assert.equal(options.modelValue, '0')
	state.toggle('b')
	assert.equal(options.modelValue, '')
	state.registry.set({ id: 'a', name: 0, disabled: false, order: 3 })
	assert.equal(state.registry.index('a'), 2)
	options.disabled = true
	state.toggle('a')
	assert.equal(events.length, 3)
	options.modelValue = 0
	assert.equal(state.expanded('a'), true)
	state.registry.remove('a')
	assert.equal(state.expanded('a'), false)
})
test('Collapse 无 v-model 可使用内部状态；数组去重/非法值与手风琴规范化', () => {
	const state = createCollapseState(
		() => ({ accordion: false, disabled: false }),
		() => {},
	)
	state.registry.set({ id: 'first', name: '', disabled: false })
	state.toggle('first')
	assert.equal(state.expanded('first'), true)
	state.toggle('first')
	assert.equal(state.expanded('first'), false)
	assert.deepEqual(collapseNames([0, 0, '0', NaN], false), [0, '0'])
	assert.deepEqual(collapseNames([0, 'a'], true), [0])
})
test('分页页脚优先级、完成会话及文案覆盖', () => {
	assert.equal(
		shouldShowBuiltInLoadMore(false, false, true, false, false, false, false),
		false,
	)
	assert.equal(
		shouldShowBuiltInLoadMore(false, false, true, false, false, true, false),
		true,
	)
	assert.equal(
		shouldShowBuiltInLoadMore(false, false, true, false, false, true, true),
		false,
	)
	assert.equal(
		shouldShowBuiltInLoadMore(false, true, false, true, true, true, false),
		false,
	)
	assert.equal(
		shouldShowBuiltInLoadMore(true, false, false, true, true, true, false),
		false,
	)
	assert.equal(
		shouldShowBuiltInLoadMore(false, false, true, false, true, false, true),
		true,
	)
	assert.deepEqual(
		resolveAllLoadMoreTexts(
			{ loadingText: '请求中', errorText: '' },
			'加载中',
			'结束',
			'重试',
			'更多',
		),
		{
			loadingText: '请求中',
			finishedText: '结束',
			errorText: '重试',
			idleText: '更多',
		},
	)
})
test('刷新受控完成不回声，重复 start/finish、快刷新和隐藏/卸载释放', (t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] })
	const options = {
		loading: false,
		disabled: false,
		threshold: 45,
		completeDuration: 600,
		completeText: '完成',
	}
	const updates = [],
		refreshes = []
	const state = createPullRefreshState(
		() => options,
		(value) => updates.push(value),
		() => refreshes.push(true),
	)
	state.pull(20)
	assert.equal(state.status.value, 'pulling')
	state.pull(45)
	assert.equal(state.status.value, 'loosing')
	state.start()
	state.start()
	assert.deepEqual(updates, [true])
	assert.equal(refreshes.length, 1)
	state.sync(true)
	state.sync(false)
	assert.equal(state.status.value, 'complete')
	assert.deepEqual(updates, [true])
	t.mock.timers.tick(300)
	state.start()
	state.finish()
	state.finish()
	assert.deepEqual(updates, [true, true, false])
	t.mock.timers.tick(300)
	assert.equal(state.status.value, 'complete')
	t.mock.timers.tick(300)
	assert.equal(state.active.value, false)
	state.start()
	state.hide()
	state.finish()
	assert.equal(state.active.value, false)
	state.show()
	options.disabled = true
	state.start()
	state.pull(80)
	assert.equal(state.status.value, 'idle')
	options.disabled = false
	state.start()
	state.finish()
	state.dispose()
	t.mock.timers.tick(600)
	state.start()
	state.finish()
	assert.equal(state.active.value, false)
})
test('刷新初始 loading、无完成提示与数字参数', () => {
	const options = {
		loading: true,
		disabled: false,
		threshold: '45',
		completeDuration: 0,
		completeText: '完成',
	}
	const updates = [],
		state = createPullRefreshState(
			() => options,
			(value) => updates.push(value),
			() => assert.fail('外部 loading 不伪造 refresh'),
		)
	assert.equal(state.active.value, true)
	state.sync(false)
	assert.equal(state.active.value, false)
	assert.deepEqual(updates, [])
	assert.equal(refreshNumber('12px', 45), 45)
	assert.equal(refreshNumber(Infinity, 45), 45)
	assert.equal(refreshNumber(0, 45, 1), 1)
	state.dispose()
})
