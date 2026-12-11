import { createFontTask } from './font-task.ts'
// #ifdef MP-WEIXIN
import { base64 } from './fonts/k-icon-base64.ts'
// #endif

// 微信要求 global 字体在 App onLaunch 中初始化；其他端由组件 @font-face 管理。
export const loadIconFont = createFontTask(
	() =>
		new Promise<void>((resolve, reject) => {
			// #ifdef MP-WEIXIN
			uni.loadFontFace({
				global: true,
				family: 'KIconRoot',
				source: `url('${base64}')`,
				success: () => resolve(),
				fail: reject,
			})
			// #endif
			// #ifndef MP-WEIXIN
			void reject
			resolve()
			// #endif
		}),
)
