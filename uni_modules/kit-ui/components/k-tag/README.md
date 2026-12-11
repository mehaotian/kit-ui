# k-tag 标签

展示短文本与语义状态，支持图标和由应用处理的关闭操作。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const visible = ref(true)
</script>
<template>
  <k-tag text="默认" />
  <k-tag text="已完成" type="success" />
  <k-tag text="处理中" type="primary" variant="outlined" icon="time-line" />
  <k-tag v-if="visible" text="可移除" closable @close="visible = false" />
</template>
```

## 使用说明

default 插槽优先于 text。close 只通知应用，不自动销毁组件，也不冒泡成标签 click。disabled 阻止两种事件。click 是指针通知，选择/提交交互使用 Button、Radio 等对应组件。自定义背景时同时提供合适的前景对比度。

filled 使用柔和浅底，outlined/text 使用同一柔和语义前景；由当前主题的语义色、正文色和表面色计算，不另建固定调色板。solid/gradient 保留强调用途。关闭按钮为同色透明点击区，居中显示 ×，不另套边框；支持键盘激活并阻止向标签冒泡。

## API

### Props

| 属性            | 类型      | 默认值      | 说明                                                            |
| --------------- | --------- | ----------- | --------------------------------------------------------------- |
| text            | `string`  | `''`        | 显示文案                                                        |
| type            | `string`  | `'default'` | default / primary / success / warning / error / danger / info   |
| size            | `string`  | `'medium'`  | small / medium / large（高 24/32/40px）或合法长度字号，如 18rpx |
| shape           | `string`  | `'square'`  | square / round / circle                                         |
| variant         | `string`  | `'filled'`  | filled（原浅色底）/ solid（实色底）/ outlined / text / gradient |
| color           | `string`  | `''`        | 自定义前景色；空时使用主题                                      |
| backgroundColor | `string`  | `''`        | 背景色；空时使用主题                                            |
| borderColor     | `string`  | `''`        | 边框色；空时使用主题                                            |
| closable        | `boolean` | `false`     | 显示关闭按钮                                                    |
| disabled        | `boolean` | `false`     | 禁用用户交互                                                    |
| icon            | `string`  | `''`        | 图标名称                                                        |
| iconPosition    | `string`  | `'left'`    | left / right                                                    |
| customStyle     | `string`  | `''`        | 根节点附加样式                                                  |
| customClass     | `string`  | `''`        | 根节点附加类名                                                  |

### Events

| 事件  | 参数（按顺序）           | 说明                         |
| ----- | ------------------------ | ---------------------------- |
| click | `event: UniPointerEvent` | 启用状态点击标签内容         |
| close | `event: UniPointerEvent` | 点击关闭按钮；由父级移除标签 |

### Slots

| 名称    | 说明      |
| ------- | --------- |
| default | 替换 text |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式tag演示](../../../../pages-demo/tag/tag.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、不同尺寸、自定义尺寸、不同形状、不同变体、渐变背景、带图标、可关闭、自定义颜色、禁用状态、插槽用法、主题注入、点击事件。
