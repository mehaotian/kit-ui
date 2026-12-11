import test from 'node:test'
import assert from 'node:assert/strict'
import { buttonAppearance } from '../uni_modules/kit-ui/components/k-button/model.ts'
import { themeTokens } from '../uni_modules/kit-ui/theme/tokens.ts'

test('按钮亮暗、朴素、渐变与主题覆盖使用同一令牌色对', () => {
	for (const tokens of Object.values(themeTokens)) {
		const filled = buttonAppearance(tokens, 'success', false, false, false)
		assert.equal(filled.color, tokens.colorOnSuccess)
		assert.equal(filled.backgroundColor, tokens.colorSuccess)
		assert.equal(filled.backgroundImage, 'none')
		const plain = buttonAppearance(tokens, 'success', true, true, true)
		assert.equal(plain.color, tokens.colorSuccess)
		assert.equal(plain.backgroundColor, 'transparent')
		assert.equal(plain.backgroundImage, 'none')
		assert.equal(plain.boxShadow, 'none')
		assert.deepEqual(
			buttonAppearance(tokens, 'danger', false, false, false),
			buttonAppearance(tokens, 'error', false, false, false),
		)
		assert.equal(
			buttonAppearance(tokens, 'primary', false, true, false).backgroundImage,
			tokens.gradientPrimary,
		)
	}
	const themed = {
		...themeTokens.dark,
		colorPrimary: '#f9a8d4',
		colorOnPrimary: '#111827',
	}
	const result = buttonAppearance(themed, 'primary', false, false, false)
	assert.equal(result.backgroundColor, themed.colorPrimary)
	assert.equal(result.color, themed.colorOnPrimary)
})
