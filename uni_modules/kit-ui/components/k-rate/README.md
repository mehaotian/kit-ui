# k-rate 评分

支持整星、半星、只读展示和可选分值。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const score = ref(3.5)
</script>
<template>
  <k-rate v-model="score" allow-half show-score label="服务评分" />
  <k-rate :model-value="4" readonly />
  <k-rate :count="10" size="small" />
</template>
```

## 使用说明

点击当前分值可清零；readonly 保留展示外观并阻止编辑，disabled 同时显示禁用状态。count 限制为 1–100 的整数。正常选择只派发一次 update/change，并通知 FormItem 校验。

## API

### Props

| 属性          | 类型      | 默认值             | 说明                     |
| ------------- | --------- | ------------------ | ------------------------ |
| modelValue    | `number`  | `0`                | v-model 当前值           |
| count         | `number`  | `5`                | 星数，有限整数 1–100     |
| allowHalf     | `boolean` | `false`            | 启用半星选择             |
| disabled      | `boolean` | `false`            | 禁用用户交互             |
| readonly      | `boolean` | `false`            | 只读展示                 |
| size          | `string`  | `'medium'`         | small / medium / large   |
| activeColor   | `string`  | `''`               | 选中星颜色；空时使用主题 |
| inactiveColor | `string`  | `''`               | 未选中颜色；空时使用主题 |
| icon          | `string`  | `'star-fill'`      | 整星图标                 |
| voidIcon      | `string`  | `'star-line'`      | 空星图标                 |
| halfIcon      | `string`  | `'star-half-fill'` | 只读半星图标             |
| showScore     | `boolean` | `false`            | 显示当前分值             |
| customStyle   | `string`  | `''`               | 根节点附加样式           |
| label         | `string`  | `'评分'`           | 评分区域可访问名称       |

### Events

| 事件              | 参数（按顺序）  | 说明               |
| ----------------- | --------------- | ------------------ |
| update:modelValue | `value: number` | v-model 值更新请求 |
| change            | `value: number` | 用户操作成功改变值 |

### Slots

无插槽。

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式rate演示](../../../../pages-demo/rate/rate.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、半星、状态用法、边界用法、表单联动、主题用法、事件处理。
