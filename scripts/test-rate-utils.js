/**
 * k-rate 工具函数回归测试
 * 算法与 uni_modules/kit-ui/components/k-rate/rate-utils.uts 保持同步
 *
 * 运行：npm run test:rate
 */

function clampRateValue(value, min, max) {
	if (value < min) return min
	if (value > max) return max
	return value
}

function resolveRateCount(count) {
	if (count < 1) return 1
	return Math.floor(count)
}

function snapRateValue(value, count, allowHalf) {
	const max = resolveRateCount(count)
	const clamped = clampRateValue(value, 0, max)
	if (allowHalf) return Math.round(clamped * 2) / 2
	return Math.round(clamped)
}

function resolveStarState(value, index, allowHalf) {
	if (value >= index) return 'full'
	if (allowHalf && value >= index - 0.5) return 'half'
	return 'void'
}

function resolveClickValue(index, allowHalf, isLeftHalf) {
	if (allowHalf && isLeftHalf) return index - 0.5
	return index
}

function resolveToggleClearValue(current, nextValue) {
	if (current == nextValue && nextValue > 0) return 0
	return nextValue
}

function isLeftHalfHit(localX, starWidth) {
	if (starWidth <= 0) return false
	return localX < starWidth / 2
}

function formatRateScore(value) {
	if (Math.floor(value) == value) return `${value}`
	return value.toFixed(1)
}

let passed = 0
let failed = 0

function assert(name, actual, expected) {
	const ok = JSON.stringify(actual) === JSON.stringify(expected)
	if (ok) {
		passed++
		console.log(`✓ ${name}`)
	} else {
		failed++
		console.error(`✗ ${name}`)
		console.error(`  expected: ${JSON.stringify(expected)}`)
		console.error(`  actual:   ${JSON.stringify(actual)}`)
	}
}

assert('clamp 下限', clampRateValue(-1, 0, 5), 0)
assert('clamp 上限', clampRateValue(9, 0, 5), 5)
assert('count 至少 1', resolveRateCount(0), 1)
assert('整星对齐', snapRateValue(2.6, 5, false), 3)
assert('半星对齐', snapRateValue(2.4, 5, true), 2.5)
assert('半星上限', snapRateValue(5.2, 5, true), 5)
assert('星态 full', resolveStarState(3, 3, false), 'full')
assert('星态 void', resolveStarState(2, 3, false), 'void')
assert('星态 half', resolveStarState(2.5, 3, true), 'half')
assert('点击整星', resolveClickValue(4, false, true), 4)
assert('点击左半', resolveClickValue(4, true, true), 3.5)
assert('点击右半', resolveClickValue(4, true, false), 4)
assert('再次点击清零', resolveToggleClearValue(3, 3), 0)
assert('不同值不清零', resolveToggleClearValue(2, 3), 3)
assert('左半命中', isLeftHalfHit(5, 22), true)
assert('右半命中', isLeftHalfHit(12, 22), false)
assert('分值整数文案', formatRateScore(3), '3')
assert('分值半星文案', formatRateScore(2.5), '2.5')

console.log('')
console.log(`rate-utils: ${passed} passed, ${failed} failed`)
if (failed > 0) {
	process.exit(1)
}
