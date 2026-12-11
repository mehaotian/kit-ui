# k-cell 单元格

用于设置项、信息行与导航入口，可组合 CellGroup 或 List。

## 基础用法

```vue
<template>
  <k-cell-group title="账户设置" inset>
    <k-cell title="昵称" value="小明" />
    <k-cell
      title="个人资料"
      label="完善资料便于识别"
      icon="user-line"
      is-link
      url="/pages/profile/profile"
    />
    <k-cell title="接收通知"><k-switch /></k-cell>
  </k-cell-group>
  <k-cell title="服务条款" clickable :border="false" />
</template>
```

## 使用说明

value 优先于 rightText，default 插槽优先于二者；label 是标题下方说明。只有 clickable、isLink 或 url 非空时才建立行交互；disabled 阻止事件和导航。

border 未指定时跟随组设置，分组最后一项自动隐藏底线；显式 true/false 优先。默认插槽中的交互控件应按业务需要阻止点击冒泡。

## API

### Props

| 属性        | 类型                                                        | 默认值         | 说明                                           |
| ----------- | ----------------------------------------------------------- | -------------- | ---------------------------------------------- |
| title       | `string`                                                    | `''`           | 标题文本                                       |
| value       | `string`                                                    | `''`           | 右侧内容文本；优先于 rightText                 |
| label       | `string`                                                    | `''`           | 标题下方说明文本                               |
| size        | `CellSize`                                                  | `'medium'`     | small / medium / large                         |
| icon        | `string`                                                    | `''`           | 图标名称                                       |
| rightText   | `string`                                                    | `''`           | 右侧文本兼容入口；value 非空时不显示           |
| isLink      | `boolean`                                                   | `false`        | 显示箭头并允许整行激活                         |
| clickable   | `boolean`                                                   | `false`        | 启用点击/键盘激活                              |
| border      | `boolean \| null`                                           | `null`         | null 为继承分组；显式值覆盖分组                |
| disabled    | `boolean`                                                   | `false`        | 禁用用户交互                                   |
| url         | `string`                                                    | `''`           | 点击后的站内路由；空值仅通知事件               |
| linkType    | `'navigateTo' \| 'redirectTo' \| 'reLaunch' \| 'switchTab'` | `'navigateTo'` | navigateTo / redirectTo / reLaunch / switchTab |
| required    | `boolean`                                                   | `false`        | 标题前显示必填标记                             |
| customStyle | `string`                                                    | `''`           | 根节点附加样式                                 |

类型定义与值域以 [k-cell.uvue](../k-cell/k-cell.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件  | 参数（按顺序）                          | 说明         |
| ----- | --------------------------------------- | ------------ |
| click | `event: UniPointerEvent \| UniKeyEvent` | 启用状态激活 |

### Slots

| 名称       | 说明                           |
| ---------- | ------------------------------ |
| icon       | 左侧图标                       |
| title      | 标题                           |
| label      | 标题下说明                     |
| default    | 右侧内容，替换 value/rightText |
| extra      | 附加内容                       |
| right-icon | 右箭头/尾部图标                |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式cell演示](../../../../pages-demo/cell/cell.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、底部边线、单元格大小、展示图标/箭头、自定义图标、页面跳转、分组标题、卡片风格、自定义插槽、点击事件。
