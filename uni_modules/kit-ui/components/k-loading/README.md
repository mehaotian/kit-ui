# k-loading 加载指示

统一加载动画与可选提示文字，可水平或竖向组合。

## 基础用法

```vue
<template>
  <k-loading />
  <k-loading type="dots" color="success" :size="24" />
  <k-loading text="正在加载" :vertical="false" />
</template>
```

## 使用说明

只有图形时直接渲染动画；有文案时增加组合布局。动画在页面隐藏时暂停，组件不创建持续 JS 计时器。复杂业务加载状态由应用或 List 管理。

## API

### Props

| 属性        | 类型               | 默认值      | 说明                                  |
| ----------- | ------------------ | ----------- | ------------------------------------- |
| type        | `string`           | `'spinner'` | spinner / dots / bands / pulse / wave |
| size        | `string \| number` | `'md'`      | xs / sm / md / lg / xl 或数值/长度    |
| color       | `string`           | `'primary'` | 语义颜色或实色                        |
| text        | `string`           | `''`        | 显示文案                              |
| textSize    | `string \| number` | `''`        | 文案字号；空时使用主题基础字号        |
| customStyle | `string`           | `''`        | 根节点附加样式                        |
| vertical    | `boolean`          | `true`      | 有 text 时竖向排列，false 为水平      |

### Events

无组件自定义事件。

### Slots

无插槽。

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式loading演示](../../../../pages-demo/loading/loading.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、不同尺寸、自定义尺寸、主题颜色、自定义颜色、带文本、文字大小控制、水平布局、组合样式。
