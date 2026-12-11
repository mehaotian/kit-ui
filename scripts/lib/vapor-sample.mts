import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { filesUnder, root } from './project.mts'
import { projectConfig } from './hbuilderx.mts'

export const sampleRoot = path.join(root, projectConfig.vaporSample)
export const moduleRoot = path.join(root, 'uni_modules/kit-ui')
// Formal build inputs include uni.scss: the compiler prepends it to SCSS blocks.
export function rootSourceFiles() {
	return [
		...[
			'App.uvue',
			'main.ts',
			'manifest.json',
			'pages.json',
			'theme.json',
			'uni.scss',
			'index.html',
			'package.json',
			'package-lock.json',
		].map((file) => path.join(root, file)),
		...['pages', 'pages-demo', 'static']
			.flatMap((directory) => filesUnder(path.join(root, directory)))
			.filter((file) => !file.includes(' copy.uvue')),
	]
}
export function treeHash(directory: string, files = filesUnder(directory)) {
	const hash = createHash('sha256')
	for (const file of [...files].sort()) {
		hash.update(path.relative(directory, file).replaceAll(path.sep, '/'))
		hash.update('\0')
		hash.update(fs.readFileSync(file))
		hash.update('\0')
	}
	return { hash: hash.digest('hex'), files: files.length }
}

export function sampleSourceFiles(directory = sampleRoot): string[] {
	const files = fs
		.readdirSync(directory, { withFileTypes: true })
		.flatMap((entry) => {
			if (
				entry.isSymbolicLink() ||
				[
					'uni_modules',
					'unpackage',
					'.hbuilderx',
					'node_modules',
					'pages-demo',
				].includes(entry.name)
			)
				return []
			const file = path.join(directory, entry.name)
			return entry.isDirectory()
				? sampleSourceFiles(file)
				: /\.(uvue|ts|uts|scss|json|html|png|jpe?g|svg|ttf)$/.test(file)
					? [file]
					: []
		})
	return directory === sampleRoot
		? [
				...files,
				...filesUnder(path.join(root, 'pages-demo')).filter(
					(file) => !file.includes(' copy.uvue'),
				),
			]
		: files
}

export function prepareSample() {
	const demoDestination = path.join(sampleRoot, 'pages-demo')
	const demoMarker = path.join(sampleRoot, '.kit-ui-demo-source')
	if (fs.existsSync(demoDestination) && !fs.existsSync(demoMarker))
		throw new Error('拒绝覆盖非脚本管理的示例副本')
	fs.rmSync(demoDestination, { recursive: true, force: true })
	fs.cpSync(path.join(root, 'pages-demo'), demoDestination, {
		recursive: true,
		filter: (file) => !file.includes(' copy.uvue'),
	})
	fs.writeFileSync(demoMarker, 'pages-demo\n')
	fs.mkdirSync(path.join(sampleRoot, 'static'), { recursive: true })
	fs.copyFileSync(
		path.join(root, 'static/logo.png'),
		path.join(sampleRoot, 'static/logo.png'),
	)

	const destination = path.join(sampleRoot, 'uni_modules/kit-ui')
	const marker = path.join(sampleRoot, 'uni_modules/.kit-ui-source.json')
	if (fs.existsSync(destination) && !fs.existsSync(marker))
		throw new Error(`拒绝覆盖非脚本管理的目录：${destination}`)
	const source = treeHash(moduleRoot)
	fs.mkdirSync(path.dirname(destination), { recursive: true })
	fs.rmSync(destination, { recursive: true, force: true })
	fs.cpSync(moduleRoot, destination, { recursive: true })
	if (treeHash(destination).hash !== source.hash)
		throw new Error('消费副本与源码不一致')
	fs.writeFileSync(
		marker,
		JSON.stringify({ source: 'uni_modules/kit-ui', ...source }, null, 2) + '\n',
	)
	return source
}
