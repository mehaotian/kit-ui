import ts from 'typescript'
import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'vue/compiler-sfc'
import { root, filesUnder } from './lib/project.mts'

// The real compiler checks templates; this checks setup scripts with standard TS.
const virtual = new Map<string, string>()
const vueApis = [
	'ref',
	'computed',
	'reactive',
	'watch',
	'watchEffect',
	'nextTick',
	'onMounted',
	'onBeforeUnmount',
	'onUnmounted',
	'useSlots',
	'getCurrentInstance',
	'inject',
	'provide',
	'shallowRef',
]
const hooks = [
	'onLaunch',
	'onLastPageBackPress',
	'onLoad',
	'onShow',
	'onHide',
	'onResize',
	'onUnload',
	'onReady',
	'onPageScroll',
	'onReachBottom',
]
for (const file of [
	...filesUnder(path.join(root, 'pages-demo')).filter(
		(file) => file.endsWith('.uvue') && !file.includes(' copy.uvue'),
	),
	path.join(root, 'pages/index/index.uvue'),
	path.join(root, 'App.uvue'),
]) {
	const descriptor = parse(fs.readFileSync(file, 'utf8')).descriptor
	const block = descriptor.scriptSetup
	if (!block) continue
	const source = ts.createSourceFile(
		file,
		block.content,
		ts.ScriptTarget.Latest,
		true,
	)
	const bindings = new Set<string>()
	for (const statement of source.statements) {
		if (ts.isImportDeclaration(statement)) {
			const binding = statement.importClause?.namedBindings
			if (binding && ts.isNamedImports(binding))
				for (const element of binding.elements) bindings.add(element.name.text)
		} else if (ts.isFunctionDeclaration(statement) && statement.name)
			bindings.add(statement.name.text)
	}
	const auto = vueApis.filter(
		(name) =>
			!bindings.has(name) &&
			new RegExp(`\\b${name}\\s*(?:<[^;]*?>)?\\s*\\(`).test(block.content),
	)
	const declaration = hooks
		.map(
			(name) =>
				`declare function ${name}(callback: (...args: any[]) => unknown): void`,
		)
		.join('\n')
	virtual.set(
		file + '.setup.ts',
		`import { ${auto.join(',')} } from 'vue'\n${declaration}\n${block.content}`,
	)
}
const config = ts.readConfigFile(
	path.join(root, 'tsconfig.theme.json'),
	ts.sys.readFile,
)
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root)
const declarations = path.join(root, 'pages-demo/.demo-types.d.ts')
virtual.set(
	declarations,
	`declare module '*.uvue' { const component: any; export default component }`,
)
const options = {
	...parsed.options,
	baseUrl: root,
	paths: { '@/*': ['./*'] },
	noUnusedLocals: false,
	noUnusedParameters: false,
}
const host = ts.createCompilerHost(options),
	originalRead = host.readFile,
	originalExists = host.fileExists
host.readFile = (file) => virtual.get(file) ?? originalRead(file)
host.fileExists = (file) => virtual.has(file) || originalExists(file)
const program = ts.createProgram(
	[
		...virtual.keys(),
		path.join(root, 'main.ts'),
		...filesUnder(path.join(root, 'pages-demo')).filter((file) =>
			file.endsWith('.ts'),
		),
	],
	options,
	host,
)
const errors = ts.getPreEmitDiagnostics(program)
for (const error of errors) {
	const location =
		error.file && error.start !== undefined
			? error.file.getLineAndCharacterOfPosition(error.start)
			: undefined
	console.error(
		`${error.file ? path.relative(root, error.file.fileName) : 'demo'}${location ? ':' + (location.line + 1) : ''} ${ts.flattenDiagnosticMessageText(error.messageText, ' ')}`,
	)
}
console.log(
	`正式页面/应用入口 setup/TS 检查 ${virtual.size - 1} 份，${errors.length} 项问题。`,
)
process.exitCode = errors.length ? 1 : 0
