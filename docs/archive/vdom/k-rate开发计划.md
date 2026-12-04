> 历史归档：记录原 VDOM 阶段的规划或实现，保留原始状态，**不作为当前规范或蒸汽验收证据**。当前入口见 [文档索引](../../README.md)。

# k-rate 开发计划

> 版本：v1.0  
> 日期：2026-07-09  
> 状态：**开发完成**（待三端冒烟勾选；工具函数回归 `npm run test:rate`）  
> 关联：`docs/archive/vdom/迭代4表单扩展开发计划.md`、`docs/archive/vdom/一期下一步开发计划.md` §4

---

## 1. 背景与定位

### 1.1 为什么紧接 k-slider

- **复杂度低**：约 1 天可交付，延续「低复杂度表单控件」节奏
- **高频场景**：商品评价、满意度、服务打分
- **技术复用**：与 `k-switch` / `k-slider` 同属表单控件，inject 模式可直接对齐
- **图标就绪**：`k-icon` 已有 `star-fill` / `star-line` / `star-half-fill` 等字形

### 1.2 设计原则

| 原则 | 说明 |
| --- | --- |
| 自绘优先 | 不依赖原生 rate；用 `k-icon` + 点击/触摸选星 |
| 表单一致 | inject `K_FORM_ITEM_DISABLED_KEY`、change 触发 `validateByTrigger` |
| 主题一致 | 激活色走 `--k-color-primary` / `resolvePrimaryColor()` |
| 样式红线 | 无 `grid` / `gap` / `@media`；文案写在 `text` |
| 交互清晰 | 点击整星；半星按需开启，几何判定左半/右半 |

### 1.3 一期范围（v1）

- `v-model` 数值（`0`～`count`，支持半星步进 `0.5`）
- `count` 星数（默认 5）
- `allowHalf` 半星（v1 纳入，默认 `false`）
- `readonly` / `disabled`（含 form-item 继承）
- `size`：small / medium / large
- `activeColor` / `inactiveColor`
- `voidIcon` / `icon` / `halfIcon`（默认 star 系列，可换 k-icon name）
- `showScore` 旁路展示当前分（可选）
- `change` 事件 + form 校验联动

### 1.4 一期非目标

- 拖拽连续评分（手指滑动过程中实时改分）— 二期
- 文字描述联动（差/一般/好）— 二期或业务层
- 自定义 slot 替换整颗星 DOM — v1 用 icon name 足够
- 动画弹跳 / 粒子特效

---

## 2. 竞品 API 参考（取舍）

| 库 | 借鉴 | 一期不跟 |
| --- | --- | --- |
| Vant Rate | `count`、`allow-half`、`readonly`、`void-icon` | 过度样式 props、touch 连续拖分 |
| uView Rate | `activeColor`、`inactiveColor`、`size` | — |
| Element Plus Rate | `texts`、`show-score` | texts 数组联动二期 |

**kit-ui 一期收敛**：整星/半星 + 禁用只读 + 主题色 + 表单联动。

---

## 3. 组件结构

```text
uni_modules/kit-ui/components/k-rate/
├── k-rate.uvue          # 主组件
├── rate-utils.uts       # 分值钳制、半星取整、触摸命中（按需）
├── rate.type.uts        # 类型（按需）
└── README.md
```

演示页：`pages-demo/rate/rate.uvue`  
冒烟清单：`docs/archive/vdom/k-rate三端冒烟验收清单.md`（开发时同步创建）

---

## 4. Props（草案）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `number` | `0` | 当前分值 |
| `count` | `number` | `5` | 星数 |
| `allowHalf` | `boolean` | `false` | 是否允许半星 |
| `disabled` | `boolean` | `false` | 禁用（含 form-item 继承） |
| `readonly` | `boolean` | `false` | 只读（可展示，不可改） |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | 图标尺寸预设 |
| `activeColor` | `string` | `''` | 选中色，空则主题主色 |
| `inactiveColor` | `string` | `''` | 未选中色，默认中性灰 |
| `icon` | `string` | `'star-fill'` | 满星图标名（k-icon） |
| `voidIcon` | `string` | `'star-line'` | 空星图标名 |
| `halfIcon` | `string` | `'star-half-fill'` | 半星图标名 |
| `showScore` | `boolean` | `false` | 是否在右侧显示分值文案 |
| `customStyle` | `string` | `''` | 根节点样式 |

