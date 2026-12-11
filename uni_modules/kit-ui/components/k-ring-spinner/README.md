# k-ring-spinner 环形加载

兼容的环形加载入口；新场景可直接使用 Loading。

## 基础用法

```vue
<template>
  <k-ring-spinner :size="20" />
  <k-ring-spinner :size="32" color="success" :speed="1000" />
</template>
```

## 使用说明

复用统一 CSS 动画；隐藏时暂停，不持有持续 JS timer。

## API

### Props

| 属性       | 类型               | 默认值      | 说明                 |
| ---------- | ------------------ | ----------- | -------------------- |
| size       | `string \| number` | `16`        | 环的尺寸，数字按 px  |
| color      | `string`           | `'primary'` | 语义颜色或实色       |
| trackColor | `string`           | `''`        | 轨道色；空时使用主题 |
| speed      | `number`           | `800`       | 旋转一周毫秒数       |

### Events

无组件自定义事件。

### Slots

无插槽。

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式loading演示](../../../../pages-demo/loading/loading.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、不同尺寸、自定义尺寸、主题颜色、自定义颜色、带文本、文字大小控制、水平布局、组合样式。
