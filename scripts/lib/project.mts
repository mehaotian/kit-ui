import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

export const root = fileURLToPath(new URL('../../', import.meta.url))

export function readJson<T>(file: string): T {
	const result = ts.parseConfigFileTextToJson(
		file,
		fs.readFileSync(file, 'utf8'),
	)
	if (result.error) {
		throw new Error(
			ts.flattenDiagnosticMessageText(result.error.messageText, '\n'),
		)
	}
	return result.config as T
}

export function filesUnder(directory: string): string[] {
	return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
		if (entry.isSymbolicLink()) return []
		const file = path.join(directory, entry.name)
		return entry.isDirectory() ? filesUnder(file) : [file]
	})
}

export function compareVersions(actual: string, required: string): number {
	const a = actual.split(/[.-]/).map(Number)
	const b = required.split(/[.-]/).map(Number)
	for (let i = 0; i < Math.max(a.length, b.length); i++) {
		const delta = (a[i] ?? 0) - (b[i] ?? 0)
		if (delta !== 0) return delta
	}
	return 0
}

export type Finding = {
	file: string
	rule: string
	signature: string
	line: number
}

/** 仅识别迁移期的语法特征；不模拟编译器或推断真机性能。 */
export function migrationFindings(file: string, source: string): Finding[] {
	const findings: Finding[] = []
	const clean = source.replace(/\/\*[\s\S]*?\*\//g, (s) =>
		s.replace(/[^\n]/g, ' '),
	)
	const originalLines = source.split('\n')
	for (const [index, raw] of clean.split('\n').entries()) {
		const original = originalLines[index]!.trim()
		// 条件编译本来就写在注释中，必须在过滤普通注释之前识别。
		if (/#(?:ifn?def)\s+(?:H5|APP-PLUS)\b/.test(original)) {
			findings.push({
				file,
				rule: 'legacy-platform',
				signature: original.replace(/\s+/g, ' '),
				line: index + 1,
			})
		}
		const text = raw.trim()
		if (text.startsWith('//')) continue
		const add = (rule: string) =>
			findings.push({
				file,
				rule,
				signature: text.replace(/\s+/g, ' '),
				line: index + 1,
			})
		if (/\bUTSJSONObject\b/.test(text)) add('uts-json')
		if (/@import[^;]*theme\/index\.scss/.test(text)) add('full-theme-import')
		if (file.endsWith('.uvue')) {
			const script = text.match(/<script\b([^>]*)>/)
			if (script) {
				if (!/\bsetup\b/.test(script[1]!)) add('options-api')
				if (!/\blang\s*=\s*["']ts["']/.test(script[1]!)) add('non-ts-script')
			}
		}
	}
	return findings
}

export type PagesConfig = {
	pages: { path: string }[]
	subPackages?: { root: string; pages: { path: string }[] }[]
}

export function routeErrors(directory: string, pages: PagesConfig): string[] {
	const routes = [
		...pages.pages.map((p) => p.path),
		...(pages.subPackages ?? []).flatMap((group) =>
			group.pages.map((p) => `${group.root}/${p.path}`),
		),
	]
	const errors = routes
		.filter((route) => !fs.existsSync(path.join(directory, `${route}.uvue`)))
		.map((route) => `路由文件不存在：${route}`)
	if (new Set(routes).size !== routes.length)
		errors.push('pages.json 存在重复路由')
	return errors
}

export function findingKey(finding: Omit<Finding, 'line'>): string {
	return JSON.stringify([finding.file, finding.rule, finding.signature])
}

export function countFindings(findings: Finding[]): Record<string, number> {
	const result: Record<string, number> = {}
	for (const finding of findings) {
		const key = findingKey(finding)
		result[key] = (result[key] ?? 0) + 1
	}
	return Object.fromEntries(
		Object.entries(result).sort(([a], [b]) => a.localeCompare(b)),
	)
}

export function addedFindings(
	findings: Finding[],
	baseline: Record<string, number>,
): Finding[] {
	const seen: Record<string, number> = {}
	return findings.filter((finding) => {
		const key = findingKey(finding)
		seen[key] = (seen[key] ?? 0) + 1
		return seen[key]! > (baseline[key] ?? 0)
	})
}

/** Markdown 本地链接检查；忽略示例代码，归档通过独立索引追溯。 */
export function brokenLinks(file: string, source: string): string[] {
	const prose = source.replace(/```[\s\S]*?```/g, '')
	return [...prose.matchAll(/\]\(<?([^\s)>]+)>?(?:\s+"[^"]*")?\)/g)]
		.map((m) => m[1]!)
		.filter((target) => {
			if (/^(?:[a-z][a-z\d+.-]*:|#|\/)/i.test(target)) return false
			const pathname = decodeURIComponent(target.split('#')[0]!.split('?')[0]!)
			return !fs.existsSync(path.resolve(path.dirname(file), pathname))
		})
}
