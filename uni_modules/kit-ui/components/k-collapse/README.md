# k-collapse 折叠面板

Collapse 管理成组展开状态，CollapseItem 承载标题和可折叠内容；也可独立使用 Item。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const names = ref<Array<string | number>>([0])
const active = ref<string | number>('intro')
const expanded = ref(false)
</script>
<template>
  <k-collapse v-model="names">
    <k-collapse-item :name="0" title="数字标识 0"
      ><k-text text="可同时展开多个"
    /></k-collapse-item>
    <k-collapse-item name="details" title="详细信息"
      ><k-text text="详细内容"
    /></k-collapse-item>
  </k-collapse>
  <k-collapse v-model="active" accordion
    ><k-collapse-item name="intro" title="介绍"
      ><k-text text="手风琴内容" /></k-collapse-item
  ></k-collapse>
  <k-collapse-item
    v-model:expanded="expanded"
    title="独立面板"
    icon-position="left"
    ><k-text text="独立控制展开"
  /></k-collapse-item>
</template>
```

## 使用说明

非手风琴 modelValue 为 name 数组，手风琴为单个 name，空字符串代表无展开项；数字 0 有效。name 未指定时使用当前注册索引，推荐唯一显式 name，重排时传 order。提供组 v-model 时展开由组值控制；无 v-model 的非手风琴组保留 Item.expanded 初始化和更新。

不传 v-model 时使用内部状态；独立 Item 的 expanded 用作初始展开值，仍可点击切换；外部值变化会同步，也支持 v-model:expanded。disabled 只阻止用户操作，外部仍可改变展开值。展开完成后高度恢复 auto，内容可以动态增长；关闭/快速切换/卸载会取消旧测量与动画任务。

旧文档错误地给 Collapse 容器传 title/expanded 等 Item 属性，现已纠正；组 change 保留原形状：手风琴 detail={name,index,expanded}；多选 detail=[{name,index}]。完整受控值通过 update:modelValue 获取。

## API

### Props

| 属性       | 类型            | 默认值  | 说明                                             |
| ---------- | --------------- | ------- | ------------------------------------------------ |
| modelValue | `CollapseValue` | 未指定  | 非手风琴为 name[]；手风琴为 name；空字符串无展开 |
| accordion  | `boolean`       | `false` | 仅允许一个展开项                                 |
| disabled   | `boolean`       | `false` | 禁用所有子项的用户切换                           |

类型定义与值域以 [k-collapse.uvue](../k-collapse/k-collapse.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件              | 参数（按顺序）                                     | 说明                                              |
| ----------------- | -------------------------------------------------- | ------------------------------------------------- |
| update:modelValue | `value: CollapseValue`                             | v-model 值更新请求                                |
| change            | `event: { detail: object \| Array<{name,index}> }` | 一次用户切换后派发；保留原手风琴对象/多选数组形状 |

### Slots

| 名称    | 说明              |
| ------- | ----------------- |
| default | CollapseItem 子项 |

## k-collapse-item API

### Props

| 属性         | 类型           | 默认值                | 说明                                                   |
| ------------ | -------------- | --------------------- | ------------------------------------------------------ |
| title        | `string`       | `''`                  | 标题文本                                               |
| name         | `CollapseName` | `''`                  | 组内唯一名称，空时使用当前索引                         |
| expanded     | `boolean`      | 未指定                | 独立 Item 初始展开并响应外部变化，组内由 Collapse 控制 |
| disabled     | `boolean`      | `false`               | 禁用用户交互                                           |
| border       | `boolean`      | `true`                | 显示项底线；组内最后一项隐藏                           |
| expandIcon   | `string`       | `'arrow-down-s-line'` | 展开图标；空隐藏                                       |
| iconPosition | `string`       | `'right'`             | left / right                                           |
| duration     | `number`       | `300`                 | 高度/图标过渡毫秒数，0 关闭，最大 2000                 |
| order        | `number`       | 未指定                | 动态重排顺序                                           |
| customStyle  | `string`       | `''`                  | 根节点附加样式                                         |

类型定义与值域以 [k-collapse-item.uvue](../k-collapse-item/k-collapse-item.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件            | 参数（按顺序）                                                 | 说明                                       |
| --------------- | -------------------------------------------------------------- | ------------------------------------------ |
| update:expanded | `value: boolean`                                               | 独立展开更新；组内可用于观察，不能覆盖组值 |
| change          | `event: { detail: { name: CollapseName; expanded: boolean } }` | 用户切换请求，detail={name,expanded}       |
| click           | `event: UniPointerEvent \| UniKeyEvent`                        | 启用标题被激活                             |

### Slots

| 名称    | 说明                                     |
| ------- | ---------------------------------------- |
| title   | 替换标题；仅非交互展示内容，避免嵌套操作 |
| icon    | 替换展开图标，随展开状态旋转             |
| default | 折叠内容                                 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式collapse演示](../../../../pages-demo/collapse/collapse.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、默认展开、禁用状态、自定义图标位置、自定义标题、手风琴模式。
