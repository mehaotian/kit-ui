# k-swiper 轮播

原生轮播容器，支持数据列表、内容子项和四种常用布局。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const current = ref(0)
const items = [
  {
    image:
      'https://cdn.devimg.cn/photo/1200/400?scene=banner&seed=hero-1&format=png',
    title: '推荐内容',
  },
]
</script>
<template>
  <k-swiper v-model="current" :list="items" mode="banner" height="160px" />
  <k-swiper :autoplay="false" indicator-type="number">
    <k-swiper-item><k-text text="第一屏" /></k-swiper-item>
    <k-swiper-item><k-text text="第二屏" /></k-swiper-item>
  </k-swiper>
</template>
```

## 使用说明

list 为标准对象数组，指定 list 时优先于 default 插槽，空数组也不会回退插槽；小程序使用 list 以保证原生 swiper-item 为 swiper 直属节点。imageKey/titleKey/descKey 对应字段；缺少 image 时不把 URL 当文案显示。

预设：default 手动横向、160px/8px、圆点；banner 自动循环、160px/8px、线条；card 手动卡片、196px/12px、前后各 52px、底部线条；vertical 手动纵向、180px/8px、圆点。autoplay/circular/vertical 未指定时使用预设，显式 false 可覆盖。

外部 model 同步不主动发 change；prev/next 仅在实际改变时更新并发一次 change，原生回声不重复派发。索引修正只请求更新。source 为 touch / autoplay / programmatic。非循环最大起点由项数减同屏项数决定。

隐藏页面暂停自动播放；Web 悬停和内部焦点可暂停。slot 重排须同步 index，推荐数据列表驱动。各平台动态 autoplay、同屏多项、原生手势与性能待集中验收。

## API

### Props

| 属性                 | 类型           | 默认值      | 说明                                   |
| -------------------- | -------------- | ----------- | -------------------------------------- |
| modelValue           | `number`       | `0`         | 当前起始索引，从 0 开始                |
| mode                 | `string`       | `'default'` | default / banner / card / vertical     |
| list                 | `SwiperItem[]` | 未指定      | 标准对象数组，优先于插槽               |
| imageKey             | `string`       | `'image'`   | list 图片字段名                        |
| titleKey             | `string`       | `'title'`   | list 标题字段名                        |
| descKey              | `string`       | `'desc'`    | list 描述字段名                        |
| itemCount            | `number`       | `0`         | 插槽模式显式数量；0 使用注册数量       |
| autoplay             | `boolean`      | 未指定      | 未指定时继承预设；显式 false 关闭      |
| circular             | `boolean`      | 未指定      | 未指定时继承预设；数量不足时关闭       |
| vertical             | `boolean`      | 未指定      | 未指定时继承预设                       |
| interval             | `number`       | `3000`      | 自动切换间隔，毫秒                     |
| duration             | `number`       | `500`       | 过渡时长，毫秒                         |
| indicatorType        | `string`       | `''`        | 空跟随预设；dot / line / number / none |
| indicatorColor       | `string`       | `''`        | 未激活指示器颜色                       |
| indicatorActiveColor | `string`       | `''`        | 激活指示器颜色                         |
| height               | `string`       | `''`        | 高度，空时使用默认布局                 |
| radius               | `string`       | `''`        | 圆角尺寸                               |
| disableTouch         | `boolean`      | `false`     | 原生禁止手势切换                       |
| previousMargin       | `string`       | `''`        | 前侧留白，空时使用预设                 |
| nextMargin           | `string`       | `''`        | 后侧留白，空时使用预设                 |
| displayMultipleItems | `number`       | `1`         | 同屏项数                               |
| easingFunction       | `string`       | `'default'` | 原生缓动函数                           |
| pauseOnHover         | `boolean`      | `true`      | Web 悬停暂停，内部焦点同样暂停         |
| customStyle          | `string`       | `''`        | 根节点附加样式                         |
| customClass          | `string`       | `''`        | 根节点附加类名                         |
| label                | `string`       | `'轮播'`    | 标签文本                               |

类型定义与值域以 [k-swiper.uvue](../k-swiper/k-swiper.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件              | 参数（按顺序）                    | 说明                               |
| ----------------- | --------------------------------- | ---------------------------------- |
| update:modelValue | `value: number`                   | v-model 值更新请求                 |
| change            | `current: number, source: string` | 实际切换的 current、source         |
| animationfinish   | `current: number, source: string` | 当前有效动画结束的 current、source |
| click             | `index: number, item: SwiperItem` | 点击项的 index 与原 item           |

### Slots

| 名称      | 说明                                                  |
| --------- | ----------------------------------------------------- |
| default   | SwiperItem 子项；小程序改用 list                      |
| indicator | 自定义指示器，参数 { current, total }，替换内置指示器 |

### 实例方法

| 方法   | 返回值 | 说明                         |
| ------ | ------ | ---------------------------- |
| prev() | void   | 切换至上一项；边界不重复派发 |
| next() | void   | 切换至下一项；边界不重复派发 |

实例类型 SwiperExpose 见 [model.ts](model.ts)。

## k-swiper-item API

### Props

| 属性        | 类型     | 默认值 | 说明                               |
| ----------- | -------- | ------ | ---------------------------------- |
| index       | `number` | `-1`   | 省略时按注册顺序；重排显式同步索引 |
| image       | `string` | `''`   | 图片地址                           |
| title       | `string` | `''`   | 标题文本                           |
| desc        | `string` | `''`   | 描述文本                           |
| imageRadius | `string` | `''`   | 空时继承父级布局半径               |
| customStyle | `string` | `''`   | 根节点附加样式                     |
| customClass | `string` | `''`   | 根节点附加类名                     |

### Events

| 事件  | 参数（按顺序）           | 说明         |
| ----- | ------------------------ | ------------ |
| click | `event: UniPointerEvent` | 启用状态激活 |

### Slots

| 名称    | 说明                    |
| ------- | ----------------------- |
| default | 无 image 时的自定义内容 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式swiper演示](../../../../pages-demo/swiper/swiper.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：场景预设mode、指示器indicator-type、数据驱动list、自动播放autoplay、尺寸与主题、slot用法、交互控制、边界用法。
