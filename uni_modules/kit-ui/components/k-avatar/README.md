# k-avatar 头像

显示图片、文字首字母或图标，可选徽标与点击操作。

## 基础用法

```vue
<template>
  <k-avatar
    src="https://cdn.devimg.cn/avatar/devimg/kit-ui/160.png?shape=square"
    label="用户头像"
  />
  <k-avatar text="张三" shape="circle" :size="48" />
  <k-avatar icon="user-line" type="icon" dot />
  <k-avatar text="李四" :badge="3" clickable label="查看李四资料" />
</template>
```

## 使用说明

图片失败后回退到文字/图标；换 src 会重置失败状态。文字按 Unicode 码点提取：多词取首字母，连续中文取前两个字。合法尺寸保留原单位，非法/负尺寸回退 40px。只有 clickable 才建立激活行为，disabled 阻止点击；头像展示本身不执行导航。

## API

### Props

| 属性        | 类型               | 默认值          | 说明                                                 |
| ----------- | ------------------ | --------------- | ---------------------------------------------------- |
| type        | `string`           | `''`            | image / text / icon；有 src 优先图片，其次文字、图标 |
| src         | `string`           | `''`            | 图片地址                                             |
| text        | `string`           | `''`            | 显示文案                                             |
| icon        | `string`           | `''`            | 图标名称                                             |
| size        | `string \| number` | `'medium'`      | small / medium / large 或合法长度，如 48、80rpx、2em |
| shape       | `string`           | `'rounded'`     | square / rounded / circle                            |
| radius      | `string`           | `'8px'`         | rounded 的圆角                                       |
| fit         | `string`           | `'scaleToFill'` | 图片裁切模式                                         |
| bgColor     | `string`           | `''`            | 背景色；空时使用主题                                 |
| textColor   | `string`           | `''`            | 文字色；空时使用主题                                 |
| iconColor   | `string`           | `''`            | 图标色；空时使用主题                                 |
| iconSize    | `string \| number` | `0`             | 0 根据头像尺寸计算                                   |
| dot         | `boolean`          | `false`         | 显示红点                                             |
| badge       | `string \| number` | `''`            | 徽标内容                                             |
| badgeMax    | `number`           | `99`            | 徽标数量上限                                         |
| badgeColor  | `string`           | `''`            | 徽标背景色                                           |
| clickable   | `boolean`          | `false`         | 启用点击/键盘激活                                    |
| disabled    | `boolean`          | `false`         | 禁用用户交互                                         |
| customStyle | `string`           | `''`            | 根节点附加样式                                       |
| label       | `string`           | `''`            | 可访问名称                                           |

### Events

| 事件       | 参数（按顺序）                          | 说明             |
| ---------- | --------------------------------------- | ---------------- |
| click      | `event: UniPointerEvent \| UniKeyEvent` | 启用状态激活     |
| imageError | `event: UniImageErrorEvent`             | 当前头像图片失败 |
| imageLoad  | `event: UniImageLoadEvent`              | 当前头像图片成功 |

### Slots

| 名称    | 说明           |
| ------- | -------------- |
| default | 自定义头像内容 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式avatar演示](../../../../pages-demo/avatar/avatar.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、头像尺寸、头像形状、带徽标的头像、可点击头像、头像组、自定义内容。
