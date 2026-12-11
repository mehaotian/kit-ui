# k-checkbox 复选框

支持独立布尔选择、半选状态，或在 CheckboxGroup 中按 name 多选。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const accepted = ref(false)
const selected = ref<Array<string | number>>([0])
</script>
<template>
  <k-checkbox v-model="accepted" label="同意服务协议" />
  <k-checkbox indeterminate label="部分已选" />
  <k-checkbox-group v-model="selected" :max="2">
    <k-checkbox :name="0" label="选项 A" />
    <k-checkbox name="b" label="选项 B" />
    <k-checkbox name="c" label="选项 C" disabled />
  </k-checkbox-group>
</template>
```

## 使用说明

独立使用 modelValue 为布尔值；在组内由组值决定选中，name 必须唯一且严格区分数字 0 与字符串 '0'。组内越过 min/max、禁用或标签禁用时不会修改值或重复发 change。indeterminate 仅用于半选显示，不自动推导子项状态。

## API

### Props

| 属性          | 类型                       | 默认值     | 说明                                   |
| ------------- | -------------------------- | ---------- | -------------------------------------- |
| name          | `ChoiceValue`              | `''`       | 组内唯一标识，string / number          |
| label         | `string`                   | `''`       | 标签文本                               |
| disabled      | `boolean`                  | `false`    | 禁用用户交互                           |
| labelDisabled | `boolean`                  | `false`    | 点击标签不切换，图形选择区域仍可操作   |
| modelValue    | `boolean`                  | `false`    | 独立使用的布尔选中值                   |
| indeterminate | `boolean`                  | `false`    | 半选显示                               |
| size          | `ChoiceSize \| ''`         | `''`       | 空时继承组尺寸；small / medium / large |
| shape         | `'square' \| 'round'`      | `'square'` | square / round                         |
| iconPlacement | `'left' \| 'right'`        | `'left'`   | left / right                           |
| fillMode      | `'solid' \| 'inset' \| ''` | `''`       | 空时继承组；solid / inset              |
| customStyle   | `string`                   | `''`       | 根节点附加样式                         |

类型定义与值域以 [k-checkbox.uvue](../k-checkbox/k-checkbox.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件              | 参数（按顺序）                        | 说明                                    |
| ----------------- | ------------------------------------- | --------------------------------------- |
| update:modelValue | `value: boolean`                      | v-model 值更新请求                      |
| change            | `name: ChoiceValue, checked: boolean` | 本项成功切换后，参数为 name、选中布尔值 |

### Slots

| 名称    | 说明         |
| ------- | ------------ |
| default | 替换标签内容 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式checkbox演示](../../../../pages-demo/checkbox/checkbox.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、不同尺寸、垂直排列、填充形态、状态用法、边界用法、主题用法、事件处理。
