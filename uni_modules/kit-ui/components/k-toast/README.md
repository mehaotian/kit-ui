# k-toast 轻提示

支持声明式显示，或通过应用唯一的 global 宿主调用命令 API。

## 基础用法

```vue
<script setup lang="ts">
import {
  showToast,
  showToastOptions,
  hideToast,
} from '@/uni_modules/kit-ui/components/k-toast/toast-api.ts'
const save = () => showToast('已保存')
const start = () =>
  showToastOptions({ message: '处理中…', type: 'loading', duration: 0 })
</script>
<template>
  <k-toast global />
  <k-button text="保存提示" @click="save" />
  <k-button text="持续提示" @click="start" />
  <k-button text="关闭提示" @click="hideToast()" />
</template>
```

## 使用说明

声明式用法为 v-model:show 配合 message/type；不要同时把 global 宿主作为本地受控提示。应用只挂载一个 global 宿主，重复宿主不会重复渲染。

命令函数来自 [toast-api.ts](toast-api.ts)：showToast(message, duration?) 与 showToastOptions(options) 显示提示，hideToast() 关闭当前提示，三个函数均无返回值。options 要求 message，可选 type/position/duration/overlay/icon，类型为 ToastShowOptions。相同内容再次调用会重新计时，旧会话的关闭不会隐藏新提示。duration<=0 持续显示。

页面隐藏清除计时，恢复后按当前时长重新计时。提示不承担焦点交互；读屏播报、原生安全区及长文案布局的实际表现见平台验收。

## API

### Props

| 属性           | 类型            | 默认值     | 说明                            |
| -------------- | --------------- | ---------- | ------------------------------- |
| show           | `boolean`       | `false`    | 受控显隐状态                    |
| global         | `boolean`       | `false`    | 注册唯一命令式宿主              |
| message        | `string`        | `''`       | 提示文案                        |
| type           | `ToastType`     | `'text'`   | text / success / fail / loading |
| position       | `ToastPosition` | `'center'` | top / center / bottom           |
| duration       | `number`        | `2000`     | 自动关闭毫秒数；<=0 不自动关闭  |
| overlay        | `boolean`       | `false`    | 显示阻止背景交互的遮罩          |
| overlayOpacity | `number`        | `0`        | 遮罩透明度，范围 0–1            |
| icon           | `string`        | `''`       | 图标名称                        |
| durationAnim   | `number`        | `300`      | 显隐过渡毫秒数                  |
| zIndex         | `number`        | `0`        | 0 使用自动层级，正值显式指定    |
| customStyle    | `string`        | `''`       | 根节点附加样式                  |

类型定义与值域以 [k-toast.uvue](../k-toast/k-toast.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件        | 参数（按顺序）   | 说明             |
| ----------- | ---------------- | ---------------- |
| update:show | `value: boolean` | 显隐状态更新请求 |
| open        | 无               | 开始打开         |
| opened      | 无               | 打开过渡结束     |
| close       | 无               | 开始关闭         |
| closed      | 无               | 关闭过渡结束     |

### Slots

无插槽。

### 实例方法

| 方法    | 返回值 | 说明                       |
| ------- | ------ | -------------------------- |
| open()  | void   | 打开本地提示或当前命令提示 |
| close() | void   | 关闭提示                   |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式toast演示](../../../../pages-demo/toast/toast.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、状态用法、弹出位置、命令式API（预研）、边界用法。
