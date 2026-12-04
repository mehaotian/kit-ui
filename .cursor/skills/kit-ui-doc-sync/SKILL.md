---
name: kit-ui-doc-sync
description: 同步kit-ui当前规范、API、示例、计划和验收状态，处理文档合并与归档。
---

# kit-ui-doc-sync

当前入口为[README](../../../docs/README.md)，职责见[文档治理](../../../docs/文档治理.md)。

API变更同步组件README、pages-demo、必要类型和迁移说明；计划/问题/平台状态只在各自当前文档维护，不新建重复看板。历史资料归档保留追溯；删除空占位或被合并的重复内容。

运行npm run quality检查当前文档/AI链接与路由；按需运行format:check。输出合并/删除/新增映射与真实验证状态。
