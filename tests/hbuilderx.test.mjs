import assert from 'node:assert/strict'
import test from 'node:test'
import { buildErrors, runningPlatforms } from '../scripts/lib/hbuilderx.mts'

test('构建前识别 GUI 运行会话，状态不明时拒绝清除输出', () => {
	assert.deepEqual(
		runningPlatforms(
			'19:00:00.000 {"success":true,"running":[{"platform":"app-android"}]}',
		),
		['app-android'],
	)
	assert.deepEqual(runningPlatforms('{"success":true,"running":[]}'), [])
	assert.throws(() => runningPlatforms('状态查询失败'))
	assert.throws(() => runningPlatforms('{"success":false,"running":[]}'))
})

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
		buildErrors(
			'web',
			0,
			'蒸汽模式 默认 script lang：ts 编译成功。导出Web成功',
			['index.html', 'assets/app.js'],
		),
		[],
	)
})

test('纯 TS Web 最终导出不依赖 UTS 中间成功日志，仍拒绝缺失 JS/入口和错误日志', () => {
	const log =
		'编译器版本：5.42（uni-app x）蒸汽模式 当前 uvue/vue 文件默认 script lang：ts 导出Web成功'
	const files = ['index.html', 'assets/app.js', 'assets/app.css']
	assert.deepEqual(buildErrors('web', 0, log, files), [])
	assert.ok(buildErrors('web', 0, log, ['index.html']).length)
	assert.ok(buildErrors('web', 0, log, ['assets/app.js']).length)
	assert.ok(buildErrors('web', 0, log + ' Build failed', files).length)
	assert.ok(buildErrors('web', 1, log, files).length)
})

test('Web 导出成功也不能将旧 VDOM 或非 TS 编译冒充蒸汽结果', () => {
	const files = ['index.html', 'assets/app.js']
	assert.ok(
		buildErrors('web', 0, 'VDOM模式 默认 script lang：ts 导出Web成功', files)
			.length,
	)
	assert.ok(
		buildErrors('web', 0, '蒸汽模式 默认 script lang：uts 导出Web成功', files)
			.length,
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
