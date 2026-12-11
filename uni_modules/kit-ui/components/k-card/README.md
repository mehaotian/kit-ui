# k-card 卡片

组合标题、副标题、内容和可选页脚的通用容器。

## 基础用法

```vue
<template>
  <k-card title="账户信息" subtitle="最近更新" shadow>
    <k-text text="卡片内容" />
    <template #footer><k-button text="查看详情" plain /></template>
  </k-card>
  <k-card title="可点击卡片" clickable label="打开项目详情" />
</template>
```

## 使用说明

header 插槽替换标题区域；footer 仅在插槽存在时创建。clickable 才启用卡片激活，disabled 阻止事件。交互卡片里的按钮/链接避免重复触发行激活，复杂交互优先由内部控件承担。

## API

### Props

| 属性        | 类型      | 默认值     | 说明                          |
| ----------- | --------- | ---------- | ----------------------------- |
| title       | `string`  | `''`       | 标题文本                      |
| subtitle    | `string`  | `''`       | 副标题文本                    |
| bordered    | `boolean` | `true`     | 显示卡片边框                  |
| shadow      | `boolean` | `false`    | 显示可选阴影                  |
| radius      | `string`  | `'medium'` | small / medium / large / none |
| padding     | `string`  | `'medium'` | small / medium / large / none |
| clickable   | `boolean` | `false`    | 启用点击/键盘激活             |
| disabled    | `boolean` | `false`    | 禁用用户交互                  |
| customStyle | `string`  | `''`       | 根节点附加样式                |
| label       | `string`  | `''`       | 可点击卡片的可访问名称        |

### Events

| 事件  | 参数（按顺序） | 说明         |
| ----- | -------------- | ------------ |
| click | 无             | 启用状态激活 |

### Slots

| 名称    | 说明             |
| ------- | ---------------- |
| header  | 替换标题与副标题 |
| default | 卡片主体         |
| footer  | 底部内容         |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式card演示](../../../../pages-demo/card/card.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、带副标题、阴影效果、无边框、圆角变体、内边距变体、可点击、禁用状态、自定义头部、底部操作、复杂内容、常用布局。
