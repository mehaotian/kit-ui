import test from 'node:test'
import assert from 'node:assert/strict'
import {
	normalizeRateValue,
	resolveRateCount,
	snapRateValue,
	resolveStarState,
	resolveToggleClearValue,
	formatRateScore,
} from '../uni_modules/kit-ui/components/k-rate/rate-utils.ts'

test('评分模型转换、星数和整半星边界', () => {
	assert.equal(resolveRateCount(0), 1)
	assert.equal(normalizeRateValue('2.4', 5, true), 2.5)
	assert.equal(normalizeRateValue('invalid', 5, true), 0)
	assert.equal(snapRateValue(-1, 5, false), 0)
	assert.equal(snapRateValue(8, 5, true), 5)
	for (let i = -20; i <= 120; i++) {
		const value = snapRateValue(i / 10, 5, true)
		assert.ok(value >= 0 && value <= 5)
		assert.equal(value * 2, Math.round(value * 2))
	}
})

test('星态、再次点击清零和分值展示', () => {
	assert.equal(resolveStarState(3, 3, false), 'full')
	assert.equal(resolveStarState(2.5, 3, true), 'half')
	assert.equal(resolveStarState(2.5, 3, false), 'void')
	assert.equal(resolveToggleClearValue(3, 3), 0)
	assert.equal(resolveToggleClearValue(2, 3), 3)
	assert.equal(formatRateScore(3), '3')
	assert.equal(formatRateScore(2.5), '2.5')
})

test('评分非有限值和恶意星数有界，严格转换不吞掉非法后缀', () => {
	assert.equal(resolveRateCount(Infinity), 5)
	assert.equal(resolveRateCount(1000000), 100)
	assert.equal(normalizeRateValue(NaN, 5, true), 0)
	assert.equal(normalizeRateValue('2abc', 5, true), 0)
})
