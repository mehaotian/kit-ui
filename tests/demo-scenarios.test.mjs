import test from 'node:test'
import assert from 'node:assert/strict'
import { demoScenarios } from '../scripts/lib/demo-scenarios.mts'
test('示例场景检查不把内容数量当通过，删除原场景可识别', () => {
	const source =
		'<template><view class="section-title"><k-text>页面导航</k-text><text>说明</text></view><view class="section-title"><text>错误重试</text></view></template>'
	assert.deepEqual(demoScenarios(source), ['页面导航', '错误重试'])
	assert.deepEqual(demoScenarios(source.replace('错误重试', '其他说明')), [
		'页面导航',
		'其他说明',
	])
})
