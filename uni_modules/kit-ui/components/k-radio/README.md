# k-radio 单选框

独立使用时为布尔控件，组内按 name 选择唯一值。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const value = ref<string | number>(0)
</script>
<template>
  <k-radio-group v-model="value">
    <k-radio :name="0" label="标准配送" />
    <k-radio name="express" label="快速配送" />
    <k-radio name="disabled" label="暂不可选" disabled />
  </k-radio-group>
</template>
```

## 使用说明

name 唯一，数字与字符串严格区分。组内重复点击当前选项不重复派发更新。独立使用 modelValue 为布尔值；需要相互排斥的单选应使用 RadioGroup。

## API

### Props

| 属性          | 类型                      | 默认值  | 说明                               |
| ------------- | ------------------------- | ------- | ---------------------------------- |
| name          | `ChoiceValue`             | `''`    | 组内唯一标识                       |
| label         | `string`                  | `''`    | 标签文本                           |
| disabled      | `boolean`                 | `false` | 禁用用户交互                       |
| labelDisabled | `boolean`                 | `false` | 点击标签不切换，选择区域仍可操作   |
| modelValue    | `boolean`                 | `false` | 独立使用的布尔选中值               |
| size          | `ChoiceSize \| ''`        | `''`    | 空时继承组；small / medium / large |
| shape         | `'dot' \| 'button' \| ''` | `''`    | 空时继承组；dot / button           |
| iconPlacement | `'left' \| 'right' \| ''` | `''`    | 空时继承组；left / right           |
| customStyle   | `string`                  | `''`    | 根节点附加样式                     |

类型定义与值域以 [k-radio.uvue](../k-radio/k-radio.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件              | 参数（按顺序）      | 说明                  |
| ----------------- | ------------------- | --------------------- |
| update:modelValue | `value: boolean`    | v-model 值更新请求    |
| change            | `name: ChoiceValue` | 选中本项，参数为 name |

### Slots

| 名称    | 说明         |
| ------- | ------------ |
| default | 替换标签内容 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式radio演示](../../../../pages-demo/radio/radio.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、不同尺寸、垂直排列、按钮形态、状态用法、边界用法、主题用法、事件处理。
