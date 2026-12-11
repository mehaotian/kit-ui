---
name: kit-ui-add-component
description: 创建kit-ui组件与演示，定义职责、API、主题和验证；不自动建设无需求的扩展框架。
---

# kit-ui-add-component

先阅读[项目规范](../../../docs/项目规范.md)与[开发计划](../../../docs/开发计划.md)，确认基础/扩展定位和相对内置组件的增量价值。

使用组件目录k-name、.uvue/setup/TS；纯逻辑和类型按需拆分。列出默认与完整形态的节点职责、状态表与公开props/emits/slots。当前M2先完成全库迁移；根工程随依赖接入，新TS实现先纳入examples/vapor进行必要Web编译检查，专项验证统一进行。

demo在pages-demo，注册pages.json与首页；README同目录维护。有继承/预设语义的可选Boolean显式保留undefined，验证显式false覆盖。检查无Config/亮暗/局部主题、热区/焦点、资源清理和真实源码测试。按平台矩阵执行可用验证，输出变更和未验证项。

迁移以原有效能力与正式示例场景为基线；保留正向 TS/主题/异步资源改进，优先单一实现兼容旧调用。不得以删有效功能/用法/场景换取代码缩减。无效配置与缺陷修正记录依据，完整场景纳入 Web 编译。
