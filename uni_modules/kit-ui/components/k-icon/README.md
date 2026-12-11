# k-icon 图标

支持内置图标、图片地址和按需 Iconify 图标，尺寸与语义颜色随主题解析。

## 基础用法

```vue
<template>
  <k-icon name="home-line" />
  <k-icon name="check-line" color="success" size="lg" />
  <k-icon name="loader-4-fill" spin :spin-speed="800" />
  <k-icon
    name="https://cdn.devimg.cn/avatar/devimg/icon-demo/80.png?shape=square"
    :size="24"
    label="头像"
  />
</template>
```

## 使用说明

内置图标名称可在 [图标映射](icons.ts) 中查找。图标字体应在 App 启动时调用 [ensureIconFont](font.ts) 初始化，避免每个实例重复加载。未知内置名称不绘制占位字符。远程图标/图片需要应用配置相应域名与网络权限。

size 表示字形/图片的内容尺寸；customStyle 的 padding/border 在其外侧扩展，不挤压字形。默认保持单节点，文字图标以相同内容宽高与行高居中。

装饰图标无需 label；有独立含义时提供名称。click 是指针通知，需要按钮语义和键盘交互时将图标用于 Button 等交互组件。spin/loading 的动画在页面隐藏时暂停。

## API

### Props

| 属性        | 类型               | 默认值                         | 说明                                           |
| ----------- | ------------------ | ------------------------------ | ---------------------------------------------- |
| name        | `string`           | `''`                           | 内置名称、图片 URL 或 Iconify 名称；空值不显示 |
| size        | `string \| number` | `'md'`                         | xs / sm / md / lg / xl / 2xl，或数值/长度      |
| color       | `string`           | `'text'`                       | 语义色（如 primary、success、text）或实色      |
| prefix      | `string`           | `''`                           | 自定义图标字体 class；name 可传对应字符        |
| iconHost    | `string`           | `'https://api.iconify.design'` | Iconify 服务地址                               |
| customStyle | `string`           | `''`                           | 根节点附加样式                                 |
| disabled    | `boolean`          | `false`                        | 禁用用户交互                                   |
| loading     | `boolean`          | `false`                        | 启用加载旋转                                   |
| spin        | `boolean`          | `false`                        | 启用旋转动画                                   |
| spinSpeed   | `number`           | `1000`                         | 一周时长，毫秒                                 |
| spinReverse | `boolean`          | `false`                        | 反向旋转                                       |
| label       | `string`           | `''`                           | 图标可访问名称                                 |

### Events

| 事件  | 参数（按顺序）           | 说明               |
| ----- | ------------------------ | ------------------ |
| click | `event: UniPointerEvent` | 启用状态的指针点击 |
| error | `event: UniEvent`        | 图片加载失败       |
| load  | 无                       | 图片加载成功       |

### Slots

无插槽。

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式icon演示](../../../../pages-demo/icon/icon.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、图标尺寸、图标颜色、加载与旋转、禁用状态、图片图标、SVG图标、字体类名prefix、自定义样式、点击事件。
