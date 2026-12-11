import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { readJson, root } from './project.mts'

export const projectConfig = readJson<{
	phase: string
	nodeMinimum: string
	hbuilderxMinimum: string
	hbuilderxCandidate: string
	hbuilderxApp: string
	hbuilderxCompiler: { version: string; build: string }
	vaporSample: string
}>(path.join(root, 'project.config.json'))

export function hbuilderxInfo() {
	const app = process.env.KIT_UI_HBUILDERX || projectConfig.hbuilderxApp
	const plugin = path.join(
		app,
		'Contents/HBuilderX/plugins/uniapp-cli-vite/package.json',
	)
	const plist = path.join(app, 'Contents/Info.plist')
	const version = fs.existsSync(plist)
		? spawnSync(
				'/usr/libexec/PlistBuddy',
				['-c', 'Print :CFBundleShortVersionString', plist],
				{ encoding: 'utf8' },
			).stdout?.trim() || null
		: null
	const compiler = fs.existsSync(plugin)
		? readJson<{ version: string; _hx_build_git_hash?: string }>(plugin)
		: null
	const cli = path.join(app, 'Contents/MacOS/cli')
	return {
		path: app,
		cli,
		version,
		compilerVersion: compiler?.version ?? null,
		compilerBuild: compiler?._hx_build_git_hash ?? null,
		ready:
			fs.existsSync(cli) &&
			version === projectConfig.hbuilderxCandidate &&
			compiler?.version === projectConfig.hbuilderxCompiler.version &&
			compiler?._hx_build_git_hash === projectConfig.hbuilderxCompiler.build,
	}
}

export const buildTargets = {
	'app-android': 'dist/dev/app-android',
	'app-ios': 'dist/dev/app-ios',
	'app-harmony': 'dist/dev/app-harmony',
	web: 'dist/build/web',
	'mp-weixin': 'dist/dev/mp-weixin',
	'mp-alipay': 'dist/dev/mp-alipay',
} as const
export type BuildTarget = keyof typeof buildTargets

export function runningPlatforms(log: string): string[] {
	const begin = log.indexOf('{')
	if (begin < 0) throw new Error('无法读取样板运行状态')
	const result = JSON.parse(log.slice(begin, log.lastIndexOf('}') + 1)) as {
		success?: boolean
		running?: { platform?: string }[]
	}
	if (
		result.success !== true ||
		!Array.isArray(result.running) ||
		result.running.some((item) => typeof item.platform !== 'string')
	)
		throw new Error('样板运行状态无效')
	return result.running.map((item) => item.platform!)
}

// CLI 参数错误也可能返回 0；必须同时有日志与新产物证据。
export function buildErrors(
	target: BuildTarget,
	status: number | null,
	log: string,
	artifacts: string[],
) {
	const errors: string[] = []
	if (status !== 0) errors.push(`CLI 退出码：${status}`)
	const success =
		target === 'app-harmony'
			? /已从 uni-app x 项目编译生成鸿蒙项目/.test(log) &&
				/运行包制作成功/.test(log)
			: target === 'web'
				? /导出Web成功/.test(log)
				: /编译成功/.test(log)
	if (!success) errors.push('日志缺少当前平台的完整构建成功标记')
	if (
		/编译失败|Build failed|\bERROR\b|\[error\]|不支持仅编译|请移除.+重试/i.test(
			log,
		)
	)
		errors.push('日志包含编译或调用错误')
	if (target === 'web') {
		if (!/蒸汽模式/.test(log) || !/默认 script lang：ts/.test(log))
			errors.push('未确认蒸汽与默认 TS 编译')
		if (
			!artifacts.includes('index.html') ||
			!artifacts.some((file) => file.endsWith('.js'))
		)
			errors.push('缺少 Web 导出或入口产物')
	} else if (target.startsWith('app-')) {
		if (!/蒸汽模式/.test(log) || !/默认 script lang：ts/.test(log))
			errors.push('未确认蒸汽与默认 TS 编译')
		const payload =
			target === 'app-harmony'
				? artifacts
						.filter((f) =>
							/^entry\/src\/main\/resources\/resfile\/uni-app-x\/apps\/[^/]+\/www\//.test(
								f,
							),
						)
						.map((f) => f.split('/www/')[1]!)
				: artifacts
		if (
			!payload.includes('app-service.js') ||
			!payload.some((f) => f.endsWith('.bytes'))
		)
			errors.push('缺少 App JS 或蒸汽字节码产物')
		if (
			target === 'app-harmony' &&
			!artifacts.some((f) => /^entry\/build\/.+\/outputs\/.+\.hap$/.test(f))
		)
			errors.push('缺少鸿蒙 HAP 产物')
	} else if (!artifacts.includes('app.json') || !artifacts.includes('app.js')) {
		errors.push('缺少小程序入口产物')
	}
	return errors
}
