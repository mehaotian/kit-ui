import assert from 'node:assert/strict'
import test from 'node:test'
import { createPresence } from '../uni_modules/kit-ui/components/k-overlay/presence.ts'
import {
	createLayerStack,
	buildOverlayBackground,
} from '../uni_modules/kit-ui/components/k-overlay/overlay-stack.ts'
import { createCloseGuard } from '../uni_modules/kit-ui/components/k-popup/close-guard.ts'
import { createToastTimer } from '../uni_modules/kit-ui/components/k-toast/timer.ts'
import {
	toastState,
	showToast,
	hideToast,
	acquireToastHost,
	releaseToastHost,
} from '../uni_modules/kit-ui/components/k-toast/toast-api.ts'
import { popupTransform } from '../uni_modules/kit-ui/components/k-popup/model.ts'
const deferred = () => {
	let resolve
	const promise = new Promise((r) => {
		resolve = r
	})
	return { promise, resolve }
}
const turn = () => new Promise((resolve) => setImmediate(resolve))

test('弹层快速开关只完成当前动画；重复状态不重派，卸载后清理 timer 与下一帧', (t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] })
	const events = [],
		renders = []
	const presence = createPresence(
		() => 100,
		(event) => events.push(event),
		(callback) => renders.push(callback),
	)
	presence.set(true)
	assert.equal(presence.displayed.value, true)
	assert.equal(presence.active.value, false)
	presence.set(false)
	renders.shift()()
	t.mock.timers.tick(16)
	assert.equal(presence.active.value, false)
	presence.set(true)
	presence.set(true)
	renders.shift()()
	t.mock.timers.tick(16)
	assert.equal(presence.active.value, true)
	t.mock.timers.tick(100)
	assert.deepEqual(events, ['open', 'close', 'open', 'opened'])
	presence.set(false)
	presence.dispose()
	t.mock.timers.tick(1000)
	assert.deepEqual(events, ['open', 'close', 'open', 'opened', 'close'])
	assert.equal(presence.displayed.value, false)
})
test('duration=0 同步完成不留帧；隐藏时 settle 只完成一次，无后续重复回调', (t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] })
	const events = [],
		renders = []
	let ms = 0
	const presence = createPresence(
		() => ms,
		(event) => events.push(event),
		(cb) => renders.push(cb),
	)
	presence.set(true)
	assert.deepEqual(events, ['open', 'opened'])
	assert.equal(renders.length, 0)
	ms = 100
	presence.set(false)
	presence.settle()
	presence.settle()
	t.mock.timers.tick(1000)
	assert.deepEqual(events, ['open', 'opened', 'close', 'closed'])
	presence.dispose()
})
test('层级依据仍在显示的层分配，关闭释放；显式值与遮罩相邻，空栈不无限增长', () => {
	const stack = createLayerStack(),
		a = Symbol(),
		b = Symbol(),
		c = Symbol()
	const first = stack.acquire(a, 4000),
		second = stack.acquire(b, 2000)
	assert.ok(second > first + 1)
	assert.equal(stack.top(b), true)
	stack.release(b)
	assert.equal(stack.top(a), true)
	assert.equal(stack.acquire(c, 1234, true), 1234)
	assert.equal(stack.top(a), true)
	stack.release(a)
	stack.release(c)
	assert.equal(stack.size(), 0)
	assert.equal(stack.acquire(a, 4000), first)
	assert.equal(buildOverlayBackground(NaN), 'rgba(0, 0, 0, 0.5)')
	assert.equal(buildOverlayBackground(2), 'rgba(0, 0, 0, 1)')
	assert.equal(
		popupTransform('center', true, true),
		'translate(-50%, -50%) scale(1)',
	)
})
test('beforeClose Promise 只调用一次，待定时阻止重入，false/reject/throw 都不关闭', async () => {
	const remote = deferred()
	let calls = 0
	const closed = []
	const guard = createCloseGuard(
		() => () => {
			calls++
			return remote.promise
		},
		(action) => closed.push(action),
	)
	const first = guard.request('confirm')
	assert.equal(guard.pending.value, true)
	assert.equal(await guard.request('cancel'), false)
	assert.equal(calls, 1)
	remote.resolve(true)
	assert.equal(await first, true)
	assert.deepEqual(closed, ['confirm'])
	assert.equal(guard.pending.value, false)
	for (const handler of [
		() => false,
		() => Promise.reject(Error('failed')),
		() => {
			throw Error('failed')
		},
	]) {
		const refused = createCloseGuard(
			() => handler,
			() => assert.fail('禁止关闭'),
		)
		assert.equal(await refused.request('overlay'), false)
		assert.equal(refused.pending.value, false)
		refused.dispose()
	}
	guard.dispose()
})
test('beforeClose 取消/卸载及时结束等待，旧请求回调不能关闭重新打开的一轮', async () => {
	const remote = deferred()
	let closed = 0
	const guard = createCloseGuard(
		() => () => remote.promise,
		() => closed++,
	)
	const old = guard.request('confirm')
	guard.cancel()
	assert.equal(await old, false)
	remote.resolve(true)
	await turn()
	assert.equal(closed, 0)
	const never = new Promise(() => {})
	const disposed = createCloseGuard(
		() => () => never,
		() => closed++,
	)
	const wait = disposed.request('close')
	disposed.dispose()
	assert.equal(await wait, false)
	assert.equal(await disposed.request('close'), false)
})
test('Toast 替换/重复内容刷新计时，旧 timer 不关闭新消息；隐藏/卸载释放', (t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] })
	let closed = 0
	const timer = createToastTimer(() => closed++)
	timer.start(100)
	t.mock.timers.tick(50)
	timer.start(200)
	t.mock.timers.tick(50)
	assert.equal(closed, 0)
	t.mock.timers.tick(150)
	assert.equal(closed, 1)
	timer.start(100)
	timer.clear()
	t.mock.timers.tick(100)
	assert.equal(closed, 1)
	timer.start(0)
	t.mock.timers.tick(10000)
	assert.equal(closed, 1)
	timer.start(100)
	timer.dispose()
	t.mock.timers.tick(100)
	assert.equal(closed, 1)
})
test('命令 Toast 原子替换，相同内容也有新会话；过期关闭和重复宿主不生效', () => {
	const a = Symbol(),
		b = Symbol()
	assert.equal(acquireToastHost(a), true)
	assert.equal(acquireToastHost(b), false)
	showToast('A')
	const old = toastState.value.session
	showToast('A')
	assert.ok(toastState.value.session > old)
	hideToast(old)
	assert.equal(toastState.value.show, true)
	releaseToastHost(b)
	assert.equal(toastState.value.show, true)
	releaseToastHost(a)
	assert.equal(toastState.value.show, false)
	assert.equal(acquireToastHost(b), true)
	releaseToastHost(b)
})

test('生命周期回调重入关闭不会被旧打开流程覆盖', () => {
	const events = []
	const presence = createPresence(
		() => 0,
		(event) => {
			events.push(event)
			if (event === 'open') presence.set(false)
		},
	)
	presence.set(true)
	assert.equal(presence.displayed.value, false)
	assert.deepEqual(events, ['open', 'close', 'closed'])
	presence.dispose()
})
