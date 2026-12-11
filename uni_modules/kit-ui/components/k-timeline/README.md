# k-timeline 时间轴

纵向展示记录，支持交替布局、时间标签与待加载提示。

## 基础用法

```vue
<template>
  <k-timeline pending pending-text="等待后续更新">
    <k-timeline-item
      label="09:00"
      title="创建订单"
      description="已提交"
      status="finish"
    />
    <k-timeline-item label="10:30" title="处理中" status="process" />
  </k-timeline>
  <k-timeline alternate
    ><k-timeline-item title="第一步" /><k-timeline-item title="第二步"
  /></k-timeline>
</template>
```

## 使用说明

标签列按当前子项动态启用；增删/重排会更新末项连接线与交替位置。可重排 v-for 使用唯一 key 与 order。时间轴是展示组件，具体操作使用内容中的按钮；Item click 为兼容的指针通知。

## API

### Props

| 属性          | 类型      | 默认值            | 说明                             |
| ------------- | --------- | ----------------- | -------------------------------- |
| alternate     | `boolean` | `false`           | 内容按顺序左右交替               |
| pending       | `boolean` | `false`           | 在末尾显示待加载项               |
| pendingText   | `string`  | `'加载中…'`       | 待加载文案                       |
| pendingIcon   | `string`  | `'loader-4-line'` | 待加载图标；加载图标使用旋转效果 |
| maxLabelWidth | `number`  | `120`             | 标签列最大宽度，非负 px          |
| customStyle   | `string`  | `''`              | 根节点附加样式                   |

### Events

无组件自定义事件。

### Slots

| 名称    | 说明              |
| ------- | ----------------- |
| default | TimelineItem 子项 |

## k-timeline-item API

### Props

| 属性        | 类型      | 默认值  | 说明                                      |
| ----------- | --------- | ------- | ----------------------------------------- |
| label       | `string`  | `''`    | 节点旁的时间/分组标签                     |
| title       | `string`  | `''`    | 标题文本                                  |
| description | `string`  | `''`    | 说明文案                                  |
| time        | `string`  | `''`    | 内容中的时间文案                          |
| status      | `string`  | `''`    | wait / process / finish / error           |
| color       | `string`  | `''`    | 语义色或实色                              |
| position    | `string`  | `''`    | 交替布局下的 left / right；空时按顺序决定 |
| icon        | `string`  | `''`    | 图标名称                                  |
| iconColor   | `string`  | `''`    | 节点图标前景，自定义背景时保持对比度      |
| showCircle  | `boolean` | `true`  | 显示默认圆点                              |
| disabled    | `boolean` | `false` | 禁用用户交互                              |
| order       | `number`  | 未指定  | 重排顺序；省略为注册顺序                  |
| last        | `boolean` | 未指定  | 省略自动判断末项；显式布尔覆盖            |
| customStyle | `string`  | `''`    | 根节点附加样式                            |

### Events

| 事件  | 参数（按顺序）           | 说明             |
| ----- | ------------------------ | ---------------- |
| click | `event: UniPointerEvent` | 启用项的指针点击 |

### Slots

| 名称    | 说明                   |
| ------- | ---------------------- |
| node    | 自定义节点内容         |
| default | 追加在标题/描述/时间后 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式timeline演示](../../../../pages-demo/timeline/timeline.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、左侧标签用法、不同状态、自定义圆点颜色、禁用效果、自定义图标/节点、交叉模式、复杂示例。