### 4.1 Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `value: number` | v-model |
| `change` | `value: number` | 分值变更（触发 form change 校验） |

### 4.2 尺寸预设（草案）

| size | 图标约 px | 星间距（margin，不用 gap） |
| --- | --- | --- |
| small | 16 | 4 |
| medium | 22 | 6 |
| large | 28 | 8 |

---

## 5. 交互与算法

### 5.1 点击选星

1. 根据点击落在第 `i` 颗星（1-based）
2. `allowHalf == false`：选中值 = `i`
3. `allowHalf == true`：落在左半 → `i - 0.5`，右半 → `i`
4. 再次点击当前满星可清零（可选，v1 建议：**支持**，与 Vant 一致；文档写明）

### 5.2 分值规范化

```text
clamp(value, 0, count)
allowHalf ? round 到 0.5 步进 : round 到整数
```

纯函数放 `rate-utils.uts`，便于单测（参考 `npm run test:slider` 模式）。

### 5.3 渲染态

对第 `i` 颗星：

| 条件 | 图标 |
| --- | --- |
| `value >= i` | `icon` + activeColor |
| `allowHalf && value >= i - 0.5` | `halfIcon` + activeColor |
| 否则 | `voidIcon` + inactiveColor |

---

## 6. 表单联动

与 `k-switch` / `k-slider` 对齐：

```base
inject K_FORM_ITEM_DISABLED_KEY → resolvedDisabled
inject K_FORM_ITEM_VALIDATE_TRIGGER_KEY → change 时 validateByTrigger('change')
```

演示：`pages-demo/form/form.uvue`「扩展控件」区块增加 rate 项（可与 slider 并列）。

---

## 7. 跨端注意点

| 平台 | 注意 |
| --- | --- |
| WEB | 点击区域足够大；半星用 `touch`/`click` 的 clientX 相对星宽判定 |
| APP | 半星几何用 `createSelectorQuery` 或事件相对坐标；禁用态无反馈 |
| MP | 确认 `k-icon` 嵌套点击冒泡；`hover-class` 可选 |

开发前执行：`kit-ui-uts-app-compat` 自检。

---

## 8. 演示页规划（`pages-demo/rate/rate.uvue`）

| 区块 | 内容 |
| --- | --- |
| 基础用法 | 默认 5 星、v-model、showScore |
| 状态用法 | disabled、readonly、不同 size、自定义色 |
| 边界用法 | allowHalf、count=3/10、再次点击清零 |
| 表单联动 | 嵌入 k-form + 必填/最小值规则 |

---

## 9. DoD 检查项

- [x] 组件实现 + README（props / emits / 主题变量）
- [x] demo 四区块 + `pages.json` 注册
- [x] 首页 Rate 状态 → `completed`
- [x] 三端冒烟清单：`docs/archive/vdom/k-rate三端冒烟验收清单.md`（待人工勾选）
- [x] `docs/archive/vdom/组件开发清单.md` 状态更新
- [x] form 演示页可引用
- [x] `rate-utils` 单测脚本（`npm run test:rate`）

---

## 10. 后续衔接

验收完成后：

1. 更新 `docs/archive/vdom/迭代4表单扩展开发计划.md` 进度表
2. 启动 `k-picker`（高复杂度，先做列渲染 POC）
3. 同步看板 / 盘点 / 一期下一步计划

---

## 11. 相关文档

| 文档 | 用途 |
| --- | --- |
| `docs/archive/vdom/迭代4表单扩展开发计划.md` | 迭代 4 总排期 |
| `docs/archive/vdom/k-slider开发计划.md` | 上一项已验收参考 |
| `uni_modules/kit-ui/components/k-switch/k-switch.uvue` | 表单 inject 参考 |
| `uni_modules/kit-ui/components/k-icon/` | star 图标字形 |
| `.cursor/skills/kit-ui-add-component/SKILL.md` | 脚手架流程 |
