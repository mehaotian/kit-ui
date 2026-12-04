---
name: kit-ui-mp-weixin-compat
description: 核查kit-ui微信小程序分包、字体、原生组件边界、主题与角标布局。
---

# kit-ui-mp-weixin-compat

演示使用独立pages-demo分包，主包保留首页；lazyCodeLoading/minified等配置按微信工具当前规则核验，不把历史包体阈值当通用规范。

重点检查swiper直接原生项、scroll-into-view/query组件边界、角标裁切与定位、字体运行时一次初始化、主题/placeholder和输入焦点。现有百分比补丁按锁定宿主版本复验，避免增加无用包装。

全量编译到开发者工具并记录版本；必要时真机验收，回写[平台支持矩阵](../../../docs/平台支持矩阵.md)。支付宝按其自身规范验证，不从微信结果推导通过。
