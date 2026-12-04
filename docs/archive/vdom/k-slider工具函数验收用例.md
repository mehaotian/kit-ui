> 历史归档：记录原 VDOM 阶段的规划或实现，保留原始状态，**不作为当前规范或蒸汽验收证据**。当前入口见 [文档索引](../../README.md)。

# k-slider 工具函数验收用例

> 与 `slider-utils.uts` 同步；自动化脚本：`npm run test:slider`

---

## 1. resolveSliderBounds

| 输入 min,max | 期望 |
| --- | --- |
| 0, 100 | `{ min:0, max:100 }` |
| 100, 100 | `{ min:100, max:101 }` |

---

## 2. resolveRangeDragUpdate（重合态 anchor=60,60）

| 目标 | snapped | 期望 | 说明 |
| --- | --- | --- | --- |
| start | 55 | `[55, 60]` | 向左展开 |
| start | 65 | `[65, 65]` | 向右推动 |
| end | 65 | `[60, 65]` | 向右展开 |
| end | 55 | `[55, 60]` | 向左展开（锚定 start） |

---

## 3. resolveRangeDragUpdate（非重合态 20～80）

| 目标 | snapped | 期望 | 说明 |
| --- | --- | --- | --- |
| start | 90 | `[90, 90]` | 越过 end 推动 |
| end | 10 | `[10, 10]` | 越过 start 推动 |

---

## 4. 无变化

| 目标 | snapped | 期望 |
| --- | --- | --- |
| start | 60（当前 60,60） | `null` |

---

## 5. snapToStep / normalizeRangeModel

| 函数 | 输入 | 期望 |
| --- | --- | --- |
| snapToStep | 52, 0～100, step=5 | 50 |
| snapToStep | 53, 0～100, step=5 | 55 |
| normalizeRangeModel | 23, 77, step=5 | `[25, 75]` |
| normalizeRangeModel | 80, 20 | `[20, 80]` |

---

## 6. pickRangeThumbByRatio（重合态 ratio=0.5,0.5）

| ratio | 期望 |
| --- | --- |
| 0.6 | `end` |
| 0.4 | `start` |

---

## 7. 手动验收（三端）

参见 `docs/archive/vdom/k-slider三端冒烟验收清单.md`。
