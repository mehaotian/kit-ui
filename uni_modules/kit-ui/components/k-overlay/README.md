# k-overlay 遮罩

受控显示的全屏遮罩，适合与自定义浮层组合。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const show = ref(false)
</script>
<template>
  <k-button text="打开遮罩" @click="show = true" />
  <k-overlay :show="show" @click="show = false" />
</template>
```

## 使用说明

点击只发 click，不自行改变 show；应用决定是否关闭。插槽内容的业务点击可自行用 @click.stop 阻止冒泡。与 Popup/Modal 组合时优先使用它们的内置遮罩，避免重复覆盖。

## API

### Props

| 属性        | 类型      | 默认值  | 说明                 |
| ----------- | --------- | ------- | -------------------- |
| show        | `boolean` | `false` | 是否显示，受控属性   |
| opacity     | `number`  | `0.5`   | 遮罩透明度，限制 0–1 |
| zIndex      | `number`  | `2000`  | 遮罩层级             |
| duration    | `number`  | `300`   | 显隐过渡毫秒数       |
| customStyle | `string`  | `''`    | 根节点附加样式       |

### Events

| 事件   | 参数（按顺序） | 说明             |
| ------ | -------------- | ---------------- |
| click  | 无             | 点击遮罩空白区域 |
| open   | 无             | 开始打开         |
| opened | 无             | 打开过渡结束     |
| close  | 无             | 开始关闭         |
| closed | 无             | 关闭过渡结束     |

### Slots

| 名称    | 说明               |
| ------- | ------------------ |
| default | 遮罩上的自定义内容 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 实例方法

| 方法    | 返回值 | 说明                                         |
| ------- | ------ | -------------------------------------------- |
| open()  | void   | 保留原程序打开入口；外部 show 后续变化仍同步 |
| close() | void   | 保留原程序关闭入口                           |
