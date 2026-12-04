import fs from 'node:fs/promises'
import ts from 'typescript'

// 仅让测试导入这三个模块的标准 TS 子集；不提供 uni 或 UTSJSONObject 替身。
const allowed = new Set([
	new URL(
		'../uni_modules/kit-ui/components/k-slider/slider-utils.uts',
		import.meta.url,
	).href,
	new URL(
		'../uni_modules/kit-ui/components/k-rate/rate-utils.uts',
		import.meta.url,
	).href,
	new URL(
		'../uni_modules/kit-ui/components/k-icon/fonts/k-icon.uts',
		import.meta.url,
	).href,
])

export async function load(url, context, nextLoad) {
	if (!url.endsWith('.uts')) return nextLoad(url, context)
	if (!allowed.has(url)) throw new Error(`尚未验证的 UTS 测试模块：${url}`)
	const result = ts.transpileModule(await fs.readFile(new URL(url), 'utf8'), {
		fileName: url.replace(/\.uts$/, '.ts'),
		compilerOptions: {
			target: ts.ScriptTarget.ES2022,
			module: ts.ModuleKind.ESNext,
		},
		reportDiagnostics: true,
	})
	const errors = (result.diagnostics ?? []).filter(
		(d) => d.category === ts.DiagnosticCategory.Error,
	)
	if (errors.length)
		throw new Error(
			ts.formatDiagnosticsWithColorAndContext(errors, {
				getCurrentDirectory: () => process.cwd(),
				getCanonicalFileName: (f) => f,
				getNewLine: () => '\n',
			}),
		)
	return { format: 'module', shortCircuit: true, source: result.outputText }
}
