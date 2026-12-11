# k-load-more 加载更多

展示分页底部状态，并通知用户点击加载或重试；不负责请求或滚动监听。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const loading = ref(false)
const finished = ref(false)
const error = ref(false)
const load = async () => {
  loading.value = true
  try {
    /* 请求下一页，最后一页设置 finished=true */
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <k-load-more
    :loading="loading"
    :finished="finished"
    :error="error"
    @load="load"
    @retry="load"
  />
</template>
```

## 使用说明

状态优先级为 loading > error > finished > idle。仅 idle 可派发 load，error 可派发 retry；loading/finished 不发交互事件。滚动触底加载由页面或 PullRefresh 通知应用。

## API

### Props

| 属性         | 类型      | 默认值                 | 说明           |
| ------------ | --------- | ---------------------- | -------------- |
| loading      | `boolean` | `false`                | 加载状态       |
| finished     | `boolean` | `false`                | 分页是否结束   |
| error        | `boolean` | `false`                | 错误状态       |
| loadingText  | `string`  | `'加载中…'`            | 加载中提示     |
| finishedText | `string`  | `'没有更多了'`         | 分页结束提示   |
| errorText    | `string`  | `'加载失败，点击重试'` | 错误提示       |
| idleText     | `string`  | `'点击加载更多'`       | 空闲提示       |
| customStyle  | `string`  | `''`                   | 根节点附加样式 |

### Events

| 事件  | 参数（按顺序） | 说明             |
| ----- | -------------- | ---------------- |
| load  | 无             | 空闲状态点击加载 |
| retry | 无             | 错误状态点击重试 |

### Slots

无插槽。

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式load-more演示](../../../../pages-demo/load-more/load-more.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：状态切换、自定义文案、k-list联动、边界用法。
