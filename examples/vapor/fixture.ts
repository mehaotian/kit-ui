// 仅为工具链样板提供选项，不是组件库主题 API。
export const modes = ['auto', 'light', 'dark'] as const
export type Mode = (typeof modes)[number]
