---
name: kit-ui-release-checklist
description: 执行kit-ui发布前质量、平台、主题、性能、文档与独立消费检查。
---

# kit-ui-release-checklist

阅读[开发计划](../../../docs/开发计划.md)与[平台支持矩阵](../../../docs/平台支持矩阵.md)；未关闭阶段门槛不得标为可发布。

运行npm ci与npm run check；核对真实HBuilderX全量编译、设备交互/亮暗/可访问性与release性能结果，按已验证范围声明支持。

验证独立消费项目、公开类型/API示例、最低版本、版本号/CHANGELOG、升级说明、资源来源和LICENSE。根工程private，组件包发布另行按用户授权执行。

输出已验证/未验证、阻断项与证据。检查不授权发布、推送、发消息或变更外部系统。
