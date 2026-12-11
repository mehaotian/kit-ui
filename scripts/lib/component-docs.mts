import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { parse, compileTemplate } from 'vue/compiler-sfc'
import type { TemplateChildNode } from '@vue/compiler-core'

// Paired public components share a manual; rendering-only helpers are not public APIs.
const owners: Record<string, string> = {
	'k-col': 'k-row',
	'k-grid-item': 'k-grid',
	'k-timeline-item': 'k-timeline',
	'k-tab-pane': 'k-tabs',
	'k-swiper-item': 'k-swiper',
	'k-collapse-item': 'k-collapse',
}
const internal = new Set(['k-tabs-nav-wrap', 'k-swiper-item-body'])
function script(file: string) {
	const source = fs.readFileSync(file, 'utf8')
	return ts.createSourceFile(
		file,
		file.endsWith('.uvue')
			? (source.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? '')
			: source,
		ts.ScriptTarget.Latest,
		true,
	)
}
function properties(
	node: ts.TypeNode | ts.InterfaceDeclaration | undefined,
	source: ts.SourceFile,
	seen = new Set<string>(),
): string[] {
	if (!node) return []
	if (ts.isTypeLiteralNode(node) || ts.isInterfaceDeclaration(node))
		return node.members
			.filter(ts.isPropertySignature)
			.map((p) => p.name.getText(source).replace(/['"]/g, ''))
	if (ts.isIntersectionTypeNode(node))
		return node.types.flatMap((type) => properties(type, source, seen))
	if (!ts.isTypeReferenceNode(node))
		throw new Error(`未支持的 Props 类型：${node.getText(source)}`)
	const name = ts.isIdentifier(node.typeName)
		? node.typeName.text
		: node.typeName.getText(source)
	const key = source.fileName + ':' + name
	if (seen.has(key)) return []
	seen.add(key)
	const declaration = source.statements.find(
		(s): s is ts.TypeAliasDeclaration | ts.InterfaceDeclaration =>
			(ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s)) &&
			s.name.text === name,
	)
	if (declaration)
		return properties(
			ts.isTypeAliasDeclaration(declaration) ? declaration.type : declaration,
			source,
			seen,
		)
	for (const entry of source.statements.filter(ts.isImportDeclaration)) {
		const bindings = entry.importClause?.namedBindings
		if (
			!bindings ||
			!ts.isNamedImports(bindings) ||
			!ts.isStringLiteral(entry.moduleSpecifier)
		)
			continue
		const member = bindings.elements.find(
			(element) => element.name.text === name,
		)
		if (!member) continue
		const imported = script(
			path.resolve(path.dirname(source.fileName), entry.moduleSpecifier.text),
		)
		return properties(
			ts.factory.createTypeReferenceNode(member.propertyName?.text ?? name),
			imported,
			seen,
		)
	}
	throw new Error(`无法解析 Props 类型：${name}`)
}
export function componentContract(file: string) {
	const source = script(file),
		text = fs.readFileSync(file, 'utf8')
	let props: string[] = [],
		events: string[] = []
	const visit = (node: ts.Node) => {
		if (ts.isCallExpression(node)) {
			const name = node.expression.getText(source)
			if (name === 'defineProps')
				props = properties(node.typeArguments?.[0], source)
			if (name === 'defineEmits')
				events = properties(node.typeArguments?.[0], source)
		}
		ts.forEachChild(node, visit)
	}
	visit(source)
	const slots = [
		...new Set(
			[...text.matchAll(/<slot(?:\s|>)[^>]*>/g)].map(
				(match) => match[0].match(/name="([^"]+)"/)?.[1] ?? 'default',
			),
		),
	]
	return { Props: props, Events: events, Slots: slots }
}
export function componentDocErrors(directory: string): string[] {
	const errors: string[] = [],
		manuals = new Map<string, string>(),
		contracts = new Map<string, ReturnType<typeof componentContract>>()
	for (const name of fs.readdirSync(directory)) {
		const file = path.join(directory, name, `${name}.uvue`)
		if (!fs.existsSync(file) || internal.has(name)) continue
		try {
			contracts.set(name, componentContract(file))
		} catch (error) {
			errors.push(`${name} 文档契约解析失败：${String(error)}`)
		}
		const owner = owners[name] ?? name,
			folder = path.join(directory, owner)
		const readme = fs
			.readdirSync(folder)
			.find((file) => /^readme\.md$/i.test(file))
		if (!readme) errors.push(`${name} 缺少使用文档（所属 ${owner}）`)
		else manuals.set(owner, path.join(folder, readme))
	}
	const documented = new Map<string, Record<string, string[]>>()
	for (const [owner, file] of manuals) {
		const source = fs.readFileSync(file, 'utf8')
		if (!/^## (基础用法|使用)/m.test(source) || !/```vue\s*\n/.test(source))
			errors.push(`${owner} 缺少 Vue 使用示例`)
		let component = owner,
			section = ''
		for (const line of source.split('\n')) {
			if (line.startsWith('## ')) {
				component = line.match(/^## (k-[\w-]+) API/)?.[1] ?? owner
				section = ''
			}
			if (line.startsWith('### ')) section = line.slice(4).trim()
			if (
				!['Props', 'Events', 'Slots'].includes(section) ||
				!line.startsWith('|')
			)
				continue
			const cells = line
				.split(/(?<!\\)\|/)
				.slice(1, -1)
				.map((cell) => cell.trim())
			const key = cells[0]?.replace(/`/g, '')
			if (!key || /^(?:属性|事件|名称|[-: ]+)$/.test(key)) continue
			if (!documented.has(component))
				documented.set(component, { Props: [], Events: [], Slots: [] })
			documented.get(component)![section]!.push(key)
			if (
				section === 'Props' &&
				(cells.length !== 4 || cells.some((cell) => !cell))
			)
				errors.push(`${component}.${key} 应逐项填写属性/类型/默认值/说明`)
		}
		const fences = [...source.matchAll(/^```([^\n]*)\n([\s\S]*?)^```\s*$/gm)]
		if ((source.match(/^```/gm)?.length ?? 0) !== fences.length * 2)
			errors.push(`${owner} 代码围栏不成对`)
		for (const [index, fence] of fences.entries()) {
			const language = fence[1]!.trim(),
				body = fence[2]!
			if (language === 'vue') {
				const parsed = parse(body)
				for (const error of parsed.errors)
					errors.push(`${owner} 示例 ${index + 1}：${String(error)}`)
				if (parsed.descriptor.template) {
					const result = compileTemplate({
						source: parsed.descriptor.template.content,
						filename: file,
						id: 'doc-check',
					})
					if (result.ast) checkTemplate(result.ast.children, owner, index)
					for (const error of result.errors)
						errors.push(`${owner} 示例 ${index + 1} 模板：${String(error)}`)
				}
				for (const script of [
					parsed.descriptor.script,
					parsed.descriptor.scriptSetup,
				])
					if (script) checkSyntax(script.content, owner, index)
			} else if (language === 'ts' || language === 'js')
				checkSyntax(body, owner, index)
		}
	}
	function checkTemplate(
		nodes: TemplateChildNode[],
		owner: string,
		index: number,
	) {
		const normalize = (value: string) =>
			value.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())
		for (const node of nodes) {
			if (node.type === 9) {
				for (const branch of node.branches)
					checkTemplate(branch.children, owner, index)
				continue
			}
			if (node.type === 11) {
				checkTemplate(node.children, owner, index)
				continue
			}
			if (node.type !== 1) continue
			const contract = contracts.get(node.tag)
			if (node.tag.startsWith('k-') && !contract)
				errors.push(`${owner} 示例 ${index + 1} 使用未知组件 ${node.tag}`)
			if (contract)
				for (const prop of node.props) {
					let name: string | undefined,
						section: 'Props' | 'Events' = 'Props'
					if (prop.type === 6) name = prop.name
					else if (prop.type === 7 && prop.name === 'model')
						name = prop.arg?.type === 4 ? prop.arg.content : 'modelValue'
					else if (
						prop.type === 7 &&
						['bind', 'on'].includes(prop.name) &&
						prop.arg?.type === 4 &&
						prop.arg.isStatic
					) {
						name = prop.arg.content
						section = prop.name === 'on' ? 'Events' : 'Props'
					}
					if (
						!name ||
						['class', 'style', 'id', 'key', 'ref', 'slot', 'role'].includes(
							name,
						) ||
						name.startsWith('aria-')
					)
						continue
					if (
						!contract[section].some(
							(key) => normalize(key) === normalize(name!),
						)
					)
						errors.push(
							`${owner} 示例 ${index + 1} 使用失效 ${node.tag}.${name}`,
						)
				}
			checkTemplate(node.children, owner, index)
		}
	}
	function checkSyntax(source: string, owner: string, index: number) {
		for (const error of ts.transpileModule(source, {
			compilerOptions: {
				target: ts.ScriptTarget.ES2022,
				module: ts.ModuleKind.ESNext,
			},
			reportDiagnostics: true,
		}).diagnostics ?? [])
			errors.push(
				`${owner} 示例 ${index + 1} 脚本：${ts.flattenDiagnosticMessageText(error.messageText, ' ')}`,
			)
	}
	for (const [name, contract] of contracts) {
		for (const [section, names] of Object.entries(contract)) {
			const actual = documented.get(name)?.[section] ?? []
			for (const key of names)
				if (!actual.includes(key))
					errors.push(`${name} 文档缺少 ${section}.${key}`)
			for (const key of actual) {
				if (!names.includes(key))
					errors.push(`${name} 文档含失效或合并 ${section}.${key}`)
				if (actual.filter((value) => value === key).length > 1)
					errors.push(`${name} 文档重复 ${section}.${key}`)
			}
		}
	}
	return errors
}
