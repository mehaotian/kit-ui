# k-checkbox-group 复选框组

统一多选值、数量边界、布局和子项外观。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const values = ref<Array<string | number>>(['a'])
</script>
<template>
  <k-checkbox-group v-model="values" direction="vertical" :min="1" :max="2">
    <k-checkbox name="a" label="阅读" />
    <k-checkbox name="b" label="运动" />
    <k-checkbox name="c" label="音乐" />
  </k-checkbox-group>
</template>
```

## 使用说明

使用标准数组，不要序列化字符串。禁用状态与 FormItem 上下文合并。min/max 约束用户交互，不会擅自改写应用传入的数组。

## API

### Props

| 属性        | 类型                         | 默认值         | 说明                                       |
| ----------- | ---------------------------- | -------------- | ------------------------------------------ |
| modelValue  | `ChoiceValue[]`              | `[]`           | 选中的 name 数组，string / number 严格区分 |
| disabled    | `boolean`                    | `false`        | 禁用用户交互                               |
| direction   | `'horizontal' \| 'vertical'` | `'horizontal'` | horizontal / vertical                      |
| size        | `ChoiceSize`                 | `'medium'`     | small / medium / large                     |
| fillMode    | `'solid' \| 'inset'`         | `'solid'`      | solid / inset                              |
| min         | `number`                     | `0`            | 最少选择数，非负整数                       |
| max         | `number`                     | `-1`           | 最多选择数；-1 不限制                      |
| customStyle | `string`                     | `''`           | 根节点附加样式                             |

类型定义与值域以 [k-checkbox-group.uvue](../k-checkbox-group/k-checkbox-group.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件              | 参数（按顺序）         | 说明               |
| ----------------- | ---------------------- | ------------------ |
| update:modelValue | `value: ChoiceValue[]` | v-model 值更新请求 |
| change            | `value: ChoiceValue[]` | 用户操作成功改变值 |

### Slots

| 名称    | 说明          |
| ------- | ------------- |
| default | Checkbox 子项 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式checkbox演示](../../../../pages-demo/checkbox/checkbox.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、不同尺寸、垂直排列、填充形态、状态用法、边界用法、主题用法、事件处理。
