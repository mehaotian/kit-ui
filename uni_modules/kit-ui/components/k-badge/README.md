# k-badge 徽标

显示数量、短文本或红点，可独立使用或附着在插槽内容上。

## 基础用法

```vue
<template>
  <k-badge :value="12" />
  <k-badge :value="100" :max="99"
    ><k-icon name="notification-line" :size="28"
  /></k-badge>
  <k-badge dot><k-text text="新消息" /></k-badge>
  <k-badge :value="0" show-zero type="success" />
</template>
```

## 使用说明

无默认插槽时直接展示徽标；有内容时按 position 定位。数字超出 max 显示 max+，普通文本保持原样。0 与字符串 0 都受 showZero 控制。offset 显式 0 有效，不会回退默认偏移。

## API

### Props

| 属性            | 类型               | 默认值        | 说明                                                |
| --------------- | ------------------ | ------------- | --------------------------------------------------- |
| value           | `string \| number` | `''`          | 数量或短文本                                        |
| max             | `number`           | `99`          | 数字显示上限                                        |
| type            | `string`           | `'primary'`   | primary / success / warning / error / danger / info |
| size            | `string \| number` | `'medium'`    | small / medium / large                              |
| position        | `string`           | `'top-right'` | top-right / top-left / bottom-right / bottom-left   |
| show            | `boolean`          | `true`        | 受控显隐状态                                        |
| dot             | `boolean`          | `false`       | 只显示圆点                                          |
| showZero        | `boolean`          | `false`       | 显示 0                                              |
| backgroundColor | `string`           | `''`          | 自定义徽标背景                                      |
| color           | `string`           | `''`          | 自定义文字前景                                      |
| borderColor     | `string`           | `''`          | 自定义边框                                          |
| offset          | `number[]`         | `[]`          | [x, y] 偏移，数字按 px                              |

### Events

无组件自定义事件。

### Slots

| 名称    | 说明             |
| ------- | ---------------- |
| default | 被徽标附着的内容 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式badge演示](../../../../pages-demo/badge/badge.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、不同类型、不同尺寸、自定义尺寸、圆点徽标、最大值、自定义颜色、嵌套使用、不同位置、偏移量、显示控制、主题注入演示。
