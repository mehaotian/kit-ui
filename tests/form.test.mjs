import assert from 'node:assert/strict'
import test from 'node:test'
import { reactive, effectScope, computed, nextTick } from 'vue'
import {
	readModelProperty,
	getFieldRules,
	isEmptyValue,
	filterRulesByTrigger,
} from '../uni_modules/kit-ui/components/k-form/form-utils.ts'
import {
	validateSync,
	validateAsync,
} from '../uni_modules/kit-ui/components/k-form/validate-engine.ts'
import {
	ruleWithTrigger,
	ruleCustom,
	ruleAsync,
} from '../uni_modules/kit-ui/components/k-form/validators.ts'
import { createFieldValidation } from '../uni_modules/kit-ui/components/k-form/field.ts'
import { createFormController } from '../uni_modules/kit-ui/components/k-form/controller.ts'
import { toggleChoice } from '../uni_modules/kit-ui/components/k-checkbox-group/model.ts'

const deferred = () => {
	let resolve
	const promise = new Promise((r) => {
		resolve = r
	})
	return { promise, resolve }
}
const turn = () => new Promise((resolve) => setImmediate(resolve))

test('Form 直接读取 reactive / 嵌套数组路径，保留 0/false、精确点号键和函数', () => {
	const fn = () => true,
		model = reactive({
			count: 0,
			enabled: false,
			rows: [{ name: '第一项' }],
			fn,
			'a.b': 0,
		})
	assert.equal(readModelProperty(model, 'count'), 0)
	assert.equal(readModelProperty(model, 'enabled'), false)
	assert.equal(readModelProperty(model, 'rows[0].name'), '第一项')
	assert.equal(readModelProperty(model, 'a.b'), 0)
	assert.equal(readModelProperty(model, 'fn'), fn)
	assert.equal(readModelProperty(model, 'constructor.name'), undefined)
	const scope = effectScope()
	const name = scope.run(() =>
		computed(() => readModelProperty(model, 'rows[0].name')),
	)
	model.rows[0].name = '新值'
	assert.equal(name.value, '新值')
	scope.stop()
})
test('必填不把 0/false 当空值；类型/范围严格，不接受数字前缀或 Infinity', () => {
	for (const value of [0, false, '0']) {
		assert.equal(isEmptyValue(value), false)
		assert.equal(validateSync(value, [{ required: true }]).valid, true)
	}
	for (const value of ['', null, undefined, []])
		assert.equal(validateSync(value, [{ required: true }]).valid, false)
	for (const value of ['12x', false, [], Infinity, NaN, '  '])
		assert.equal(
			validateSync(value, [{ type: 'number', required: true }]).valid,
			false,
		)
	assert.equal(
		validateSync('12', [{ type: 'integer', min: 0, max: 12 }]).valid,
		true,
	)
	assert.equal(validateSync('x', [{ min: 0 }]).valid, false)
	assert.equal(validateSync(0, [{ enum: [false, '0'] }]).valid, false)
})
test('规则保留函数与正则、合并不修改冻结规则，等价规则按特征补文案', () => {
	const fn = () => true,
		rule = Object.freeze(ruleCustom(fn, '', 'blur'))
	const form = {
		name: [
			{ required: true, message: '必填' },
			{ validator: fn, trigger: 'blur', message: '兜底' },
		],
	}
	const merged = getFieldRules(form, 'name', [rule])
	assert.equal(merged[0].message, '兜底')
	assert.equal(merged[0].validator, fn)
	assert.equal(rule.message, '')
	assert.equal(ruleWithTrigger(rule, ['blur', 'change']).validator, fn)
	assert.equal(
		filterRulesByTrigger(
			[rule, { required: true }, { trigger: ['blur', 'change'] }],
			'change',
		).length,
		1,
	)
	const re = /^a$/g
	re.lastIndex = 1
	assert.equal(validateSync('a', [{ pattern: re }]).valid, true)
	assert.equal(validateSync('a', [{ pattern: re }]).valid, true)
	assert.equal(re.lastIndex, 1)
})
test('真实管道只执行一次同步回调，异常/拒绝按失败处理，sync API 不执行 async', async () => {
	let sync = 0,
		async = 0
	const rules = [
		{
			validator: () => {
				sync++
				return true
			},
			asyncValidator: () => {
				async++
				return Promise.resolve('占用')
			},
		},
	]
	assert.equal(validateSync('a', rules).valid, true)
	assert.equal(async, 0)
	sync = 0
	assert.deepEqual(await validateAsync('a', rules), {
		valid: false,
		message: '占用',
	})
	assert.equal(sync, 1)
	assert.equal(async, 1)
	assert.equal(
		validateSync('a', [
			{
				validator: () => {
					throw Error('bad')
				},
			},
		]).valid,
		false,
	)
	assert.deepEqual(
		await validateAsync('a', [
			ruleAsync(() => Promise.reject(Error()), '网络失败'),
		]),
		{ valid: false, message: '网络失败' },
	)
})
test('新值立即使在途结果过期，取消请求等待及时返回 false，不伪报成功', async () => {
	const remote = deferred()
	let value = '旧值'
	const field = createFieldValidation(() => ({
		value,
		model: null,
		rules: [ruleAsync(() => remote.promise)],
	}))
	const pending = field.validateAsync()
	assert.equal(field.pending.value, true)
	value = '新值'
	field.cancel()
	assert.equal(await pending, false)
	remote.resolve('旧错误')
	await turn()
	assert.equal(field.error.value, '')
	assert.equal(field.pending.value, false)
	field.dispose()
})
test('change 防抖只调最后一次异步，同步 validator 每次只调一次；重置/卸载释放 timer', async (t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] })
	let value = 'a',
		sync = 0,
		async = 0
	const field = createFieldValidation(() => ({
		value,
		model: null,
		rules: [
			{
				trigger: 'change',
				validator: () => {
					sync++
					return true
				},
				asyncValidator: async () => {
					async++
					return true
				},
			},
		],
	}))
	field.validateByTrigger('change')
	value = 'b'
	field.validateByTrigger('change')
	assert.equal(sync, 2)
	assert.equal(async, 0)
	t.mock.timers.tick(300)
	await turn()
	assert.equal(sync, 2)
	assert.equal(async, 1)
	field.validateByTrigger('change')
	field.resetValidation()
	t.mock.timers.tick(300)
	await turn()
	assert.equal(async, 1)
	field.validateByTrigger('change')
	field.dispose()
	t.mock.timers.tick(300)
	await turn()
	assert.equal(async, 1)
	assert.equal(field.validate(), false)
})
function instance(id, prop, field) {
	return {
		id,
		prop,
		validate: field.validate,
		validateByTrigger: field.validateByTrigger,
		validateAsync: field.validateAsync,
		validateByTriggerAsync: field.validateByTriggerAsync,
		isValidating: () => field.pending.value,
		resetValidation: field.resetValidation,
		cancelValidation: field.cancel,
		getErrorMessage: () => field.error.value,
	}
}
test('Form 重复 prop 全部校验；动态卸载/重置阻止在途 submit，提交保留 model 引用', async () => {
	const model = { value: 0 },
		events = [],
		submitted = []
	const form = createFormController(
		() => model,
		(...args) => events.push(args),
		(value) => submitted.push(value),
	)
	const first = createFieldValidation(() => ({
		value: '',
		model,
		rules: [{ required: true }],
	}))
	const second = createFieldValidation(() => ({ value: 'a', model, rules: [] }))
	form.register(instance('a', 'duplicate', first))
	form.register(instance('b', 'duplicate', second))
	assert.equal(form.validateField('duplicate'), false)
	assert.deepEqual(form.getFieldsError(), { duplicate: '此字段为必填项' })
	form.unregister('a')
	assert.equal(await form.submit(), true)
	assert.equal(submitted[0], model)
	const remote = deferred(),
		slow = createFieldValidation(() => ({
			value: 'a',
			model,
			rules: [ruleAsync(() => remote.promise)],
		}))
	form.register(instance('c', 'slow', slow))
	const pending = form.submit()
	form.resetValidation()
	assert.equal(await pending, false)
	assert.equal(submitted.length, 1)
	remote.resolve(true)
	await turn()
	assert.equal(submitted.length, 1)
	form.dispose()
	first.dispose()
	second.dispose()
	slow.dispose()
})
test('同一表单并发提交只接受最新一次；异步字段删除后不会触发提交', async () => {
	const remote = deferred(),
		field = createFieldValidation(() => ({
			value: 'a',
			model: null,
			rules: [ruleAsync(() => remote.promise)],
		}))
	let submitted = 0
	const form = createFormController(
		() => ({}),
		() => {},
		() => submitted++,
	)
	form.register(instance('a', 'a', field))
	const old = form.submit(),
		latest = form.submit()
	remote.resolve(true)
	assert.equal(await old, false)
	assert.equal(await latest, true)
	assert.equal(submitted, 1)
	form.dispose()
	field.dispose()
})
test('Checkbox 按实际边界阻止修改，max=0、数字/字符串区分、去重与不可变输入', () => {
	const values = Object.freeze([0, '0', 0])
	assert.deepEqual(toggleChoice(values, 0), ['0'])
	assert.equal(toggleChoice([], 1, 0, 0), null)
	assert.equal(toggleChoice(['a'], 'a', 1), null)
	assert.equal(toggleChoice(['a'], 'b', 0, 1), null)
	assert.deepEqual(toggleChoice(['a'], 'b'), ['a', 'b'])
	assert.deepEqual(values, [0, '0', 0])
})
