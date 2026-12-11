import fs from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { filesUnder } from './project.mts'
import { treeHash } from './vapor-sample.mts'
export function artifactStats(directory: string) {
	const files = fs.existsSync(directory) ? filesUnder(directory) : []
	const groups: Record<
		string,
		{ files: number; bytes: number; gzipBytes: number | null }
	> = {}
	for (const file of files) {
		const ext = path.extname(file).toLowerCase()
		const name = ['.js', '.css', '.ttf', '.woff', '.woff2', '.bytes'].includes(
			ext,
		)
			? ext.slice(1)
			: 'other'
		const group = (groups[name] ??= {
			files: 0,
			bytes: 0,
			gzipBytes: name === 'js' || name === 'css' ? 0 : null,
		})
		const data = fs.readFileSync(file)
		group.files++
		group.bytes += data.length
		if (name === 'js' || name === 'css')
			group.gzipBytes = (group.gzipBytes ?? 0) + gzipSync(data).length
	}
	return {
		...treeHash(directory, files),
		bytes: Object.values(groups).reduce((sum, g) => sum + g.bytes, 0),
		groups,
	}
}
export type BuildEvidence = {
	result: string
	source?: { hash: string }
	sampleSource?: { hash: string }
	compiler?: {
		version: string | null
		compilerVersion: string | null
		compilerBuild: string | null
		ready: boolean
	}
	artifacts?: { hash: string; files: number; bytes: number }
}
export function evidenceErrors(
	report: BuildEvidence,
	sourceHash: string,
	fixtureHash: string,
	compiler: BuildEvidence['compiler'],
	artifactHash: string,
) {
	const errors: string[] = []
	if (report.result !== 'passed') errors.push('构建没有通过')
	if (report.source?.hash !== sourceHash) errors.push('库源码已变化')
	if (report.sampleSource?.hash !== fixtureHash) errors.push('验证工程已变化')
	if (
		!compiler?.ready ||
		!report.compiler?.ready ||
		report.compiler.version !== compiler.version ||
		report.compiler.compilerVersion !== compiler.compilerVersion ||
		report.compiler.compilerBuild !== compiler.compilerBuild
	)
		errors.push('工具链指纹无效或变化')
	if (!report.artifacts?.hash || report.artifacts.hash !== artifactHash)
		errors.push('产物缺失或变化')
	return errors
}
