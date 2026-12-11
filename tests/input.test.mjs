import test from 'node:test'
import assert from 'node:assert/strict'
import {
	createInputEvents,
	inputMaxlength,
	readonlyValue,
} from '../uni_modules/kit-ui/components/k-input/model.ts'
import { createCellBorders } from '../uni_modules/kit-ui/components/k-cell/model.ts'

function inputHarness(initial = '') {
	const notifications = [],
		validations = [],
		writes = []
	const events = createInputEvents(
		initial,
		(event, value) => notifications.push([event, value]),
		(value) => writes.push(value),
		(trigger) => validations.push(trigger),
	)
	return { events, notifications, validations, writes }
}
test('Input 一次输入一组更新，失焦提交一次；父模型回声不重复提交', () => {
	const h = inputHarness()
	h.events.focus()
	h.events.input('a')
	h.events.sync('a')
	h.events.input('a')
	h.events.input('ab')
	h.events.blur()
	assert.deepEqual(h.notifications, [
		['focus', ''],
		['update:modelValue', 'a'],
		['input', 'a'],
		['update:modelValue', 'ab'],
		['input', 'ab'],
		['change', 'ab'],
		['blur', 'ab'],
	])
	assert.deepEqual(h.validations, ['change', 'change', 'blur'])
	h.events.focus()
	h.events.blur()
	assert.equal(
		h.notifications.filter(([event]) => event === 'change').length,
		1,
	)
})
test('Input 清除去重，非焦点清除立即提交，外部替换不派发输入', () => {
	const h = inputHarness('hello')
	h.events.clear()
	h.events.clear()
	assert.deepEqual(h.notifications, [
		['update:modelValue', ''],
		['input', ''],
		['clear', ''],
		['change', ''],
	])
	h.events.sync('server')
	h.events.focus()
	h.events.input('edit')
	h.events.sync('replacement')
	h.events.blur()
	assert.equal(
		h.notifications.filter(([event]) => event === 'change').length,
		1,
	)
	assert.equal(h.writes.at(-1), 'replacement')
})
test('Input 聚焦清除只在失焦提交，maxlength 0 与只读密码不丢失语义', () => {
	const h = inputHarness('a')
	h.events.focus()
	h.events.clear()
	h.events.blur()
	assert.equal(h.notifications.filter(([event]) => event === 'clear').length, 1)
	assert.equal(
		h.notifications.filter(([event]) => event === 'change').length,
		1,
	)
	assert.equal(inputMaxlength(0), 0)
	assert.equal(inputMaxlength(2.5), -1)
	assert.equal(inputMaxlength(NaN), -1)
	assert.equal(readonlyValue('a🙂', true, 'hint'), '••')
	assert.equal(readonlyValue('', false, 'hint'), 'hint')
})
test('CellGroup 注册去重、删尾恢复前项边框，卸载后不保留回调', () => {
	const registry = createCellBorders()
	const first = {
		last: false,
		initBorder() {
			this.last = true
		},
		initBorderNull() {
			this.last = false
		},
	}
	const second = {
		last: false,
		initBorder() {
			this.last = true
		},
		initBorderNull() {
			this.last = false
		},
	}
	registry.register(first)
	registry.register(first)
	assert.equal(first.last, true)
	registry.register(second)
	assert.equal(first.last, false)
	assert.equal(second.last, true)
	registry.unregister(second)
	assert.equal(first.last, true)
	registry.unregister(first)
	first.last = false
	registry.register(second)
	assert.equal(first.last, false)
	registry.unregister(second)
	registry.unregister(second)
})

// Mounting a large static group should not reapply every existing border.
test('CellGroup 追加仅更新前末项，移除中间项不重刷其他行', () => {
	const registry = createCellBorders()
	let calls = 0
	const rows = Array.from({ length: 100 }, () => ({
		initBorder() {
			calls++
		},
		initBorderNull() {
			calls++
		},
	}))
	rows.forEach(registry.register)
	assert.equal(calls, 199)
	registry.unregister(rows[50])
	assert.equal(calls, 199)
	registry.unregister(rows[99])
	assert.equal(calls, 200)
})
