export type ListLoadMoreTexts = {
	loadingText?: string
	finishedText?: string
	errorText?: string
	idleText?: string
}
export function resolveAllLoadMoreTexts(
	texts: ListLoadMoreTexts | undefined,
	loadingText: string,
	finishedText: string,
	errorText: string,
	idleText: string,
) {
	return {
		loadingText: texts?.loadingText || loadingText || '加载中...',
		finishedText: texts?.finishedText || finishedText || '没有更多了',
		errorText: texts?.errorText || errorText || '加载失败，点击重试',
		idleText: texts?.idleText || idleText || '点击加载更多',
	}
}
export function shouldShowBuiltInLoadMore(
	hasFooterSlot: boolean,
	status: boolean,
	finished: boolean,
	loading: boolean,
	error: boolean,
	session: boolean,
	hideFinished: boolean,
) {
	return (
		!hasFooterSlot &&
		!status &&
		(!finished || loading || error || (session && !hideFinished))
	)
}
