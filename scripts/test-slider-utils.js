/**
 * k-slider 工具函数回归测试
 * 算法与 uni_modules/kit-ui/components/k-slider/slider-utils.uts 保持同步
 *
 * 运行：npm run test:slider
 */

const SLIDER_RATIO_EPSILON = 0.000001

function clampValue(value, min, max) {
	if (value < min) return min
	if (value > max) return max
	return value
}

function normalizeRangePair(start, end) {
	if (start <= end) return [start, end]
	return [end, start]
}

function resolveSliderBounds(min, max) {
	if (max > min) return { min, max }
	return { min, max: min + 1 }
}

function snapToStep(value, min, max, step) {
	if (step <= 0) return clampValue(value, min, max)
	const offset = value - min
	const steps = Math.round(offset / step)
	return clampValue(min + steps * step, min, max)
}

function normalizeRangeModel(start, end, min, max, step) {
	const bounds = resolveSliderBounds(min, max)
	const safeStart = snapToStep(clampValue(start, bounds.min, bounds.max), bounds.min, bounds.max, step)
	const safeEnd = snapToStep(clampValue(end, bounds.min, bounds.max), bounds.min, bounds.max, step)
	return normalizeRangePair(safeStart, safeEnd)
}

function pickRangeThumbByRatio(ratio, startRatio, endRatio) {
	if (Math.abs(endRatio - startRatio) < SLIDER_RATIO_EPSILON) {
		if (ratio >= startRatio) return 'end'
		return 'start'
	}
	const distStart = Math.abs(ratio - startRatio)
	const distEnd = Math.abs(ratio - endRatio)
	if (distStart <= distEnd) return 'start'
	return 'end'
}

function resolveRangeDragUpdate(target, snapped, start, end, collapsedAtStart, anchorStart, anchorEnd) {
	if (target === 'start') {
		if (snapped === start) return null
		let nextStart = snapped
		let nextEnd = end
		if (collapsedAtStart) {
			if (snapped > anchorStart) {
				nextEnd = snapped
			} else {
				nextEnd = anchorEnd
			}
		} else if (nextStart > nextEnd) {
			nextEnd = nextStart
		}
		return normalizeRangePair(nextStart, nextEnd)
	}
	if (target === 'end') {
		if (snapped === end) return null
		let nextStart = start
		let nextEnd = snapped
		if (collapsedAtStart) {
			nextStart = anchorStart
		} else if (nextEnd < nextStart) {
			nextStart = nextEnd
		}
		return normalizeRangePair(nextStart, nextEnd)
	}
	return null
}

function assertEqual(actual, expected, label) {
	const a = JSON.stringify(actual)
	const e = JSON.stringify(expected)
	if (a !== e) {
		throw new Error(`${label}\n  expected: ${e}\n  actual:   ${a}`)
	}
}

function assertNull(actual, label) {
	if (actual !== null) {
		throw new Error(`${label}\n  expected: null\n  actual:   ${JSON.stringify(actual)}`)
	}
}

function runTests() {
	let passed = 0

	assertEqual(resolveSliderBounds(0, 100), { min: 0, max: 100 }, 'bounds 正常')
	assertEqual(resolveSliderBounds(100, 100), { min: 100, max: 101 }, 'bounds max<=min 修正')
	passed += 2

	assertEqual(snapToStep(52, 0, 100, 5), 50, 'snapToStep 向下对齐')
	assertEqual(snapToStep(53, 0, 100, 5), 55, 'snapToStep 向上对齐')
	assertEqual(snapToStep(999, 0, 100, 5), 100, 'snapToStep 不超过 max')
	passed += 3

	assertEqual(normalizeRangeModel(23, 77, 0, 100, 5), [25, 75], 'normalizeRangeModel 步进对齐')
	assertEqual(normalizeRangeModel(80, 20, 0, 100, 1), [20, 80], 'normalizeRangeModel 端点排序')
	passed += 2

	assertEqual(pickRangeThumbByRatio(0.6, 0.5, 0.5), 'end', '重合态命中 end')
	assertEqual(pickRangeThumbByRatio(0.4, 0.5, 0.5), 'start', '重合态命中 start')
	passed += 2

	assertEqual(
		resolveRangeDragUpdate('start', 55, 60, 60, true, 60, 60),
		[55, 60],
		'重合 start 左拖 → 展开'
	)
	assertEqual(
		resolveRangeDragUpdate('start', 65, 60, 60, true, 60, 60),
		[65, 65],
		'重合 start 右拖 → 推动'
	)
	assertEqual(
		resolveRangeDragUpdate('end', 65, 60, 60, true, 60, 60),
		[60, 65],
		'重合 end 右拖 → 展开'
	)
	assertEqual(
		resolveRangeDragUpdate('end', 55, 60, 60, true, 60, 60),
		[55, 60],
		'重合 end 左拖 → 展开（锚定 start）'
	)
	passed += 4

	assertEqual(
		resolveRangeDragUpdate('start', 90, 20, 80, false, 20, 80),
		[90, 90],
		'非重合 start 越过 end → 推动'
	)
	assertEqual(
		resolveRangeDragUpdate('end', 10, 20, 80, false, 20, 80),
		[10, 10],
		'非重合 end 越过 start → 推动'
	)
	passed += 2

	assertNull(resolveRangeDragUpdate('start', 60, 60, 60, true, 60, 60), '相同值不更新')
	passed += 1

	console.log(`\n✅ k-slider utils: ${passed} 项测试通过\n`)
}

try {
	runTests()
	process.exit(0)
} catch (error) {
	console.error(`\n❌ ${error.message}\n`)
	process.exit(1)
}
