---
name: kit-ui-uts-app-compat
description: 处理kit-ui遗留UTS或原生插件的实际编译问题；标准TS通用组件不适用旧Kotlin限制。
---

# kit-ui-uts-app-compat

先确认编译目标：遗留Android VDOM、蒸汽页面uts2js，或utssdk原生插件；它们的语言/运行时约束不同。

历史案例见 [UTS与APP编译约束](../../../docs/archive/vdom/UTS与APP编译约束.md) 与 [Form编译案例](../../../docs/archive/vdom/k-form-APP编译问题修复总结.md)，仅在对应环境参考。以实际编译日志和官方目标版本说明定位，修复可空性、函数引用、inject/expose或运行时对象问题。

通用层优先迁为标准TS，避免新增JSON序列化读字段与UTSJSONObject补丁。执行真实目标全量编译并记录版本；测试加载器只验证纯逻辑，不作为原生类型证明。
