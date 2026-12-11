# k-form 表单

管理字段、规则与提交校验；业务数据、请求和请求取消由应用持有。

## 基础用法

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue'
import type {
  KFormExpose,
  FormRules,
} from '@/uni_modules/kit-ui/components/k-form/form.type.ts'
const form = ref<KFormExpose | null>(null)
const model = reactive({ name: '', enabled: false })
const rules: FormRules = {
  name: [
    { required: true, message: '请输入姓名', trigger: ['blur', 'change'] },
  ],
}
const submit = async () => {
  if (await form.value?.submit()) {
    /* 发送业务请求 */
  }
}
</script>
<template>
  <k-form ref="form" :model="model" :rules="rules">
    <k-form-item label="姓名" prop="name"
      ><k-input v-model="model.name"
    /></k-form-item>
    <k-form-item label="启用" prop="enabled"
      ><k-switch v-model="model.enabled"
    /></k-form-item>
  </k-form>
  <k-button text="提交" @click="submit" />
</template>
```

## 使用说明

规则使用标准对象，函数与 RegExp 不需要序列化。支持 required、type、enum、len、minLength/maxLength、min/max、whitespace、pattern/regexp、validator、asyncValidator、message/asyncMessage。类型与完整字段见 [form.type.ts](form.type.ts)，规则工厂见 [validators.ts](validators.ts)。

required 将空字符串、null/undefined、空数组视为空；0 与 false 是有效值。非必填空值跳过该条规则。type 支持 string/number/integer/phone/mobile/email/url/array/boolean；数值不接受 12abc、Infinity 等非法输入。同步 validator 返回 true/false/错误字符串，asyncValidator 返回其 Promise；异常视为失败。

未指定 trigger 的规则仅在 submit 检查；submit 执行所有规则，blur/change 只执行匹配的触发器。项级 rules 覆盖对应表单规则，保留回调和正则。prop 支持 user.name、rows[0].name，精确键优先。

并发提交只接受最后一次有效结果。数据/规则变化、重置、字段移除和卸载使旧异步结果失效；组件不会取消应用自己的网络请求。resetValidation 只清除校验，不重置业务数据，也不清除外部错误属性。

## 自定义与异步规则

```ts
import type { FormRules } from '@/uni_modules/kit-ui/components/k-form/form.type.ts'

const rules: FormRules = {
  code: [
    {
      validator: (value) => String(value).length === 6 || '请输入 6 位编号',
      trigger: 'blur',
    },
    {
      asyncValidator: async (value) => {
        // 替换为应用请求；组件只接收校验结果，不持有业务请求。
        const available = await Promise.resolve(value !== '000000')
        return available || '该编号已被使用'
      },
      trigger: 'change',
    },
  ],
}
```

同步 validate 不等待 asyncValidator；提交使用 submit 或 validateAsync。change 异步防抖由 FormItem.asyncDebounce 控制。

## API

### Props

| 属性             | 类型                            | 默认值   | 说明                                        |
| ---------------- | ------------------------------- | -------- | ------------------------------------------- |
| model            | `FormModel`                     | `{}`     | 业务模型，标准对象，保留引用                |
| rules            | `FormRules`                     | `{}`     | 字段路径到单条规则/规则数组的映射           |
| labelWidth       | `string`                        | `'80px'` | 左侧标签宽度                                |
| labelAlign       | `'left' \| 'center' \| 'right'` | `'left'` | left / center / right                       |
| labelPosition    | `'left' \| 'top'`               | `'left'` | left / top                                  |
| disabled         | `boolean`                       | `false`  | 向字段/控件传递禁用；显式 submit 仍执行校验 |
| showErrorMessage | `boolean`                       | `true`   | 只控制提示显隐，不跳过校验                  |
| border           | `boolean`                       | `false`  | 显示边框                                    |
| customStyle      | `string`                        | `''`     | 根节点附加样式                              |

类型定义与值域以 [k-form.uvue](../k-form/k-form.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件     | 参数（按顺序）                                   | 说明                                      |
| -------- | ------------------------------------------------ | ----------------------------------------- |
| submit   | `model: FormModel`                               | 当前有效校验通过时，传入原 model 引用     |
| validate | `valid: boolean, errors: Record<string, string>` | 全表校验结果；errors 为字段到错误消息映射 |

### Slots

| 名称    | 说明                |
| ------- | ------------------- |
| default | FormItem 与业务布局 |

### 实例方法

| 方法                               | 返回值                 | 说明                                  |
| ---------------------------------- | ---------------------- | ------------------------------------- |
| validate()                         | boolean                | 全表同步校验，不等待异步规则          |
| validateField(prop, trigger?)      | boolean                | 指定字段同步校验；trigger 默认 submit |
| validateAsync()                    | Promise<boolean>       | 全表同步及异步校验                    |
| validateFieldAsync(prop, trigger?) | Promise<boolean>       | 指定字段完整校验                      |
| submit()                           | Promise<boolean>       | 完整校验；有效通过才派发 submit       |
| resetValidation(props?)            | void                   | 清除状态并使在途校验失效              |
| clearValidate(props?)              | void                   | resetValidation 的别名                |
| getFieldsError()                   | Record<string, string> | 当前字段错误，重复 prop 合并为一个键  |

props 参数可为字段路径、路径数组，省略/空数组选择全部。实例类型使用 KFormExpose。

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式form演示](../../../../pages-demo/form/form.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、状态用法、边界用法、扩展控件、主题用法。

[完整表单校验示例](../../../../pages-demo/form-validate/form-validate.uvue) 另覆盖规则工厂、手动状态、文案优先级、原生控件、密码确认、选项和异步可用性校验。
