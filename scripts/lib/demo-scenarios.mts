import { parse } from 'vue/compiler-sfc'
import { baseParse } from '@vue/compiler-dom'
import type {
	RootNode,
	ElementNode,
	TemplateChildNode,
} from '@vue/compiler-core'
export function demoScenarios(source: string) {
	const template = parse(source).descriptor.template
	if (!template) return []
	const ast = baseParse(template.content),
		result: string[] = []
	const content = (node: TemplateChildNode): string =>
		node.type === 2
			? node.content
			: node.type === 1
				? node.children.map(content).join('')
				: ''
	function walk(node: RootNode | ElementNode) {
		if (
			node.type === 1 &&
			node.props.some(
				(prop) =>
					prop.type === 6 &&
					prop.name === 'class' &&
					prop.value?.content.split(/\s+/).includes('section-title'),
			)
		) {
			const title = node.children.find(
				(child): child is ElementNode =>
					child.type === 1 && ['text', 'k-text'].includes(child.tag),
			)
			const text = title ? content(title).replace(/\s+/g, '').trim() : ''
			if (text) result.push(text)
		}
		for (const child of node.children) if (child.type === 1) walk(child)
	}
	walk(ast)
	return [...new Set(result)]
}
