# k-modal 对话框

用于需要用户确认的短内容，提供确认、取消及异步关闭拦截。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const show = ref(false)
const beforeClose = async (reason: string) => {
  if (reason === 'confirm') {
    /* 在此校验或保存；失败返回 false */
  }
  return true
}
</script>
<template>
  <k-button text="删除记录" @click="show = true" />
  <k-modal
    v-model:show="show"
    title="确认删除"
    content="删除后无法恢复"
    :before-close="beforeClose"
    confirm-type="danger"
  />
</template>
```

## 使用说明

beforeClose 接收 confirm / cancel / overlay，允许同步/异步返回。守卫仅调用一次，返回 false、异常或拒绝阻止关闭与成功动作事件。等待中显示确认加载并锁住关闭；confirmLoading 也锁住所有关闭动作。confirmDisabled 只禁用确认。

默认宽 320px，最大不超视口。自定义 footer 后由应用负责按钮行为。弹层生命周期、挂载和平台限制继承 [Popup](../k-popup/README.md)。

## API

### Props

| 属性                | 类型                 | 默认值      | 说明                                                                |
| ------------------- | -------------------- | ----------- | ------------------------------------------------------------------- |
| show                | `boolean`            | `false`     | 受控显隐状态                                                        |
| title               | `string`             | `''`        | 标题文本                                                            |
| content             | `string`             | `''`        | 正文文本                                                            |
| showCancelButton    | `boolean`            | `true`      | 显示取消按钮                                                        |
| showConfirmButton   | `boolean`            | `true`      | 显示确认按钮                                                        |
| confirmText         | `string`             | `'确定'`    | 确认按钮文案                                                        |
| cancelText          | `string`             | `'取消'`    | 取消按钮文案                                                        |
| confirmType         | `string`             | `'primary'` | 确认按钮语义类型，同 Button                                         |
| cancelType          | `string`             | `'default'` | 取消按钮语义类型，同 Button                                         |
| confirmDisabled     | `boolean`            | `false`     | 禁用确认按钮                                                        |
| confirmLoading      | `boolean`            | `false`     | 确认加载并锁住全部关闭动作                                          |
| closeOnClickOverlay | `boolean`            | `false`     | 点击遮罩请求关闭                                                    |
| beforeClose         | `BeforeCloseHandler` | 未指定      | (confirm / cancel / overlay) → boolean / void / null 或对应 Promise |
| duration            | `number`             | `300`       | 过渡时长，毫秒                                                      |
| overlayOpacity      | `number`             | `0.5`       | 遮罩透明度，范围 0–1                                                |
| width               | `string`             | `''`        | 缺省 320px，最大不超视口                                            |
| lazyRender          | `boolean`            | `true`      | 首次打开时挂载内容                                                  |
| destroyOnClose      | `boolean`            | `false`     | 关闭后销毁内容                                                      |
| zIndex              | `number`             | `0`         | 显式层级；0 使用自动层级                                            |

类型定义与值域以 [k-modal.uvue](../k-modal/k-modal.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件         | 参数（按顺序）   | 说明                         |
| ------------ | ---------------- | ---------------------------- |
| update:show  | `value: boolean` | 显隐状态更新请求             |
| open         | 无               | 开始打开                     |
| opened       | 无               | 打开过渡结束                 |
| close        | 无               | 开始关闭                     |
| closed       | 无               | 关闭过渡结束                 |
| confirm      | 无               | 守卫允许确认并请求关闭后派发 |
| cancel       | 无               | 守卫允许取消并请求关闭后派发 |
| clickOverlay | 无               | 点击遮罩时派发               |

### Slots

| 名称    | 说明             |
| ------- | ---------------- |
| title   | 替换标题         |
| default | 替换 content     |
| footer  | 替换全部底部操作 |

### 实例方法

| 方法    | 返回值 | 说明                   |
| ------- | ------ | ---------------------- |
| open()  | void   | 请求打开               |
| close() | void   | 外部关闭请求，绕过守卫 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式modal演示](../../../../pages-demo/modal/modal.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、状态用法、关闭拦截、组合链路、边界用法。
