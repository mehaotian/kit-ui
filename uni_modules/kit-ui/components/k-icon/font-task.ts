// 同一次加载及成功结果复用；失败可由应用显式重试，不由每个实例自动重试。
export function createFontTask(load: () => Promise<void>) {
	let task: Promise<void> | undefined
	return () => {
		if (!task)
			task = Promise.resolve()
				.then(load)
				.catch((error: unknown) => {
					task = undefined
					throw error
				})
		return task
	}
}
