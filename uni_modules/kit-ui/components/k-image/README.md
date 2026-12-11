# k-image 图片

统一图片裁切、占位、加载/错误、备用图和可选预览。

## 基础用法

```vue
<script setup lang="ts">
const photo =
  'https://cdn.devimg.cn/photo/640/480?scene=product&seed=product-5&format=png'
const avatar = 'https://cdn.devimg.cn/avatar/devimg/kit-ui/160.png?shape=square'
</script>
<template>
  <k-image
    :src="photo"
    :width="160"
    :height="120"
    mode="aspectFit"
    label="商品图片"
    preview
  />
  <k-image
    :src="avatar"
    :width="64"
    :height="64"
    shape="circle"
    label="用户头像"
  />
  <k-image :width="160" :height="120" placeholder-text="尚未选择图片" />
  <k-image :src="photo" :width="160" :height="120" show-mask
    ><template #mask><k-text text="查看详情" color="#ffffff" /></template
  ></k-image>
</template>
```

## 使用说明

src 变化立即开始新一轮加载。fallbackSrc 按顺序尝试，过滤空/重复地址；只有所有地址失败才派发一次 error。旧请求的回调不会覆盖新图。

preview 仅在当前图加载成功且未 disabled 时调用预览；启用 preview 时使用 preview 事件，普通模式用 click。mask 插槽需要 showMask。widthFix 缺省高度为 auto；其他模式缺省宽高为 100%，使用方应提供可确定的容器尺寸。

示例使用自有 [devimg 照片](https://devimg.cn/api/photo.html)和[头像](https://devimg.cn/api/avatar.html)，固定 seed 并选 PNG。原生裁切、懒加载、图片格式、长按菜单与预览按各平台能力验收。

## 备用图与自定义加载

```vue
<template>
  <k-image
    src="https://cdn.devimg.cn/photo/640/480?scene=product&seed=product-5&format=png"
    :fallback-src="[
      'https://cdn.devimg.cn/photo/640/400?scene=news&seed=kit-ui-news&format=png',
    ]"
    :width="160"
    :height="120"
    error-text="图片暂不可用"
  >
    <template #loading><k-loading type="dots" :size="20" /></template>
  </k-image>
</template>
```

## API

### Props

| 属性                 | 类型               | 默认值            | 说明                                                   |
| -------------------- | ------------------ | ----------------- | ------------------------------------------------------ |
| src                  | `string`           | `''`              | 主图片地址                                             |
| mode                 | `string`           | `'scaleToFill'`   | 原生图片裁切模式，如 aspectFit / aspectFill / widthFix |
| width                | `string \| number` | 未指定            | 数字按 px；缺省 100%                                   |
| height               | `string \| number` | 未指定            | 数字按 px；widthFix 缺省 auto，其他缺省 100%           |
| shape                | `string`           | `'square'`        | square / round / circle                                |
| radius               | `string \| number` | `'8px'`           | round 时使用的圆角                                     |
| lazy                 | `boolean`          | `false`           | 原生懒加载，按平台支持                                 |
| fadeShow             | `boolean`          | `true`            | 原生渐显，按平台支持                                   |
| webp                 | `boolean`          | `true`            | 原生 WebP 解码选项，按平台支持                         |
| showMenuByLongpress  | `boolean`          | `false`           | 原生长按菜单，按平台支持                               |
| draggable            | `boolean`          | `false`           | Web 图片拖动                                           |
| placeholderText      | `string`           | `''`              | 无图片地址的提示                                       |
| placeholderIcon      | `string`           | `'image-line'`    | 无图片地址的图标                                       |
| placeholderIconSize  | `string \| number` | `32`              | 占位图标大小                                           |
| placeholderIconColor | `string`           | `''`              | 占位图标颜色；空时使用主题                             |
| loadingIcon          | `string`           | `'loader-4-fill'` | 加载图标                                               |
| loadingIconSize      | `string \| number` | `24`              | 加载图标大小                                           |
| loadingIconColor     | `string`           | `''`              | 加载图标颜色；空时使用主题                             |
| loadingType          | `string`           | `''`              | 非空时使用统一 Loading 动画类型                        |
| loadingSize          | `string \| number` | `24`              | Loading 动画大小                                       |
| loadingColor         | `string`           | `''`              | Loading 动画颜色；空时使用主题                         |
| errorText            | `string`           | `''`              | 错误提示                                               |
| errorIcon            | `string`           | `'image-line'`    | 失败图标                                               |
| errorIconSize        | `string \| number` | `32`              | 失败图标大小                                           |
| errorIconColor       | `string`           | `''`              | 失败图标颜色；空时使用主题                             |
| fallbackSrc          | `string[]`         | `[]`              | 有序备用地址数组，去除空值和重复值                     |
| preview              | `boolean`          | `false`           | 加载成功后可预览；启用时不派发普通 click               |
| showMask             | `boolean`          | `false`           | 显示遮罩层                                             |
| maskOpacity          | `number`           | `0.3`             | 遮罩透明度，限制 0–1                                   |
| maskColor            | `string`           | `'#000000'`       | 遮罩底色                                               |
| disabled             | `boolean`          | `false`           | 禁用用户交互                                           |
| label                | `string`           | `''`              | 图片可访问名称                                         |
| customStyle          | `string`           | `''`              | 根节点附加样式                                         |

### Events

| 事件    | 参数（按顺序）              | 说明                             |
| ------- | --------------------------- | -------------------------------- |
| click   | 无                          | 非 preview 且启用时点击          |
| load    | `event: UniImageLoadEvent`  | 当前请求加载成功                 |
| error   | `event: UniImageErrorEvent` | 当前轮所有地址失败               |
| preview | `src: string`               | 当前图片预览调用成功，参数为 src |

### Slots

| 名称        | 说明                  |
| ----------- | --------------------- |
| placeholder | 无 src 时的占位内容   |
| loading     | 加载中内容            |
| error       | 全部图片失败后的内容  |
| mask        | 遮罩内容，需 showMask |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式image演示](../../../../pages-demo/image/image.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、填充模式、加载状态、错误处理、占位符、遮罩层、懒加载、点击预览、禁用状态。
