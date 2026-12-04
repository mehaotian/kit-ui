> 历史归档：记录原 VDOM 阶段的规划或实现，保留原始状态，**不作为当前规范或蒸汽验收证据**。当前入口见 [文档索引](../../README.md)。

# k-slider 开发计划

> 版本：v1.0  
> 日期：2026-07-08  
> 状态：**已验收**（2026-07-09；三端冒烟通过，工具函数回归 `npm run test:slider`）  
> 关联：`docs/archive/vdom/迭代4表单扩展开发计划.md`、`docs/archive/vdom/一期下一步开发计划.md` §4

---

## 1. 背景与定位

### 1.1 为什么先做 k-slider

- **复杂度低**：1～2 天可交付，快速验证迭代 4 表单联动模式
- **高频场景**：音量、亮度、价格区间、满意度调节
- **技术复用**：与 `k-switch` 同属「单值 / 区间 + 手势」类控件，APP 动效模式可借鉴

### 1.2 设计原则

| 原则 | 说明 |
| --- | --- |
| 原生优先 | 手势与性能依赖原生 `<slider>`，不自绘轨道（除非三端 POC 失败） |
| 表单一致 | inject `K_FORM_ITEM_DISABLED_KEY`、change 触发 `validateByTrigger` |
| 主题一致 | 激活色走 `--k-color-primary` / `resolvePrimaryColor()` |
| APP 动效 | 若需自绘 active 区宽度，走 `ref + setProperty`，禁止响应式 `:style` 驱动 transition |
| 样式红线 | 无 `grid` / `gap` / `@media`；数值文案写在 `text` |

### 1.3 一期范围能力（2026-07-08 纳入）

- `range` 双端滑块：**自绘** `k-slider-range`，与单滑块共用 `k-slider` API（`range` prop）
- 单滑块继续原生薄封装；双滑块 touch + `createSelectorQuery` 三端一致

### 1.4 一期非目标（其余）

- 竖向 slider（`vertical`）
- ~~双端 range 滑块~~ — ✅ 已纳入 v1（`range` + `k-slider-range`）
- 刻度 marks 自定义渲染
- 与图表联动

---

## 2. 竞品 API 参考（取舍）

| 库 | 借鉴 | 一期不跟 |
| --- | --- | --- |
| Vant Slider | `min/max/step`、`bar-height`、`button-size` | 过度样式 props |
| uView Slider | `block-size`、`activeColor` | — |
| Element Plus Slider | `range`、`marks` | range / marks 二期 |
| 原生 uni slider | `show-value`、`block-size` | 全量透传 |

**kit-ui 一期收敛**：单端 v-model + min/max/step + disabled + showValue + size + 主题色。

---

## 3. 组件结构

```text
k-slider (k-slider.uvue)
├── range=false → 原生 <slider>（手势/性能交给平台）
├── range=true  → k-slider-range.uvue（自绘双端 + touch）
├── slider-utils.uts（步进/边界/几何/拖动纯函数）
├── slider.type.uts（类型）
└── slider-thumb.scss（range 圆点样式）
```

---

## 4. Props（草案）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `number` / `[number, number]` | `0` / `[min,max]` | 当前值 |
| `min` | `number` | `0` | 最小值 |
| `max` | `number` | `100` | 最大值 |
| `step` | `number` | `1` | 步进 |
| `disabled` | `boolean` | `false` | 禁用（含 form-item 继承） |
| `showValue` | `boolean` | `false` | **仅单滑块**：透传原生 show-value；range 无效，请外部渲染 |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | 轨道高度 / 滑块尺寸预设 |
| `activeColor` | `string` | `''` | 激活色，空则主题主色 |
| `inactiveColor` | `string` | `''` | 轨道背景色，默认 `#d1d5db` |
| `blockColor` | `string` | `''` | 滑块圆点颜色，默认 `#ffffff` |
| `blockSize` | `number` | `0` | 滑块直径（px）；0 表示跟随 size |
| `range` | `boolean` | `false` | 范围双滑块（自绘） |
| `customStyle` | `string` | `''` | 根节点样式 |

### 4.1 Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `value: number` | v-model |
| `change` | `value: number` | 松手后变更（触发 form change 校验） |
| `changing` | `value: number` | 拖动过程中（可选，文档说明不触发校验） |

---

## 5. 表单联动

与 `k-switch` 对齐：

```base
inject K_FORM_ITEM_DISABLED_KEY → resolvedDisabled
inject K_FORM_ITEM_VALIDATE_TRIGGER_KEY → change 时 validateByTrigger('change')
```

演示：`pages-demo/form/form.uvue` 新增「扩展控件」区块中的 slider 项。

---

## 6. 跨端注意点

| 平台 | 注意 |
| --- | --- |
| WEB | 原生 slider 样式；主题色通过 activeColor 传入 |
| APP | 若 activeColor 需动态主题，使用实色 `resolvePrimaryColor()` |
| MP | 确认 slider 在 form 内嵌套无事件冒泡问题；block-size 单位 |

开发前执行：`kit-ui-uts-app-compat` 自检；必要时补 `docs/archive/vdom/k-slider跨端实现说明.md`。

---

## 7. 演示页规划（`pages-demo/slider/slider.uvue`）

| 区块 | 内容 |
| --- | --- |
| 基础用法 | 默认 min/max、showValue |
| 状态用法 | disabled、不同 size、自定义 activeColor |
| 边界用法 | min=max、大步进 step、极值 0/100 |
| 表单联动 | 嵌入 k-form + rules（数值范围校验） |

---

## 8. DoD 检查项

- [x] 组件实现 + README（props / emits / 主题变量）
- [x] demo 四区块 + pages.json 注册
- [x] 首页 Slider 状态 → `completed`
- [x] 三端冒烟清单：`docs/archive/vdom/k-slider三端冒烟验收清单.md`
- [x] `docs/archive/vdom/组件开发清单.md` 状态更新
- [x] form 演示页可引用

---

## 9. 后续衔接

验收已完成（2026-07-09）：

1. ✅ 更新 `docs/archive/vdom/迭代4表单扩展开发计划.md` 进度表
2. ➡️ 启动 `k-rate`（见 `docs/archive/vdom/k-rate开发计划.md`）
3. ✅ 同步 `docs/archive/vdom/一期组件迭代看板.md` 勾选

---

## 10. 相关文档

| 文档 | 用途 |
| --- | --- |
| `docs/archive/vdom/迭代4表单扩展开发计划.md` | 迭代 4 总排期 |
| `uni_modules/kit-ui/components/k-switch/k-switch.uvue` | 表单 inject + APP 动效参考 |
| `.cursor/skills/kit-ui-add-component/SKILL.md` | 脚手架流程 |
| `.cursor/skills/kit-ui-app-animation/SKILL.md` | APP 过渡动画 |
