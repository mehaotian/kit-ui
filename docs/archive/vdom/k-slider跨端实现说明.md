> 历史归档：记录原 VDOM 阶段的规划或实现，保留原始状态，**不作为当前规范或蒸汽验收证据**。当前入口见 [文档索引](../../README.md)。

# k-slider 跨端实现说明

> 更新日期：2026-07-08  
> 组件：`k-slider`（单值）+ `k-slider-range`（范围）

---

## 1. 架构

```text
k-slider
├── range=false → 原生 <slider>（手势/性能交给平台）
└── range=true  → k-slider-range（自绘轨道 + 双 thumb + touch）
```

---

## 2. 单滑块（原生薄封装）

| 项 | WEB | APP | 微信 MP |
| --- | --- | --- | --- |
| 引擎 | 原生 slider | 原生 slider | 原生 slider |
| activeColor | CSS 变量可解析 | **实色** `resolvePrimaryColor()` | CSS 变量 |
| inactiveColor | 默认 `#d1d5db` | 实色 `#d1d5db` | CSS 变量 |
| block-color | 默认 `#ffffff` | 实色 `#ffffff` | 默认 `#ffffff` |
| block-size | 12～28 | 12～28 | 12～28 |
| show-value | 支持（原生） | 4 位宽限制 | 支持 |
| range 数值 | **不提供组件内展示**，业务外部渲染 | 同左 | 同左 |

### 2.1 框架源码参考（uni-app x APP）

单滑块 APP 端并非 Android SeekBar，而是 **DrawableContext 自绘**：

| 常量 | 值 | 源码 |
| --- | --- | --- |
| `SLIDER_TRACK_HEIGHT` | 2px | `packages/uni-app-plus/src/x/components/slider/slider.tsx` |
| `SLIDER_THUMB_SHADOW` | 4 层 | 同上 L247–254 |
| `blockSize` 默认 | **28** | `packages/uni-components/src/components/slider.ts` |
| 组件高度 | blockSize + 8 | `slider.tsx` L285–287 |

Thumb 阴影算法（非 box-shadow）：

```text
fill 白圆 → for i=0..3: stroke 1px 圆环 rgba(100,100,100,0.0{4-i}) 半径=blockSize/2+i
```

### 2.2 白底对比策略

- 轨道默认略深（`#d1d5db`），避免与白卡片融为一体
- range 圆点对齐上述 **4 层描边环**，禁止 APP setProperty box-shadow

---

## 3. 范围双滑块（自绘）

| 项 | kit-ui range | 原生 APP slider.tsx |
| --- | --- | --- |
| blockSize 默认 | **28**（medium） | 28 |
| 轨道高度 | 2px | 2px |
| thumb 高度 | blockSize + 8 | blockSize + 8 |
| thumb 阴影 | APP：4 层 canvas 描边环复刻 | WEB：`0 0 4px rgba(0,0,0,0.2)`（style-x） |

| 项 | WEB | APP | 微信 MP |
| --- | --- | --- | --- |
| 布局 | `:style` + calc 百分比 | `ref + setProperty` **绝对 px**（不支持 calc） | `:style` 百分比定位 |
| 测量 | `uni.createSelectorQuery` | 同左 | 同左 |
| 手势 | touchstart/move/end | 同左 | 同左；`touchmove.stop` 防滚动干扰 |
| 步进 | `snapToStep` 三端一致 | 同左 | 同左 |

### 3.1 拖动流程

1. `touchstart` → `createSelectorQuery` 测量轨道 `left/width`
2. `touchmove` → `clientX` 转 ratio → `ratioToValue` → 更新 innerRange
3. `touchend` → `emit('update:modelValue')` + `change`

### 3.2 双端重叠拖动

- **数值**：允许 `start == end`，圆块自然重合。
- **重合态方向**（以手势 `touchstart` 时区间为准）：
  - 拖 **start 向左** / **end 向右** → 只动当前端，区间展开
  - 拖 **start 向右** / **end 向左** → 双端一起移动，保持重合
- **非重合态**：越过对端时推动对端（与常规 range 一致）。
- **命中**：同值重合时，触点位于重合点右侧优先 end，左侧优先 start。

### 3.3 APP 动效约束

- 拖动过程 **不做 CSS transition**，直接写 `left/width`
- 符合 `kit-ui-app-animation`：仅静态/拖动定位，非响应式 transition 属性

### 3.4 布局变化

- WEB/MP：`uni.onWindowResize` 失效轨道缓存并 remeasure（`bindSliderWindowResize`）
- APP：无 `onWindowResize`；页面 `onShow` 或布局变化后调用 **`syncLayout()`**（经 `layoutSyncTick` 通知子组件，避免 APP 子组件 ref）
- `max <= min` 时门面层 `resolveSliderBounds` 自动修正为 `[min, min+1]`

### 3.5 回归测试

```bash
npm run test:slider
```

覆盖 `resolveSliderBounds`、`resolveRangeDragUpdate`、`snapToStep`、`normalizeRangeModel`、`pickRangeThumbByRatio`（共 16 case）。

---

## 4. 已知差异与验证项

| ID | 差异 | 验证 |
| --- | --- | --- |
| D-01 | MP / APP scroll-view 内横向拖 range 误触纵向滚动 | `@touchmove.stop.prevent` + 横向手势锁定 |
| D-02 | APP 单滑块 show-value 4 位限制 | 大数值 / range 区间用外部 text |
| D-03 | step 与 max 整除 | 三端边界 demo step=25 |
| D-04 | range 轨道点击跳转 | 点击轨道空白应移动更近 thumb |
| D-05 | 表单 disabled 继承 | form 整表禁用时不可拖 |

---

## 5. 相关文档

| 文档 | 用途 |
| --- | --- |
| `docs/archive/vdom/k-slider三端冒烟验收清单.md` | 验收勾选 |
| `docs/archive/vdom/k-slider开发计划.md` | API 与 DoD |
| `uni_modules/kit-ui/components/k-slider/README.md` | 对外 API |
