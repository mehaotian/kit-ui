# k-textarea 多行输入

基于原生 textarea 的多行编辑，复用 Input 的输入、清除和字段校验语义。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const content = ref('')
</script>
<template>
  <k-textarea
    v-model="content"
    label="备注"
    placeholder="请输入备注"
    clearable
    :maxlength="200"
    show-word-limit
  />
  <k-textarea v-model="content" auto-height />
  <k-textarea model-value="只读说明" readonly />
</template>
```

## 使用说明

输入派发 update:modelValue/input；失焦且值发生变化时只派发一次 change，再触发 blur 校验。清除时派发更新/input/clear，change 的时机与 Input 一致。readonly 是可选择文本，不获取编辑焦点/键盘，不承诺原生 form 收集。

height 优先于尺寸默认高度；autoHeight 使用宿主原生 auto-height。中文输入法、原生键盘、光标和自动高度等平台差异见集中验收记录。

## API

### Props

| 属性           | 类型                             | 默认值     | 说明                                                          |
| -------------- | -------------------------------- | ---------- | ------------------------------------------------------------- |
| modelValue     | `string`                         | `''`       | v-model 当前值                                                |
| placeholder    | `string`                         | `''`       | 输入占位文案                                                  |
| disabled       | `boolean`                        | `false`    | 禁用用户交互                                                  |
| readonly       | `boolean`                        | `false`    | 只读文本展示                                                  |
| clearable      | `boolean`                        | `false`    | 显示清除按钮                                                  |
| clearTrigger   | `'focus' \| 'always'`            | `'focus'`  | focus / always                                                |
| maxlength      | `number`                         | `-1`       | 非负整数长度限制；0 有效，负数/非法值不限制                   |
| size           | `'small' \| 'medium' \| 'large'` | `'medium'` | small / medium / large                                        |
| height         | `string`                         | `''`       | 显式高度；缺省按 small / medium / large 使用 80 / 120 / 160px |
| error          | `boolean`                        | `false`    | 错误状态                                                      |
| errorMessage   | `string`                         | `''`       | 错误提示文案                                                  |
| border         | `boolean`                        | `true`     | 显示边框                                                      |
| round          | `boolean`                        | `false`    | 使用大圆角                                                    |
| autoHeight     | `boolean`                        | `false`    | 原生自动高度                                                  |
| showWordLimit  | `boolean`                        | `false`    | maxlength >= 0 时显示字符计数                                 |
| confirmType    | `string`                         | `'return'` | 原生键盘确认键类型                                            |
| confirmHold    | `boolean`                        | `false`    | 确认后保留键盘                                                |
| showConfirmBar | `boolean`                        | `true`     | 显示键盘上方完成栏，按平台支持                                |
| holdKeyboard   | `boolean`                        | `false`    | 点击页面其他位置是否保持键盘，按平台支持                      |
| inputAlign     | `'left' \| 'center' \| 'right'`  | `'left'`   | left / center / right                                         |
| customStyle    | `string`                         | `''`       | 根节点附加样式                                                |
| name           | `string`                         | `''`       | 业务标识                                                      |
| label          | `string`                         | `''`       | 标签文本                                                      |
| adjustPosition | `boolean`                        | `true`     | 键盘弹起时调整位置，按平台支持                                |
| cursorSpacing  | `number`                         | `0`        | 光标与键盘距离，px                                            |

### Events

| 事件              | 参数（按顺序）                                                     | 说明               |
| ----------------- | ------------------------------------------------------------------ | ------------------ |
| update:modelValue | `value: string`                                                    | v-model 值更新请求 |
| input             | `value: string`                                                    | 实际输入值改变     |
| change            | `value: string`                                                    | 失焦时提交已改变值 |
| focus             | `value: string`                                                    | 获取焦点           |
| blur              | `value: string`                                                    | 失去焦点           |
| clear             | 无                                                                 | 非空值成功清除     |
| confirm           | `value: string`                                                    | 键盘确认           |
| linechange        | `detail: { height: number; heightRpx: number; lineCount: number }` | 原生行高/行数变化  |

### Slots

无插槽。

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式textarea演示](../../../../pages-demo/textarea/textarea.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、不同尺寸、自动增高、固定高度、清除功能、状态用法、边界用法、主题用法、事件处理。
