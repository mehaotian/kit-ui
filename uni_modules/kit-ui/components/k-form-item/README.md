# k-form-item 表单项

承载字段标签、控件和校验状态，与 Form 组合使用。

## 基础用法

```vue
<script setup lang="ts">
import { reactive } from 'vue'
const model = reactive({ email: '' })
</script>
<template>
  <k-form :model="model">
    <k-form-item
      label="邮箱"
      prop="email"
      required
      :rules="[{ type: 'email', message: '邮箱格式不正确', trigger: 'blur' }]"
    >
      <k-input v-model="model.email" label="邮箱" />
    </k-form-item>
    <k-form-item label="说明" :border-bottom="false"
      ><k-text text="无 prop 不参与字段校验"
    /></k-form-item>
  </k-form>
</template>
```

## 使用说明

required 显示标记，并在规则未声明 required 时补充必填规则。项级 rules 覆盖表单对应字段的规则。外部 errorMessage 优先显示并阻止提交；validateStatus=error/validating 也阻止提交，success 不绕过规则。

带 prop 和规则且允许显示错误时，在现有根节点预留一行提示空间，避免失焦校验出现提示把提交按钮推离点击位置；没有增加空提示节点，多行消息仍可自然撑开。

动态 prop 会重新注册；无 prop 不注册校验。resetValidation 不会修改外部 errorMessage/validateStatus。输入类控件自动消费字段禁用、错误状态和校验触发器。

## API

### Props

| 属性           | 类型                                         | 默认值     | 说明                                                    |
| -------------- | -------------------------------------------- | ---------- | ------------------------------------------------------- |
| label          | `string`                                     | `''`       | 标签文本                                                |
| prop           | `string`                                     | `''`       | model 字段路径；为空不注册校验                          |
| required       | `boolean`                                    | `false`    | 显示必填标记并按需补充必填规则                          |
| rules          | `FormRuleInput`                              | 未指定     | 项级单条规则或规则数组                                  |
| labelWidth     | `string`                                     | `''`       | 优先于 Form 标签宽度                                    |
| contentAlign   | `'center' \| 'top'`                          | `'center'` | center / top                                            |
| validateStatus | `'' \| 'success' \| 'error' \| 'validating'` | `''`       | 手动状态：空 / success / error / validating             |
| borderBottom   | `boolean`                                    | `true`     | 显示底部分割线                                          |
| errorMessage   | `string`                                     | `''`       | 外部错误消息；由应用清除                                |
| disabled       | `boolean`                                    | `false`    | 禁用用户交互                                            |
| customStyle    | `string`                                     | `''`       | 根节点附加样式                                          |
| asyncDebounce  | `number`                                     | `300`      | change 异步校验防抖，毫秒；blur/submit 立即，0 关闭防抖 |

类型定义与值域以 [k-form-item.uvue](../k-form-item/k-form-item.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

无组件自定义事件。

### Slots

| 名称    | 说明               |
| ------- | ------------------ |
| label   | 替换标签及必填标记 |
| default | 字段控件及组合布局 |

### 实例方法

| 方法              | 返回值           | 说明                             |
| ----------------- | ---------------- | -------------------------------- |
| validate()        | boolean          | 本项同步校验                     |
| validateAsync()   | Promise<boolean> | 本项完整校验                     |
| resetValidation() | void             | 清除本项校验，取消防抖与在途结果 |

本项实例方法按 submit 校验；全表方法见 [Form](../k-form/README.md)。

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式form演示](../../../../pages-demo/form/form.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、状态用法、边界用法、扩展控件、主题用法。
