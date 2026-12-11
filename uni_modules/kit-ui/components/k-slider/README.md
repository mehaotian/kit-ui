# k-slider 滑块

支持单值原生滑块和双值范围选择，数值按范围与步长规范化。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const value = ref(30)
const range = ref<[number, number]>([20, 80])
</script>
<template>
  <k-slider v-model="value" :step="5" show-value label="音量" />
  <k-slider
    v-model="range"
    range
    :min="0"
    :max="100"
    :step="5"
    label="价格范围"
  />
  <k-slider :model-value="50" disabled />
</template>
```

## 使用说明

单值模式使用原生 slider；range 模式接受 [start,end]，保持有序边界。step 必须为正并满足宿主对 min/max 区间的约束，建议使其整除 max-min。非法数值被收敛到有效边界。

拖动时 changing 与 update:modelValue 提供即时值；交互结束时 change 提供最终值。范围拖动被取消、页面隐藏或卸载时清理监听与在途测量。容器在非窗口事件下改变尺寸时可调用 syncLayout。

## API

### Props

| 属性          | 类型                 | 默认值     | 说明                                     |
| ------------- | -------------------- | ---------- | ---------------------------------------- |
| modelValue    | `number \| number[]` | `0`        | 单值 number；range 时为 [number, number] |
| min           | `number`             | `0`        | 最小值                                   |
| max           | `number`             | `100`      | 最大值                                   |
| step          | `number`             | `1`        | 正步长                                   |
| disabled      | `boolean`            | `false`    | 禁用用户交互                             |
| range         | `boolean`            | `false`    | 双值范围模式                             |
| showValue     | `boolean`            | `false`    | 显示当前值                               |
| size          | `string`             | `'medium'` | small / medium / large                   |
| activeColor   | `string`             | `''`       | 激活颜色；空时使用主题                   |
| inactiveColor | `string`             | `''`       | 未激活颜色；空时使用主题                 |
| blockSize     | `number`             | `0`        | 滑块尺寸；0 使用默认尺寸                 |
| blockColor    | `string`             | `''`       | 滑块色；空时使用主题                     |
| barHeight     | `number`             | `0`        | 仅自定义范围轨道高度；0 使用尺寸默认值   |
| customStyle   | `string`             | `''`       | 根节点附加样式                           |
| label         | `string`             | `'滑块'`   | 滑块可访问名称                           |
| name          | `string`             | `''`       | 单值原生 form 的数值字段名称             |

### Events

| 事件              | 参数（按顺序）                      | 说明               |
| ----------------- | ----------------------------------- | ------------------ |
| update:modelValue | `value: number \| SliderRangeValue` | v-model 值更新请求 |
| change            | `value: number \| SliderRangeValue` | 交互完成后的最终值 |
| changing          | `value: number \| SliderRangeValue` | 拖动中的值         |

### Slots

无插槽。

### 实例方法

| 方法         | 返回值 | 说明                 |
| ------------ | ------ | -------------------- |
| syncLayout() | void   | 重新测量范围滑块容器 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式slider演示](../../../../pages-demo/slider/slider.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、范围双滑块、白底对比、步进与范围、状态用法、边界用法、表单联动、主题用法、事件处理。

Web 单值与范围复用同一轨道、滑块和键鼠交互；设置 name 时仅增加隐藏的原生 slider 以保留 form 数值收集。App/小程序单值仍使用原生 slider，需在对应端集中验证外观。
