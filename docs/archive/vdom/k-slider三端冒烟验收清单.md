> 历史归档：记录原 VDOM 阶段的规划或实现，保留原始状态，**不作为当前规范或蒸汽验收证据**。当前入口见 [文档索引](../../README.md)。

# k-slider v1 三端冒烟验收清单

> 目标：验证 `k-slider` 一期 v1 能力  
> 适用版本：k-slider v1（2026-07-08）  
> 演示页：`pages-demo/slider/slider.uvue`

---

## 1. 执行前准备

- HBuilderX 最新稳定版，uni-app x 可用
- 清理缓存后 **全量运行**（APP / 微信勿单靠 HMR）
- 微信：改组件结构后须重新编译到开发者工具
- 进入页面：`/pages-demo/slider/slider`

---

## 2. 验收范围（v1）

### 2.1 核心能力

- 单滑块：原生薄封装 + `blockColor` + 加深默认轨道
- 范围：`range` + 自绘双端 + v-model 数组
- `min` / `max` / `step`
- `disabled`（含 form-item 继承）
- `showValue`（仅单滑块，透传原生）
- `size`：small / medium / large
- `activeColor` / `inactiveColor`
- `blockSize`（12～28）
- `change` / `changing` 事件
- `blockColor` / 白底对比
- `k-form` 数值范围校验联动

### 2.2 范围模式（range）

- `range` + `v-model` 数组
- 双 thumb 拖动 / 轨道点击
- 外部 text 展示区间（demo-tip）
- change / changing 数组参数

### 2.3 一期不包含

- 竖向 slider
- 刻度 marks

### 2.4 跨端专项

- APP range 位置 `setProperty` 无跳变
- MP scroll-view 内 range 拖动不误触滚动
- 白底卡片默认可辨

---

## 3. 三端执行记录

| 端 | 环境信息 | 结果 | 备注 |
| --- | --- | --- | --- |
| WEB | | ☐ 通过 | |
| APP | | ☐ 通过 | Kotlin 编译无报错 |
| 微信 MP | | ☐ 通过 | |

---

## 4. 用例清单

### 4.1 基础与交互

| ID | 用例 | WEB | APP | MP |
| --- | --- | --- | --- | --- |
| S-01 | 基础拖动，松手后 v-model 更新 | ☐ | ☐ | ☐ |
| S-02 | 单滑块 `show-value` 显示当前数值 | ☐ | ☐ | ☐ |
| S-03 | `step=5` 步进对齐 | ☐ | ☐ | ☐ |
| S-04 | `min=20 max=80` 范围限制 | ☐ | ☐ | ☐ |
| S-05 | `changing` 拖动中触发，`change` 松手触发 | ☐ | ☐ | ☐ |

### 4.2 状态与主题

| ID | 用例 | WEB | APP | MP |
| --- | --- | --- | --- | --- |
| S-06 | `disabled` 不可拖动 | ☐ | ☐ | ☐ |
| S-07 | small / large 滑块尺寸差异可见 | ☐ | ☐ | ☐ |
| S-08 | 自定义 activeColor / inactiveColor | ☐ | ☐ | ☐ |
| S-09 | k-config 主题色注入生效 | ☐ | ☐ | ☐ |

### 4.3 表单联动

| ID | 用例 | WEB | APP | MP |
| --- | --- | --- | --- | --- |
| S-10 | slider demo 页 form 校验（volume ≥ 20） | ☐ | ☐ | ☐ |
| S-11 | form 演示页「扩展控件」区块可校验 | ☐ | ☐ | ☐ |
| S-12 | 整表单 disabled 时 slider 不可操作 | ☐ | ☐ | ☐ |

### 4.4 边界

| ID | 用例 | WEB | APP | MP |
| --- | --- | --- | --- | --- |
| S-13 | value=100 极值可显示与拖动 | ☐ | ☐ | ☐ |
| S-14 | blockSize=12 最小滑块可用 | ☐ | ☐ | ☐ |
| S-15 | step=25 大步进无异常 | ☐ | ☐ | ☐ |
| S-16 | 白底卡片上默认圆点可辨 | ☐ | ☐ | ☐ |

### 4.5 范围双滑块（range）

| ID | 用例 | WEB | APP | MP |
| --- | --- | --- | --- | --- |
| R-01 | `range` v-model 数组双向绑定 | ☐ | ☐ | ☐ |
| R-02 | 双 thumb 可拖至同值重合，重合后仍可继续拖动展开 | ☐ | ☐ | ☐ |
| R-03 | 点击轨道空白，较近 thumb 跳转 | ☐ | ☐ | ☐ |
| R-04 | 演示页外部 text 展示区间文案 | ☐ | ☐ | ☐ |
| R-05 | 价格筛选 step=50 步进正确 | ☐ | ☐ | ☐ |
| R-07 | 窗口 resize 后 thumb 位置正确（WEB/MP） | ☐ | ☐ | ☐ |
| R-08 | `min >= max` 入参不崩溃，滑块仍可用 | ☐ | ☐ | ☐ |
| R-09 | APP 横竖屏后 `syncLayout()` thumb 不错位 | ☐ | ☐ | — |

---

## 5. 相关文档

| 文档 | 用途 |
| --- | --- |
| `docs/archive/vdom/k-slider开发计划.md` | API 与 DoD |
| `docs/archive/vdom/k-slider跨端实现说明.md` | 单/双滑块跨端差异 |
| `uni_modules/kit-ui/components/k-slider/README.md` | 组件 API |
