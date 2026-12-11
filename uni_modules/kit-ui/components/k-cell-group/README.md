# k-cell-group 单元格分组

提供分组标题、卡片边框与相邻 Cell 分割线管理。

## 基础用法

```vue
<template>
  <k-cell-group title="通用设置" inset>
    <k-cell title="版本" value="1.0.0" />
    <k-cell title="关于我们" is-link />
  </k-cell-group>
  <k-cell-group :border="false"><k-cell title="无外边框分组" /></k-cell-group>
</template>
```

## 使用说明

title 插槽优先于兼容的 group-title；两者均未提供时显示 title 文本。嵌套组各自管理 Cell，动态删除末项后分割线会更新。

## API

### Props

| 属性        | 类型      | 默认值  | 说明                                       |
| ----------- | --------- | ------- | ------------------------------------------ |
| title       | `string`  | `''`    | 标题文本                                   |
| inset       | `boolean` | `false` | 两侧留白并显示卡片圆角                     |
| border      | `boolean` | `true`  | 显示外边框，同时作为组内 Cell 底线默认策略 |
| customStyle | `string`  | `''`    | 根节点附加样式                             |
| customClass | `string`  | `''`    | 根节点附加类名                             |

### Events

无组件自定义事件。

### Slots

| 名称        | 说明                           |
| ----------- | ------------------------------ |
| title       | 自定义分组标题                 |
| group-title | 兼容的标题插槽，优先使用 title |
| default     | Cell 或其他行内容              |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式cell演示](../../../../pages-demo/cell/cell.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、底部边线、单元格大小、展示图标/箭头、自定义图标、页面跳转、分组标题、卡片风格、自定义插槽、点击事件。
