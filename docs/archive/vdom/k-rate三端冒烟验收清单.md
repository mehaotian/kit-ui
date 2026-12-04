> 历史归档：记录原 VDOM 阶段的规划或实现，保留原始状态，**不作为当前规范或蒸汽验收证据**。当前入口见 [文档索引](../../README.md)。

# k-rate v1 三端冒烟验收清单

> 目标：验证 `k-rate` 一期 v1 能力  
> 适用版本：k-rate v1（2026-07-09）  
> 演示页：`pages-demo/rate/rate.uvue`

---

## 1. 执行前准备

- HBuilderX 最新稳定版，uni-app x 可用
- 清理缓存后 **全量运行**（APP / 微信勿单靠 HMR）
- 微信：改组件结构后须重新编译到开发者工具
- 进入页面：`/pages-demo/rate/rate`

---

## 2. 验收范围（v1）

### 2.1 核心能力

- [ ] v-model 双向绑定
- [ ] `count` 星数（3 / 5 / 10）
- [ ] `allowHalf` 半星（左半 / 右半命中）
- [ ] 再次点击当前值可清零
- [ ] `disabled`（含 form-item 继承）
- [ ] `readonly`
- [ ] `size`：small / medium / large
- [ ] `activeColor` / `inactiveColor`
- [ ] `icon` / `voidIcon` / `halfIcon`（含心形示例）
- [ ] `showScore` 右侧分值
- [ ] `change` 事件
- [ ] `k-form` 最小值校验联动

### 2.2 非目标（本期不验）

- 拖拽连续评分
- 文字描述联动（差/一般/好）

---

## 3. 三端勾选

| 用例 | WEB | APP | MP-WEIXIN |
| --- | --- | --- | --- |
| 基础选星 | ☐ | ☐ | ☐ |
| 半星左/右半 | ☐ | ☐ | ☐ |
| 再次点击清零 | ☐ | ☐ | ☐ |
| disabled / readonly | ☐ | ☐ | ☐ |
| size / 自定义色 | ☐ | ☐ | ☐ |
| 表单校验 | ☐ | ☐ | ☐ |
| 主题 k-config | ☐ | ☐ | ☐ |
| form 扩展区 rate | ☐ | ☐ | ☐ |

---

## 4. 工具函数回归

```base
npm run test:rate
```

期望：全部 passed。

---

## 5. 验收结论

- 日期：
- 结论：☐ 通过 / ☐ 有阻塞
- 备注：
