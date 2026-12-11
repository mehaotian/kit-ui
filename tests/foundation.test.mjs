import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {
	dependencyFiles,
	consumerSourceFiles,
} from '../scripts/lib/consumer.mts'
import { artifactStats, evidenceErrors } from '../scripts/lib/evidence.mts'

test('真实最小消费闭包不依赖旧 UTS、主题全量入口或 demo', () => {
	const files = consumerSourceFiles()
	assert.ok(files.some((f) => f.endsWith('k-icon.ttf')))
	assert.ok(files.some((f) => f.endsWith('tokens.generated.scss')))
	assert.ok(
		files.every(
			(f) =>
				!f.endsWith('.uts') &&
				!f.endsWith('theme/index.scss') &&
				!f.includes('pages-demo'),
		),
	)
})
test('消费依赖跟踪资源/重复引用，缺文件、旧 UTS 和越界均拒绝', () => {
	const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-consumer-'))
	try {
		fs.writeFileSync(
			path.join(directory, 'index.ts'),
			"import './part.ts'; export * from './part.ts'",
		)
		fs.writeFileSync(
			path.join(directory, 'part.ts'),
			"const face = `url('./font.ttf')`",
		)
		fs.writeFileSync(path.join(directory, 'font.ttf'), 'fixture')
		assert.deepEqual(dependencyFiles(directory, ['index.ts']), [
			'font.ttf',
			'index.ts',
			'part.ts',
		])
		assert.throws(() => dependencyFiles(directory, ['missing.ts']))
		assert.throws(() => dependencyFiles(directory, ['../outside.ts']), /越界/)
		fs.writeFileSync(path.join(directory, 'legacy.uts'), '')
		assert.throws(() => dependencyFiles(directory, ['legacy.uts']), /旧基建/)
	} finally {
		fs.rmSync(directory, { recursive: true, force: true })
	}
})
test('构建证据拒绝失败、过期源码/样板/编译器与产物变化', () => {
	const compiler = {
		version: 'dev',
		compilerVersion: 'compiler',
		compilerBuild: 'build',
		ready: true,
	}
	const report = {
		result: 'passed',
		source: { hash: 'source' },
		sampleSource: { hash: 'fixture' },
		compiler,
		artifacts: { hash: 'output', files: 1, bytes: 1 },
	}
	assert.deepEqual(
		evidenceErrors(report, 'source', 'fixture', compiler, 'output'),
		[],
	)
	for (const changed of [
		{ result: 'failed' },
		{ source: { hash: 'old' } },
		{ sampleSource: { hash: 'old' } },
		{ compiler: { ...compiler, compilerBuild: 'old' } },
		{ artifacts: { hash: 'old' } },
	])
		assert.ok(
			evidenceErrors(
				{ ...report, ...changed },
				'source',
				'fixture',
				compiler,
				'output',
			).length,
		)
	assert.ok(
		evidenceErrors(
			report,
			'source',
			'fixture',
			{ ...compiler, ready: false },
			'output',
		).length,
	)
})
test('资源统计分 JS/CSS/字体，改变产物后摘要必须变化', () => {
	const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-artifacts-'))
	try {
		fs.writeFileSync(path.join(directory, 'entry.js'), 'abc'.repeat(100))
		fs.writeFileSync(path.join(directory, 'icon.ttf'), 'font')
		const before = artifactStats(directory)
		assert.equal(before.bytes, 304)
		assert.equal(before.groups.ttf.bytes, 4)
		assert.ok(before.groups.js.gzipBytes < before.groups.js.bytes)
		fs.writeFileSync(path.join(directory, 'entry.js'), 'changed')
		assert.notEqual(artifactStats(directory).hash, before.hash)
	} finally {
		fs.rmSync(directory, { recursive: true, force: true })
	}
})
