# k-navbar 导航栏

提供标题、两侧操作、安全区及可选固定占位。

## 基础用法

```vue
<template>
  <k-navbar title="设置" right-text="保存" :auto-back="false" />
  <k-navbar title="固定导航" fixed placeholder :safe-area-inset-top="true">
    <template #right><k-icon name="more-line" /></template>
  </k-navbar>
</template>
```

## 使用说明

默认 autoBack=true，左侧按钮先通知 click-left 再执行 navigateBack，delta 被约束为有效正整数。由应用处理路由时关闭 autoBack。fixed=true 且 placeholder=true 才生成占位。

左右插槽在现有操作按钮内，仅放非交互内容，避免嵌套按钮。标题按真实两侧宽度与胶囊区域约束；自定义内容或非窗口布局变化后可 syncLayout。

## API

### Props

| 属性             | 类型      | 默认值   | 说明                               |
| ---------------- | --------- | -------- | ---------------------------------- |
| title            | `string`  | `''`     | 标题文本                           |
| leftText         | `string`  | `''`     | 左侧操作文案                       |
| leftArrow        | `boolean` | `true`   | 显示返回箭头                       |
| rightText        | `string`  | `''`     | 右侧操作文案                       |
| fixed            | `boolean` | `false`  | 固定顶部                           |
| placeholder      | `boolean` | `false`  | fixed 时生成等高占位               |
| safeAreaInsetTop | `boolean` | `true`   | 包含顶部安全区                     |
| border           | `boolean` | `true`   | 显示边框                           |
| disabled         | `boolean` | `false`  | 禁用用户交互                       |
| zIndex           | `number`  | `100`    | 显式层级；0 使用自动层级           |
| background       | `string`  | `''`     | 导航背景；空使用主题               |
| titleColor       | `string`  | `''`     | 标题色；空时使用主题               |
| leftColor        | `string`  | `''`     | 左侧操作色；空时使用主题           |
| rightColor       | `string`  | `''`     | 右侧操作色；空时使用主题           |
| autoBack         | `boolean` | `true`   | 左侧操作自动调用 navigateBack      |
| delta            | `number`  | `1`      | 返回层数，正整数                   |
| customStyle      | `string`  | `''`     | 根节点附加样式                     |
| customClass      | `string`  | `''`     | 根节点附加类名                     |
| leftLabel        | `string`  | `'返回'` | 左侧按钮可访问名称                 |
| rightLabel       | `string`  | `''`     | 右侧按钮可访问名称，回退 rightText |

### Events

| 事件        | 参数（按顺序） | 说明         |
| ----------- | -------------- | ------------ |
| click-left  | 无             | 左侧按钮激活 |
| click-right | 无             | 右侧按钮激活 |

### Slots

| 名称  | 说明                             |
| ----- | -------------------------------- |
| title | 自定义标题                       |
| left  | 左侧操作按钮内容，避免交互子元素 |
| right | 右侧操作按钮内容，避免交互子元素 |

### 实例方法

| 方法              | 返回值 | 说明                   |
| ----------------- | ------ | ---------------------- |
| syncLayout()      | void   | 重新测量导航布局       |
| getNavbarHeight() | number | 当前总高度（含安全区） |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式navbar演示](../../../../pages-demo/navbar/navbar.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、左右文字、长标题省略、自定义slot、无返回箭头、边框与背景、禁用、组合示例。
