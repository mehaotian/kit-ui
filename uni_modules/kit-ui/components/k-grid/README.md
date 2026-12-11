# k-grid 宫格

按列数自动换行的图标入口与内容宫格，搭配 GridItem 使用。

## 基础用法

```vue
<template>
  <k-grid :column="3" :gutter="12" square clickable>
    <k-grid-item name="home" icon="home-line" text="首页" />
    <k-grid-item name="message" icon="message-line" text="消息" :badge="5" />
    <k-grid-item name="settings" icon="settings-line" text="设置" dot />
  </k-grid>
</template>
```

## 使用说明

使用 flex 与测量后的 cell 宽度，无 CSS grid/gap 依赖。Grid 只测量一次容器，根据 column/gutter 分配宽度；外部非窗口布局变化后调用 syncLayout。

可重排集合传唯一 key 与 order，索引随增删更新。clickable 控制交互反馈，url/to 配置路由；未开启 clickable 仍保留原 click 通知。disabled 阻止事件和导航。Item 先发 click(name,event)，父 Grid 发 click(index,event)。url 优先于 to；replace=true 且 linkType=navigateTo 时使用 redirectTo。

## API

### Props

| 属性        | 类型               | 默认值       | 说明                                  |
| ----------- | ------------------ | ------------ | ------------------------------------- |
| column      | `number`           | `4`          | 列数，限制为 1–24 的整数              |
| border      | `boolean`          | `true`       | 显示边框                              |
| borderColor | `string`           | `''`         | 边框色，空时使用主题                  |
| gutter      | `number`           | `0`          | 项间距，有限非负 px                   |
| square      | `boolean`          | `false`      | 使用测量后的宽度生成方形项            |
| clickable   | `boolean`          | `false`      | 启用点击/键盘激活                     |
| direction   | `string`           | `'vertical'` | vertical / horizontal，图标和文字排列 |
| center      | `boolean`          | `true`       | 内容居中                              |
| iconSize    | `string \| number` | `28`         | 默认图标大小                          |
| bgColor     | `string`           | `''`         | 项背景色，空时使用主题                |
| reverse     | `boolean`          | `false`      | 反转图文顺序                          |
| customClass | `string`           | `''`         | 根节点附加类名                        |
| customStyle | `string`           | `''`         | 根节点附加样式                        |

### Events

| 事件  | 参数（按顺序）                                         | 说明                                 |
| ----- | ------------------------------------------------------ | ------------------------------------ |
| click | `index: number, event: UniPointerEvent \| UniKeyEvent` | 启用项激活，参数为当前 index、原事件 |

### Slots

| 名称    | 说明          |
| ------- | ------------- |
| default | GridItem 子项 |

### 实例方法

| 方法         | 返回值 | 说明                   |
| ------------ | ------ | ---------------------- |
| syncLayout() | void   | 容器大小变化后重新测量 |

## k-grid-item API

### Props

| 属性        | 类型               | 默认值         | 说明                                           |
| ----------- | ------------------ | -------------- | ---------------------------------------------- |
| text        | `string`           | `''`           | 显示文案                                       |
| icon        | `string`           | `''`           | 图标名称                                       |
| iconColor   | `string`           | `''`           | 图标色；空时使用主题                           |
| dot         | `boolean`          | `false`        | 显示红点                                       |
| badge       | `string \| number` | `''`           | 徽标内容                                       |
| url         | `string`           | `''`           | 点击导航地址                                   |
| linkType    | `string`           | `'navigateTo'` | navigateTo / redirectTo / reLaunch / switchTab |
| name        | `string \| number` | `''`           | 点击事件携带的业务标识                         |
| to          | `string`           | `''`           | 兼容的站内路由地址；url 非空时优先 url         |
| replace     | `boolean`          | `false`        | navigateTo 改为 redirectTo，其余 linkType 保持 |
| order       | `number`           | 未指定         | 重排顺序，未指定为注册顺序                     |
| disabled    | `boolean`          | `false`        | 禁用用户交互                                   |
| customStyle | `string`           | `''`           | 根节点附加样式                                 |

### Events

| 事件  | 参数（按顺序）                                                  | 说明                                |
| ----- | --------------------------------------------------------------- | ----------------------------------- |
| click | `name: string \| number, event: UniPointerEvent \| UniKeyEvent` | 参数为 name、原事件；启用状态才派发 |

### Slots

| 名称    | 说明                                         |
| ------- | -------------------------------------------- |
| default | 追加在默认图文后；icon/text 分别替换对应内容 |
| icon    | 替换图标                                     |
| text    | 替换文案                                     |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式grid演示](../../../../pages-demo/grid/grid.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、不显示边框、自定义列数、正方形格子、格子间距、内容横排、调换图标和文本位置、页面导航、徽标提示、自定义样式、自定义内容、点击事件。
