import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {
	migrationFindings,
	countFindings,
	addedFindings,
	brokenLinks,
	compareVersions,
	readJson,
	routeErrors,
} from '../scripts/lib/project.mts'

test('旧债基线只豁免已记录位置和特征，重复新增也必须失败', () => {
	const source = '<script setup lang="uts">\nconst value: UTSJSONObject = {}\n'
	const current = migrationFindings('a.uvue', source)
	const baseline = countFindings(current)
	assert.deepEqual(addedFindings(current, baseline), [])
	assert.equal(
		addedFindings(migrationFindings('b.uvue', source), baseline).length,
		2,
	)
	assert.equal(
		addedFindings(
			migrationFindings('a.uvue', source + 'const value: UTSJSONObject = {}\n'),
			baseline,
		).length,
		1,
	)
	assert.deepEqual(
		addedFindings(
			migrationFindings('a.uvue', '<script setup lang="ts">'),
			baseline,
		),
		[],
	)
})

test('链接检查捕获缺失文件，同时支持锚点与编码路径', () => {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-doc-test-'))
	try {
		fs.writeFileSync(path.join(dir, '规范.md'), '# 规范')
		const markdown =
			'[存在](./%E8%A7%84%E8%8C%83.md#规范) [缺失](missing.md) [外部](https://example.com) [锚点](#test)\n```md\n[示例](example.md)\n```'
		assert.deepEqual(brokenLinks(path.join(dir, 'README.md'), markdown), [
			'missing.md',
		])
		fs.writeFileSync(path.join(dir, 'invalid.json'), '{invalid')
		assert.throws(() => readJson(path.join(dir, 'invalid.json')))
	} finally {
		fs.rmSync(dir, { recursive: true })
	}
})

test('条件编译识别JS/HTML/CSS注释中的旧标识，不误删指令', () => {
	for (const directive of [
		'// #ifdef H5',
		'<!-- #ifdef APP-PLUS -->',
		'/* #ifndef H5 */',
	]) {
		assert.equal(
			migrationFindings('a.uts', directive)[0].rule,
			'legacy-platform',
		)
	}
	assert.deepEqual(migrationFindings('a.uts', '// UTSJSONObject 历史说明'), [])
})

test('路由检查识别缺失文件和分包中的重复路径', () => {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-route-test-'))
	try {
		fs.writeFileSync(path.join(dir, 'index.uvue'), '<template />')
		assert.deepEqual(routeErrors(dir, { pages: [{ path: 'index' }] }), [])
		assert.deepEqual(routeErrors(dir, { pages: [{ path: 'missing' }] }), [
			'路由文件不存在：missing',
		])
		assert.ok(
			routeErrors(dir, {
				pages: [{ path: 'index' }, { path: 'index' }],
			}).includes('pages.json 存在重复路由'),
		)
		fs.mkdirSync(path.join(dir, 'demo'))
		fs.writeFileSync(path.join(dir, 'demo/a.uvue'), '<template />')
		assert.deepEqual(
			routeErrors(dir, {
				pages: [],
				subPackages: [{ root: 'demo', pages: [{ path: 'a' }] }],
			}),
			[],
		)
	} finally {
		fs.rmSync(dir, { recursive: true })
	}
})

test('环境检查按数字比较版本', () => {
	assert.ok(compareVersions('5.07.2026041006', '5.31.0') < 0)
	assert.ok(compareVersions('5.38.2026113003', '5.38.2026113003') === 0)
	assert.ok(compareVersions('22.14.0', '22.9.0') > 0)
})
