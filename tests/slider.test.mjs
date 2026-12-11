import test from 'node:test'
import assert from 'node:assert/strict'
import {
	resolveSliderBounds,
	snapToStep,
	normalizeRangeModel,
	pickRangeThumbByRatio,
	resolveRangeDragUpdate,
	valueToRatio,
	ratioToValue,
	clientXToRatio,
} from '../uni_modules/kit-ui/components/k-slider/slider-utils.ts'

test('范围倒序、越界及步进按真实源码规范化', () => {
	assert.deepEqual(resolveSliderBounds(100, 100), { min: 100, max: 101 })
	assert.deepEqual(normalizeRangeModel(80, 20, 0, 100, 1), [20, 80])
	assert.deepEqual(normalizeRangeModel(-8, 120, 0, 100, 5), [0, 100])
	assert.deepEqual(normalizeRangeModel(23, 77, 0, 100, 5), [25, 75])
	assert.equal(snapToStep(53, 0, 100, 5), 55)
	assert.equal(snapToStep(999, 0, 100, 5), 100)
	assert.equal(snapToStep(-2, 0, 100, 0), 0)
})

test('重叠双滑块的命中、展开与越界推动', () => {
	assert.equal(pickRangeThumbByRatio(0.6, 0.5, 0.5), 'end')
	assert.equal(pickRangeThumbByRatio(0.4, 0.5, 0.5), 'start')
	for (const [target, value, expected] of [
		['start', 55, [55, 60]],
		['start', 65, [65, 65]],
		['end', 65, [60, 65]],
		['end', 55, [55, 60]],
	]) {
		assert.deepEqual(
			resolveRangeDragUpdate(target, value, 60, 60, true, 60, 60),
			expected,
		)
	}
	assert.deepEqual(
		resolveRangeDragUpdate('start', 90, 20, 80, false, 20, 80),
		[90, 90],
	)
	assert.deepEqual(
		resolveRangeDragUpdate('end', 10, 20, 80, false, 20, 80),
		[10, 10],
	)
	assert.equal(resolveRangeDragUpdate('start', 60, 60, 60, true, 60, 60), null)
})

test('比例转换在多组步进中满足范围与往返不变量', () => {
	for (const [min, max, step] of [
		[0, 100, 5],
		[-10, 10, 1],
		[0, 1, 0.25],
	]) {
		for (let i = -5; i <= 105; i++) {
			const value = ratioToValue(i / 100, min, max, step)
			assert.ok(value >= min && value <= max)
			assert.equal(
				ratioToValue(valueToRatio(value, min, max), min, max, step),
				value,
			)
		}
	}
	assert.equal(clientXToRatio(50, { left: 50, width: 100 }, 20), 0)
	assert.equal(clientXToRatio(150, { left: 50, width: 100 }, 20), 1)
})

test('非法数字和小数步进不会产生 NaN/漂移，范围缺省与拖动取消/过期测量', async () => {
	const { toSliderNumber, parseRangeModelValue } = await import(
		'../uni_modules/kit-ui/components/k-slider/slider-utils.ts'
	)
	const { createRangeGesture } = await import(
		'../uni_modules/kit-ui/components/k-slider/gesture.ts'
	)
	assert.equal(toSliderNumber('12abc'), 0)
	assert.deepEqual(resolveSliderBounds(NaN, Infinity), { min: 0, max: 1 })
	assert.deepEqual(parseRangeModelValue([undefined, NaN], 20, 80), [20, 80])
	assert.equal(snapToStep(0.30000000000000004, 0, 1, 0.1), 0.3)
	assert.equal(snapToStep(NaN, 0, 100, 5), 0)
	const changes = [],
		commits = []
	const drag = createRangeGesture(
		() => [20, 80],
		(next) => changes.push(next),
		(next) => commits.push(next),
	)
	const old = drag.begin('start')
	drag.update(40, old)
	drag.cancel()
	assert.equal(drag.current(old), false)
	assert.equal(drag.update(60, old), null)
	drag.end()
	assert.deepEqual(commits, [])
	const next = drag.begin('end')
	drag.update(90, next)
	drag.update(90, next)
	drag.end()
	drag.end()
	assert.deepEqual(commits, [[20, 90]])
	assert.deepEqual(changes, [
		[40, 80],
		[20, 90],
	])
})
