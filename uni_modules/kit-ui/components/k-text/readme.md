# k-text 文本

主题文字、截断与常见显示格式化，默认一个 text 节点。

## 基础用法

```vue
<template>
  <k-text text="主要内容" weight="bold" size="lg" />
  <k-text type="success" text="已完成" />
  <k-text
    :text="12345.6"
    format="price"
    :format-options="{ digits: 2, symbol: '¥' }"
  />
  <k-text
    text="13812345678"
    format="mask"
    :format-options="{ type: 'phone' }"
  />
  <k-text text="较长内容" ellipsis :lines="2" selectable />
</template>
```

## 使用说明

text 支持字符串/数字，0 正常显示，default 插槽优先。date 使用宿主本地时间，支持 YYYY/YY/MM/M/DD/D/HH/H/mm/m/ss/s，默认 YYYY-MM-DD；非法日期原样返回。

price 的 digits 默认 2、范围 0–20，symbol 默认 ¥，thousandsSeparator 默认 true；非法数值原样返回，仅作展示，不承担金额运算。mask 的 type 可为 phone/email/name/idcard/custom，startLen/endLen 为非负整数，maskChar 默认 \*，按 Unicode 码点处理；这只是显示格式化。完整选项见 [model.ts](model.ts)。

保留 space/decode：对 text/格式化结果执行空格与实体转换，不向原生 text 透传废弃属性。default 插槽负责自身内容，组件不遍历插槽转换。overflow 不是公开属性；未实现的 locale/pattern 不作为能力承诺，本期不提供多语言。多行截断、选择和大字体的原生表现见平台验收。

## API

### Props

| 属性          | 类型                | 默认值      | 说明                                                                             |
| ------------- | ------------------- | ----------- | -------------------------------------------------------------------------------- |
| type          | `string`            | `'default'` | default / primary / success / warning / error / danger / info                    |
| size          | `string \| number`  | `'base'`    | xs / sm / base / md / lg / xl / xxl 或数值/长度，预设最小 12px；显式合法字号保留 |
| weight        | `string`            | `'normal'`  | light / normal / medium / bold                                                   |
| color         | `string`            | `''`        | 自定义前景色；空时使用主题                                                       |
| customStyle   | `string`            | `''`        | 根节点附加样式                                                                   |
| ellipsis      | `boolean`           | `false`     | 启用省略                                                                         |
| lines         | `number`            | `1`         | 省略的最大行数                                                                   |
| space         | `string`            | `''`        | 空 / ensp / emsp / nbsp，替换 text 内容的普通空格                                |
| decode        | `boolean`           | `false`     | 解码常见命名实体及十进制/十六进制数字实体，不执行 HTML                           |
| selectable    | `boolean`           | `false`     | 允许选择文字                                                                     |
| text          | `string \| number`  | `''`        | 显示文案                                                                         |
| format        | `string`            | `''`        | 空 / date / price / mask                                                         |
| formatOptions | `TextFormatOptions` | `{}`        | 对应格式化的标准对象选项                                                         |
| decoration    | `string`            | `'none'`    | none / underline / line-through                                                  |
| align         | `string`            | `'left'`    | left / center / right                                                            |

类型定义与值域以 [k-text.uvue](../k-text/k-text.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

无组件自定义事件。

### Slots

| 名称    | 说明                                      |
| ------- | ----------------------------------------- |
| default | 替换 text；使用插槽时不对插槽内容做格式化 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式text演示](../../../../pages-demo/text/text.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、自定义主题颜色、文本尺寸、自定义尺寸（数值和单位）、文本粗细、文本溢出、日期格式化、金额格式化、文本脱敏、文本装饰、文本对齐、自定义颜色和样式。
