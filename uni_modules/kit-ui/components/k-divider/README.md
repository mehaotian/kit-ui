# k-divider 分割线

提供横向、竖向以及带说明的内容分隔。

## 基础用法

```vue
<template>
  <k-divider />
  <k-divider text="更多内容" text-position="left" />
  <view style="flex-direction: row"
    ><k-text text="项目 A" /><k-divider direction="vertical" /><k-text
      text="项目 B"
  /></view>
</template>
```

## 使用说明

默认保留两侧线条与中央圆点；dot=false 为单条直线。有 text 或 default 插槽时显示文案。横向默认占满父容器宽度，在 align-items:center 的列布局中也保持线条展开。竖向默认高度 24px；自定义尺寸可通过 class/style 设置。

## API

### Props

| 属性         | 类型               | 默认值         | 说明                                     |
| ------------ | ------------------ | -------------- | ---------------------------------------- |
| direction    | `string`           | `'horizontal'` | horizontal / vertical                    |
| color        | `string`           | `''`           | 自定义前景色；空时使用主题               |
| size         | `string \| number` | `1`            | 线条粗细，px                             |
| text         | `string`           | `''`           | 显示文案                                 |
| textPosition | `string`           | `'center'`     | left / center / right                    |
| textColor    | `string`           | `''`           | 文案颜色，空时使用主题                   |
| textSize     | `string \| number` | `13`           | 文案字号                                 |
| dot          | `boolean`          | `true`         | 无文案横线保留原圆点装饰；false 为纯直线 |
| margin       | `string \| number` | `16`           | 横向上下/竖向左右间距，数字按 px         |

### Events

无组件自定义事件。

### Slots

| 名称    | 说明           |
| ------- | -------------- |
| default | 替换 text 文案 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式divider演示](../../../../pages-demo/divider/divider.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、垂直分割线、带文字的分割线、自定义颜色、自定义粗细、自定义文字样式、自定义边距、插槽用法。
