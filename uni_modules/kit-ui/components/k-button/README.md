# k-button 按钮

用于触发操作，提供语义配色、尺寸、加载和禁用状态。

## 基础用法

```vue
<template>
  <k-button type="primary" text="保存" />
  <k-button type="success" text="提交中" loading block />
  <k-button type="warning" text="重新填写" plain round />
  <k-button size="small" text="次要操作" />
  <k-button type="primary" icon="check-line" circle label="确认" />
  <k-button type="primary" text="可选效果" gradient shadow />
  <k-button disabled>暂不可用</k-button>
</template>
```

## 使用说明

默认插槽保留文字及文本子组件内容；App 下用独立文字承载和原生按钮激活层，避免把子组件塞进原生 button。图文按钮也可使用 icon，纯图标按钮提供 label。默认 text 属性仍为一个原生按钮。loading 与 disabled 都阻止 click，组件不执行请求、路由或自动防抖。

circle 固定直径为 30/40/50px，优先于 block，文字与图标保持居中。带插槽的透明原生激活层在按下时提供可见反馈，加载/禁用不反馈也不派发 click。

plain 优先于 gradient/shadow；error 与 danger 同义。class/style 在普通按钮作用于 button，图标按钮作用于定位容器，颜色定制优先使用 Config。

## API

### Props

| 属性     | 类型         | 默认值      | 说明                                                                |
| -------- | ------------ | ----------- | ------------------------------------------------------------------- |
| type     | `ButtonType` | `'default'` | 语义：default / primary / success / warning / danger / error / info |
| size     | `ButtonSize` | `'medium'`  | small / medium / large；最小高度 30 / 40 / 50px                     |
| text     | `string`     | `''`        | 显示文案                                                            |
| disabled | `boolean`    | `false`     | 禁用用户交互                                                        |
| loading  | `boolean`    | `false`     | 加载状态                                                            |
| block    | `boolean`    | `false`     | 通栏按钮                                                            |
| plain    | `boolean`    | `false`     | 透明背景、语义文字和边框                                            |
| round    | `boolean`    | `false`     | 使用大圆角                                                          |
| circle   | `boolean`    | `false`     | 圆形；纯图标按钮配合 label 使用                                     |
| icon     | `string`     | `''`        | 图标名称                                                            |
| gradient | `boolean`    | `false`     | 启用可选渐变；plain 时不生效                                        |
| shadow   | `boolean`    | `false`     | 启用可选阴影；plain 时不生效                                        |
| label    | `string`     | `''`        | 可访问名称，缺省回退到 text                                         |

类型定义与值域以 [k-button.uvue](../k-button/k-button.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件  | 参数（按顺序）           | 说明                                 |
| ----- | ------------------------ | ------------------------------------ |
| click | `event: UniPointerEvent` | 可操作时派发一次；加载和禁用时不派发 |

### Slots

| 名称    | 说明                                               |
| ------- | -------------------------------------------------- |
| default | 按钮内容，保留文字及文本子组件，原生按钮层负责激活 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 原生按钮样式入口

需要 open-type/form-type 等原生能力时，在 App.uvue 或页面样式中引入公开样式入口，复用原类名：

```vue
<template>
  <button class="k-button k-button--primary k-button--round" form-type="submit">
    原生提交
  </button>
  <button class="k-button k-button--success k-button--plain">
    原生朴素按钮
  </button>
</template>
<style lang="scss">
@use '@/uni_modules/kit-ui/components/k-button/k-button.scss';
</style>
```

保留 small/medium/large、plain/gradient/shadow、round/circle/block、disabled/loading 样式类。默认样式跟随宿主；原生按钮可在同节点用 k-button--light / k-button--dark 显式指定模式，局部定制在已有容器提供 CSS 变量。原生事件/授权由应用处理，组件不替代原生开放能力。

## 完整示例

[正式button演示](../../../../pages-demo/button/button.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、朴素按钮、渐变按钮、图标按钮、加载状态、阴影按钮、按钮尺寸、特殊形状、按钮状态。
