import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import test from 'node:test'
import { componentDocErrors } from '../scripts/lib/component-docs.mts'

test('README 守卫拒绝删项/合并项、旧例子属性和语法破损', (t) => {
	const root = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-docs-'))
	t.after(() => fs.rmSync(root, { recursive: true, force: true }))
	fs.mkdirSync(path.join(root, 'k-test'))
	fs.writeFileSync(
		path.join(root, 'k-test/k-test.uvue'),
		`<script setup lang="ts">defineProps<{ text?: string; disabled?: boolean }>(); defineEmits<{ change: [value: string] }>()</script><template><slot /></template>`,
	)
	const manual = `# 示例\n\n## 基础用法\n\n\`\`\`vue\n<template><k-test text="内容" /></template>\n\`\`\`\n\n## API\n\n### Props\n\n| 属性 | 类型 | 默认值 | 说明 |\n| --- | --- | --- | --- |\n| text | string | '' | 文案 |\n| disabled | boolean | false | 禁用 |\n\n### Events\n\n| 事件 | 参数 | 说明 |\n| --- | --- | --- |\n| change | value: string | 变更 |\n\n### Slots\n\n| 名称 | 说明 |\n| --- | --- |\n| default | 内容 |\n`
	const file = path.join(root, 'k-test/README.md')
	fs.writeFileSync(file, manual)
	assert.deepEqual(componentDocErrors(root), [])
	fs.writeFileSync(
		file,
		manual
			.replace('| disabled | boolean | false | 禁用 |', '')
			.replace('| text |', '| text / disabled |')
			.replace('text="内容"', 'removed="旧属性"'),
	)
	const errors = componentDocErrors(root).join('\n')
	assert.match(errors, /缺少 Props.disabled/)
	assert.match(errors, /失效或合并 Props.text \/ disabled/)
	assert.match(errors, /使用失效 k-test.removed/)
	fs.writeFileSync(file, manual.replace('<k-test text="内容" />', '<k-test>'))
	assert.match(componentDocErrors(root).join('\n'), /模板|示例/)
})
