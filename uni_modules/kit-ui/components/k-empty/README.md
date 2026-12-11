# k-empty 空状态

展示缺少数据的提示，支持替换图标和追加操作。

## 基础用法

```vue
<template>
  <k-empty />
  <k-empty description="还没有收藏" icon="heart-line">
    <k-button text="去发现" type="primary" />
  </k-empty>
</template>
```

## 使用说明

description 为空时不生成说明文字；icon 为空时隐藏默认图标。请求、重试和导航由插槽按钮及应用负责。

## API

### Props

| 属性        | 类型               | 默认值         | 说明                   |
| ----------- | ------------------ | -------------- | ---------------------- |
| description | `string`           | `'暂无数据'`   | 说明文案；空时不显示   |
| icon        | `string`           | `'inbox-line'` | 空状态图标；空时不显示 |
| iconSize    | `string \| number` | `48`           | 图标大小，数字按 px    |
| customStyle | `string`           | `''`           | 根节点附加样式         |

### Events

无组件自定义事件。

### Slots

| 名称    | 说明           |
| ------- | -------------- |
| icon    | 替换图标       |
| default | 附加操作或说明 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式empty演示](../../../../pages-demo/empty/empty.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、自定义文案、带操作按钮、自定义图标区、k-list联动、边界用法。
