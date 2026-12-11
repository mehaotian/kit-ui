# k-list 列表状态容器

组织加载、错误、空态、内容与分页底部；不负责滚动、请求或虚拟化。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const loading = ref(false)
const rows = ref(['账户设置', '通用设置'])
const loadingMore = ref(false)
const finished = ref(false)
const load = async () => {
  if (loadingMore.value || finished.value) return
  loadingMore.value = true
  try {
    /* 请求并追加数据 */ finished.value = true
  } finally {
    loadingMore.value = false
  }
}
</script>
<template>
  <k-list
    :loading="loading"
    :empty="rows.length === 0"
    :loading-more="loadingMore"
    :finished="finished"
    @load-more="load"
    @load-more-retry="load"
  >
    <k-cell v-for="row in rows" :key="row" :title="row" />
  </k-list>
</template>
```

## 使用说明

状态优先级 loading > error > empty > 内容。状态页不显示分页底部；默认错误按钮发 retry，自定义 error 插槽自行处理操作。default 直接承载内容，Cell 自动管理末项底线。

分页从未开始时默认 finished=true，不显示“没有更多了”；首次 finished=false/loadingMore/loadMoreError 会标记分页会话，完成后保留结束提示。hideFinishedFooter 可隐藏结束提示。footer 插槽替换全部内置加载更多。loadMoreTexts 对象中非空字段优先于独立文案属性，再回退默认文案。

触底由外部滚动容器触发同一业务加载方法，并自行防止并发。大数据列表需另行选择虚拟列表方案，List 不承诺虚拟化。

## API

### Props

| 属性                | 类型                | 默认值                 | 说明                                                       |
| ------------------- | ------------------- | ---------------------- | ---------------------------------------------------------- |
| loading             | `boolean`           | `false`                | 初次/全量加载态                                            |
| finished            | `boolean`           | `true`                 | 分页是否结束；默认 true 表示未开启分页                     |
| error               | `boolean`           | `false`                | 错误状态                                                   |
| empty               | `boolean`           | `false`                | 明确空态，由应用依据数据设置                               |
| emptyText           | `string`            | `'暂无数据'`           | 空态文案                                                   |
| emptyIcon           | `string`            | `'inbox-line'`         | 空态图标                                                   |
| errorText           | `string`            | `'加载失败，请重试'`   | 错误提示                                                   |
| loadingText         | `string`            | `'加载中...'`          | 加载中提示                                                 |
| loadingMore         | `boolean`           | `false`                | 分页加载中，不替换已有内容                                 |
| loadMoreError       | `boolean`           | `false`                | 分页失败，不替换已有内容                                   |
| finishedText        | `string`            | `'没有更多了'`         | 分页结束提示                                               |
| loadMoreLoadingText | `string`            | `'加载中...'`          | 分页加载文案                                               |
| loadMoreErrorText   | `string`            | `'加载失败，点击重试'` | 分页错误文案                                               |
| loadMoreIdleText    | `string`            | `'点击加载更多'`       | 分页空闲文案                                               |
| loadMoreTexts       | `ListLoadMoreTexts` | 未指定                 | 标准对象，字段 loadingText/finishedText/errorText/idleText |
| hideFinishedFooter  | `boolean`           | `false`                | 分页完成后隐藏结束提示                                     |
| customStyle         | `string`            | `''`                   | 根节点附加样式                                             |

类型定义与值域以 [k-list.uvue](../k-list/k-list.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件          | 参数（按顺序） | 说明             |
| ------------- | -------------- | ---------------- |
| retry         | 无             | 默认错误按钮重试 |
| loadMore      | 无             | 点击加载更多     |
| loadMoreRetry | 无             | 分页错误重试     |

### Slots

| 名称         | 说明                         |
| ------------ | ---------------------------- |
| loading      | 替换加载状态                 |
| error        | 替换错误状态，操作由插槽负责 |
| empty        | 替换空状态                   |
| empty-action | 默认 Empty 下的操作          |
| default      | 列表内容                     |
| footer       | 替换内置分页底部             |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式list演示](../../../../pages-demo/list/list.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：相关组件、基础用法、cell自定义slot、业务自定义块、完整链路、容器三态、自定义loading、自定义error、自定义empty、empty-action、分页load-more、loadMoreTexts对象、hideFinishedFooter、自定义footer、分组列表、长内容、动态删项、边界用法。
