---
name: kit-ui-app-animation
description: 实现或修复kit-ui动画、手势和持续资源，验证蒸汽性能及生命周期。
---

# kit-ui-app-animation

先定义触发/取消/完成事件、状态机及动效属性；以锁定版本选择CSS/Element动画，逐帧方案仅在必要时使用。

检查静态与动态样式分离、主题色解析、transform与布局成本、同一帧重复更新。为timer/rAF/监听器提供释放，覆盖快速开关、隐藏/重入、卸载和列表复用。

旧ref+setProperty方案是历史经验，不能自动强制所有APP动画采用；保留/删除补丁都用真实设备验证。记录版本、release场景、结果与未验证平台。
