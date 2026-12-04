import assert from 'node:assert/strict'
import test from 'node:test'
import { buildErrors } from '../scripts/lib/hbuilderx.mts'

test('CLI 返回 0 的参数错误不能冒充构建成功', () => {
	assert.ok(
		buildErrors(
			'web',
			0,
			'Web 端不支持仅编译（--compile）；请移除 --compile 参数后重试。',
			[],
		).length,
	)
	assert.ok(buildErrors('web', 0, '编译成功。', ['index.html']).length)
	assert.deepEqual(
		buildErrors('web', 0, '编译成功。导出Web成功', ['index.html']),
		[],
	)
})

test('App 构建同时要求蒸汽、TS 和字节码，不接受仅有 JS 或失败日志', () => {
	const log = '蒸汽模式 当前 uvue/vue 文件默认 script lang：ts 编译成功。'
	assert.deepEqual(
		buildErrors('app-android', 0, log, [
			'app-service.js',
			'bytes/page.cpp.bytes',
		]),
		[],
	)
	assert.ok(buildErrors('app-android', 0, log, ['app-service.js']).length)
	assert.ok(
		buildErrors('app-ios', 0, '编译成功', ['app-service.js', 'page.bytes'])
			.length,
	)
	assert.ok(
		buildErrors('app-ios', 0, log + ' ERROR: failure', [
			'app-service.js',
			'page.bytes',
		]).length,
	)
	assert.ok(
		buildErrors('app-ios', 1, log, ['app-service.js', 'page.bytes']).length,
	)
})

test('小程序必须有入口产物，且不能将其声明为 App 蒸汽构建', () => {
	assert.deepEqual(
		buildErrors('mp-weixin', 0, '编译成功。', ['app.json', 'app.js']),
		[],
	)
	assert.ok(buildErrors('mp-alipay', 0, '编译成功。', []).length)
})

test('鸿蒙必须完成原生工程和 HAP，不能以中途生成工程视为完整成功', () => {
	const log =
		'蒸汽模式 默认 script lang：ts 已从 uni-app x 项目编译生成鸿蒙项目。运行包制作成功'
	const prefix =
		'entry/src/main/resources/resfile/uni-app-x/apps/__UNI__KITUIVAPOR/www/'
	const files = [
		prefix + 'app-service.js',
		prefix + 'bytes/page.bytes',
		'entry/build/default/outputs/default/entry-default-unsigned.hap',
	]
	assert.deepEqual(buildErrors('app-harmony', 0, log, files), [])
	assert.ok(
		buildErrors('app-harmony', 0, log.replace('运行包制作成功', ''), files)
			.length,
	)
	assert.ok(buildErrors('app-harmony', 0, log, files.slice(0, 2)).length)
})
