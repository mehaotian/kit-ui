# k-radio-group 单选框组

管理唯一选中值，统一布局、尺寸、图形与禁用状态。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const value = ref('a')
</script>
<template>
  <k-radio-group v-model="value" direction="vertical" shape="button">
    <k-radio name="a" label="选项 A" />
    <k-radio name="b" label="选项 B" />
  </k-radio-group>
</template>
```

## 使用说明

modelValue 为 string / number，0 是有效值；按严格相等匹配。禁用状态与字段上下文合并。

## API

### Props

| 属性          | 类型                         | 默认值         | 说明                   |
| ------------- | ---------------------------- | -------------- | ---------------------- |
| modelValue    | `ChoiceValue`                | `''`           | 选中的子项 name        |
| disabled      | `boolean`                    | `false`        | 禁用用户交互           |
| direction     | `'horizontal' \| 'vertical'` | `'horizontal'` | horizontal / vertical  |
| size          | `ChoiceSize`                 | `'medium'`     | small / medium / large |
| shape         | `'dot' \| 'button'`          | `'dot'`        | dot / button           |
| iconPlacement | `'left' \| 'right'`          | `'left'`       | left / right           |
| customStyle   | `string`                     | `''`           | 根节点附加样式         |

类型定义与值域以 [k-radio-group.uvue](../k-radio-group/k-radio-group.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件              | 参数（按顺序）       | 说明               |
| ----------------- | -------------------- | ------------------ |
| update:modelValue | `value: ChoiceValue` | v-model 值更新请求 |
| change            | `value: ChoiceValue` | 用户操作成功改变值 |

### Slots

| 名称    | 说明       |
| ------- | ---------- |
| default | Radio 子项 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式radio演示](../../../../pages-demo/radio/radio.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、不同尺寸、垂直排列、按钮形态、状态用法、边界用法、主题用法、事件处理。
