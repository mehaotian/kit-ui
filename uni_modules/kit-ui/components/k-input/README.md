# k-input 输入框

基于原生 input 的单行编辑，支持清除、密码显隐、前后缀与表单字段状态。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const name = ref('')
const password = ref('')
</script>
<template>
  <k-input
    v-model="name"
    label="姓名"
    placeholder="请输入姓名"
    clearable
    :maxlength="20"
    show-word-limit
  />
  <k-input v-model="password" type="password" show-password label="密码" />
  <k-input model-value="可选择的只读内容" readonly />
  <k-input error error-message="请检查内容"
    ><template #prefix><k-icon name="search-line" /></template
  ></k-input>
</template>
```

## 使用说明

输入实际改变时依次派发 update:modelValue、input，并在父 v-model 更新后触发一次 FormItem change 校验。change 表示本次编辑提交：失焦时，最终值不同于编辑起始值才派发；外部替换值不触发输入事件。blur 另外触发字段 blur 校验。

清除仅对非空且可编辑内容生效，派发更新/input/clear；未聚焦的 always 清除立即提交 change。readonly 使用可选择 text 呈现，不获取输入焦点/键盘，不承诺原生 form 收集；密码只读使用不可选择掩码。disabled 与表单上下文禁用合并。

## API

### Props

| 属性           | 类型                            | 默认值     | 说明                                              |
| -------------- | ------------------------------- | ---------- | ------------------------------------------------- |
| modelValue     | `string`                        | `''`       | v-model 当前值                                    |
| type           | `string`                        | `'text'`   | 原生输入类型；password 通过原生 password 属性实现 |
| placeholder    | `string`                        | `''`       | 输入占位文案                                      |
| disabled       | `boolean`                       | `false`    | 禁用用户交互                                      |
| readonly       | `boolean`                       | `false`    | 只读文本展示，与禁用区分                          |
| clearable      | `boolean`                       | `false`    | 显示清除按钮                                      |
| clearTrigger   | `'focus' \| 'always'`           | `'focus'`  | focus / always；focus 时保留清除按钮布局          |
| showPassword   | `boolean`                       | `false`    | 密码类型启用显隐切换                              |
| maxlength      | `number`                        | `-1`       | 非负整数限制长度，0 有效；负数/非法值不限制       |
| size           | `InputSize`                     | `'medium'` | small / medium / large，高度 36 / 44 / 52px       |
| error          | `boolean`                       | `false`    | 错误状态                                          |
| errorMessage   | `string`                        | `''`       | error 为 true 时显示实例错误提示                  |
| prefixIcon     | `string`                        | `''`       | 前缀装饰图标                                      |
| suffixIcon     | `string`                        | `''`       | 后缀装饰图标                                      |
| border         | `boolean`                       | `true`     | 显示边框                                          |
| round          | `boolean`                       | `false`    | 使用大圆角                                        |
| confirmType    | `string`                        | `'done'`   | 原生键盘确认键类型                                |
| showWordLimit  | `boolean`                       | `false`    | maxlength >= 0 时显示 UTF-16 字符串计数           |
| inputAlign     | `'left' \| 'center' \| 'right'` | `'left'`   | left / center / right                             |
| customStyle    | `string`                        | `''`       | 输入本体或装饰行的样式                            |
| name           | `string`                        | `''`       | 原生表单字段名                                    |
| label          | `string`                        | `''`       | 可访问名称，回退 name/placeholder                 |
| adjustPosition | `boolean`                       | `true`     | 键盘弹起时调整位置，按平台支持                    |

类型定义与值域以 [k-input.uvue](../k-input/k-input.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件              | 参数（按顺序）  | 说明                 |
| ----------------- | --------------- | -------------------- |
| update:modelValue | `value: string` | v-model 值更新请求   |
| input             | `value: string` | 实际值改变           |
| change            | `value: string` | 本次编辑提交且值改变 |
| focus             | `value: string` | 获取焦点             |
| blur              | `value: string` | 失去焦点             |
| clear             | 无              | 非空值成功清除       |
| confirm           | `value: string` | 原生键盘确认         |

### Slots

| 名称   | 说明                       |
| ------ | -------------------------- |
| prefix | 前缀，追加在 prefixIcon 后 |
| suffix | 后缀，可与 suffixIcon 组合 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式input演示](../../../../pages-demo/input/input.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、不同尺寸、输入类型、清除功能、前后缀、状态用法、边界用法、事件处理。
