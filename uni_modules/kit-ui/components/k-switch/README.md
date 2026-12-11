# k-switch 开关

用于立即生效的二值切换，支持业务值映射。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const enabled = ref(false)
const status = ref<string | boolean | number>('off')
</script>
<template>
  <k-switch v-model="enabled" label="接收通知" />
  <k-switch
    v-model="status"
    active-value="on"
    inactive-value="off"
    label="服务状态"
  />
  <k-switch :model-value="true" loading label="保存中" />
</template>
```

## 使用说明

activeValue/inactiveValue 支持 boolean / string / number，按严格相等映射。loading 与 disabled 阻止切换；组件不发起请求，需要先确认的业务流程由应用处理。

## API

### Props

| 属性          | 类型          | 默认值     | 说明                     |
| ------------- | ------------- | ---------- | ------------------------ |
| modelValue    | `SwitchValue` | `false`    | 当前业务值               |
| activeValue   | `SwitchValue` | `true`     | 开启时的业务值           |
| inactiveValue | `SwitchValue` | `false`    | 关闭时的业务值           |
| disabled      | `boolean`     | `false`    | 禁用用户交互             |
| loading       | `boolean`     | `false`    | 显示加载并阻止切换       |
| size          | `ChoiceSize`  | `'medium'` | small / medium / large   |
| activeColor   | `string`      | `''`       | 激活颜色；空时使用主题   |
| inactiveColor | `string`      | `''`       | 未激活颜色；空时使用主题 |
| customStyle   | `string`      | `''`       | 根节点附加样式           |
| label         | `string`      | `'开关'`   | 开关可访问名称           |

类型定义与值域以 [k-switch.uvue](../k-switch/k-switch.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件              | 参数（按顺序）       | 说明               |
| ----------------- | -------------------- | ------------------ |
| update:modelValue | `value: SwitchValue` | v-model 值更新请求 |
| change            | `value: SwitchValue` | 用户操作成功改变值 |

### Slots

无插槽。

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式switch演示](../../../../pages-demo/switch/switch.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、不同尺寸、状态用法、边界用法、主题用法、事件处理。
