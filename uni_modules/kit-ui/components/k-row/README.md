# k-row 栅格布局

Row 与 Col 组成 24 列布局，支持间距、对齐、偏移和响应式配置。

## 基础用法

```vue
<template>
  <k-row :gutter="16">
    <k-col :span="12"><k-card title="一半宽度" /></k-col>
    <k-col :span="12"><k-card title="一半宽度" /></k-col>
  </k-row>
  <k-row :gutter="16">
    <k-col :xs="24" :md="12" :lg="8"><k-text text="响应式内容" /></k-col>
    <k-col :span="8" :offset="4"><k-text text="偏移内容" /></k-col>
  </k-row>
</template>
```

## 使用说明

断点为 xs=0、sm=576、md=768、lg=992、xl=1200px，按当前窗口宽度解析，不依赖浏览器尺寸媒体查询。断点可传 span 数字或 { span, offset, push, pull }，未提供的字段继承基本配置；span=0 隐藏。Row 的 gutter 动态变化会传给各 Col。

## API

### Props

| 属性    | 类型      | 默认值    | 说明                                                |
| ------- | --------- | --------- | --------------------------------------------------- |
| gutter  | `number`  | `0`       | 水平列间距，有限非负数字，px                        |
| justify | `string`  | `'start'` | start / end / center / space-between / space-around |
| align   | `string`  | `'top'`   | top / middle / bottom                               |
| wrap    | `boolean` | `true`    | 允许换行                                            |

### Events

无组件自定义事件。

### Slots

| 名称    | 说明     |
| ------- | -------- |
| default | Col 子项 |

## k-col API

### Props

| 属性   | 类型                  | 默认值 | 说明                           |
| ------ | --------------------- | ------ | ------------------------------ |
| span   | `number`              | `24`   | 占据列数 0–24；0 隐藏          |
| offset | `number`              | `0`    | 左侧空出列数                   |
| push   | `number`              | `0`    | 向右偏移列数                   |
| pull   | `number`              | `0`    | 向左偏移列数                   |
| xs     | `number \| ColConfig` | 未指定 | >=0px 的 span 数字或列配置对象 |
| sm     | `number \| ColConfig` | 未指定 | >=576px 的配置                 |
| md     | `number \| ColConfig` | 未指定 | >=768px 的配置                 |
| lg     | `number \| ColConfig` | 未指定 | >=992px 的配置                 |
| xl     | `number \| ColConfig` | 未指定 | >=1200px 的配置                |

类型定义与值域以 [k-col.uvue](../k-col/k-col.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

无组件自定义事件。

### Slots

| 名称    | 说明   |
| ------- | ------ |
| default | 列内容 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式layout演示](../../../../pages-demo/layout/layout.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、区块间隔、左右偏移、对齐方式、响应式布局。
