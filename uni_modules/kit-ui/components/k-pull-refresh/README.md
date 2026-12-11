# k-pull-refresh 下拉刷新

封装原生 scroll-view 刷新状态与触底通知，业务请求由应用处理。当前仍为实验能力，原生刷新一致性待集中验收。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const loading = ref(false)
const refresh = async () => {
  try {
    /* 请求并替换列表数据 */
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <view style="height: 400px">
    <k-pull-refresh v-model:loading="loading" @refresh="refresh">
      <k-cell title="列表内容" />
    </k-pull-refresh>
  </view>
</template>
```

## 使用说明

给刷新区域提供明确高度或可用 flex 高度。原生刷新开始先更新 loading=true，再发 refresh；请求完成设置 loading=false，或通过 ref.finishRefresh() 结束。重复 finish 不重复触发完成态；外部初始 loading=true 可以显示刷新中，但不伪造 refresh 请求。

completeText 为空或 completeDuration=0 时直接收起，否则短暂显示完成提示。页面隐藏清除完成提示计时，业务刷新状态仍由应用管理。disabled 阻止新手势，不取消应用中的请求。自定义 refresher 只提供内容，组件保留 scroll-view 的直属原生 refresher 节点。

这是源码迁移与 Web 检查阶段，历史 App/小程序 refresher-triggered 同步、完成态闪烁等问题尚未关闭；不以本轮 Web 编译代表原生刷新已验收。

## API

### Props

| 属性             | 类型               | 默认值        | 说明                                  |
| ---------------- | ------------------ | ------------- | ------------------------------------- |
| loading          | `boolean`          | `false`       | 刷新状态，使用 v-model:loading        |
| disabled         | `boolean`          | `false`       | 禁用用户交互                          |
| threshold        | `string \| number` | `45`          | 触发距离 px；数字或数字字符串，最小 1 |
| lowerThreshold   | `string \| number` | `50`          | 触底距离 px；数字或数字字符串         |
| pullingText      | `string`           | `'下拉刷新'`  | 下拉过程提示                          |
| loosingText      | `string`           | `'释放刷新'`  | 达到触发阈值后的文案                  |
| loadingText      | `string`           | `'刷新中...'` | 加载中提示                            |
| completeText     | `string`           | `'刷新成功'`  | 刷新完成提示；空字符串不显示          |
| completeDuration | `string \| number` | `600`         | 完成提示毫秒数，0 直接收起            |
| customStyle      | `string`           | `''`          | scroll-view 根样式                    |

### Events

| 事件           | 参数（按顺序）   | 说明                           |
| -------------- | ---------------- | ------------------------------ |
| update:loading | `value: boolean` | 刷新状态更新请求               |
| refresh        | 无               | 原生刷新开始；应用发请求       |
| scrolltolower  | 无               | 原生滚动触底，应用决定是否加载 |

### Slots

| 名称      | 说明                                                                                     |
| --------- | ---------------------------------------------------------------------------------------- |
| default   | 滚动内容                                                                                 |
| refresher | 自定义刷新头，参数 { status, distance }；status 为 idle/pulling/loosing/loading/complete |

### 实例方法

| 方法            | 返回值 | 说明                             |
| --------------- | ------ | -------------------------------- |
| finishRefresh() | void   | 结束当前刷新并请求 loading=false |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式pull-refresh演示](../../../../pages-demo/pull-refresh/pull-refresh.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。
