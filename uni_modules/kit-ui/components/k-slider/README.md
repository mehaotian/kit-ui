# k-slider 滑块

用于在数值区间内通过拖动手势进行选择。单值模式基于原生 `slider` 薄封装；范围模式为自绘双端滑块。

## 基础用法

```vue
<template>
  <k-slider v-model="volume" :show-value="true" />
</template>

<script setup lang="uts">
const volume = ref(50)
</script>
```

## 范围双滑块

`range` 模式**不提供**组件内数值展示，请在外部用 `v-model` 数组自行渲染（避免右侧文案挤压轨道、遮挡 thumb）。

```vue
<template>
  <k-slider v-model="priceRange" range :min="100" :max="1000" :step="50" />
  <text class="range-tip">{{ priceRange[0] }} - {{ priceRange[1] }} 元</text>
</template>

<script setup lang="uts">
const priceRange = ref<number[]>([200, 800])
</script>
```

## 组件属性

| 属性名 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue / v-model | Number / Number[] | `0` | 单滑块为 `number`；`range` 时为 `[start, end]` |
| range | Boolean | `false` | 是否范围选择（自绘双端） |
| min | Number | `0` | 最小值 |
| max | Number | `100` | 最大值 |
| step | Number | `1` | 步进 |
| disabled | Boolean | `false` | 是否禁用（含 form-item 继承） |
| showValue | Boolean | `false` | **仅单滑块**：透传原生 `show-value`；`range=true` 时无效 |
| size | String | `'medium'` | 尺寸：`small` / `medium` / `large` |
| activeColor | String | `''` | 已选轨道颜色，空则主题主色 |
| inactiveColor | String | `''` | 未选轨道颜色，默认 `#d1d5db` |
| blockColor | String | `''` | 滑块圆点颜色，默认 `#ffffff` |
| barHeight | Number | `0` | **range 模式**轨道高度（px）；`0` 表示跟随 size（约 2px） |
| blockSize | Number | `0` | 圆点直径（12～28）；`0` 时 medium 默认 **28**（对齐原生 slider） |
| customStyle | String | `''` | 根节点内联样式 |

## 组件事件

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| update:modelValue | 松手后更新 | `number` 或 `[number, number]` |
| change | 拖动结束 | 同上 |
| changing | 拖动过程中 | 同上（不触发 form 校验） |

## 实例方法

| 方法 | 说明 |
| --- | --- |
| syncLayout() | 重算 range 轨道与 thumb 位置；WEB/MP 通常自动处理，**APP 横竖屏或父级布局变化后**可手动调用 |

```vue
<k-slider ref="sliderRef" v-model="range" range />

<script setup lang="uts">
const sliderRef = ref<KSliderComponentPublicInstance | null>(null)

onShow(() => {
  sliderRef.value?.syncLayout?.()
})
</script>
```

## 数值展示建议

| 模式 | 推荐做法 |
| --- | --- |
| 单滑块 | 可用 `show-value`（原生）；或外部 `<text>{{ value }}</text>` |
| 双滑块 | **外部渲染**区间文案，可自由加单位、格式化、布局 |
| 大数值 / 长文案 | 优先外部渲染，避免原生 APP 4 位 `show-value` 限制 |

## 白底可见性

默认策略：

- 圆点 `#ffffff` + 1px 淡描边（range 自绘）
- 轨道默认 `#d1d5db`（较原生默认略深），白卡片上对比更清晰
- range 轨道默认 **2px**（与原生单滑块对齐），可通过 `barHeight` 调整
- range 圆点：复刻 uni-app x `slider.tsx` — 白圆 + 4 层 `rgba(100,100,100,0.04~0.01)` 描边环
- medium 默认 blockSize **28**（与原生一致，此前误用 20 导致单双大小不一致）

## 范围拖动与页面滚动

range 自绘模式在横向拖动时会：

1. thumb 按下即锁定横向手势
2. 轨道点击后根据 `touchmove` 方向判断横/纵
3. 模板使用 `@touchmove.stop.prevent` + `stopPropagation` 减少 scroll-view 抢滚动

若在极端嵌套滚动场景仍冲突，可在拖动期间暂时禁用外层 `scroll-view` 的 `scroll-y`。

**双端重叠**：range 允许双端同值重合。重合后 **向外拖**（start 左 / end 右）只展开当前端；**向内拖**（start 右 / end 左）才推动双端一起移动。整段手势锁定 touchstart 选中的 thumb。

## 表单联动

```vue
<k-form-item label="音量" prop="volume">
  <k-slider v-model="form.volume" :show-value="true" />
</k-form-item>
```

## 实现说明

| 模式 | 引擎 | 组件 |
| --- | --- | --- |
| 单滑块 | 原生 `<slider>` | `k-slider.uvue` |
| 范围 | 自绘 touch | `k-slider-range.uvue` |

跨端差异见 `docs/archive/vdom/k-slider跨端实现说明.md`。

## 主题变量

| 变量 | 说明 |
| --- | --- |
| `--k-color-primary` | 默认激活轨道颜色 |
| `--k-border-color` | 默认未激活轨道颜色 |
| `--k-slider-block-color` | 圆点颜色（根节点注入） |

## 注意事项

- `range` 模式 v-model 必须为数组；单模式为 `number`。
- `range` 模式下 `showValue` 不生效，请用外部 `text` 展示区间。
- `range` 重合态：向外拖展开、向内拖推动；手势全程不切换 thumb。
- `min >= max` 时内部自动修正为 `max = min + 1`，避免比例计算异常。
- 单滑块 `block-size` 受原生限制 12～28；range 自绘同口径。
- APP 端 range 位置通过 `UniElement.style.setProperty` 写入；单滑块 `activeColor` 使用实色。
- 工具函数回归：`npm run test:slider`（见 `scripts/test-slider-utils.js`）。
