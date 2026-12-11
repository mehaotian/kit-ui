---
name: kit-ui-cross-platform-check
description: 核查kit-ui蒸汽/TS跨端兼容、CSS、主题与交互，区分目标与已验证平台。
---

# kit-ui-cross-platform-check

阅读[平台支持矩阵](../../../docs/平台支持矩阵.md)与[项目规范](../../../docs/项目规范.md)。目标六端为Android/iOS/HarmonyOS/Web/微信/支付宝，逐端记录版本和结果。

检查setup/TS、数据与事件契约、隔离2.0/简单class、主题媒体查询及特定CSS能力、页面/显式容器滚动、原生组件边界。保留必要平台补丁并写依据，不能套用旧Kotlin全局禁令。

执行npm run quality和相关源码测试。当前按用户要求先做全库迁移与必要Web全量编译，多端及状态/亮暗/键盘/手势专项验收放到整体迁移后；未验证保留待办，不阻止后续迁移。Node转译不代表UTS/六端编译，未验证明确列出。
