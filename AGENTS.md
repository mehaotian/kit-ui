# kit-ui AI 协作入口

## 工作目标

- 主线为 uni-app x 蒸汽模式 + Vue 3 setup + TypeScript，打造覆盖广、默认美观、易定制的组件库。
- 暗色模式为公开组件必选能力；本期中文，不建设多语言/RTL。
- 能在等效功能、布局、交互和可访问性下减少节点、组件层、状态、JS 或 CSS 时，采用更精简的实现；额外结构须说明职责。

## 当前阶段

当前是 M1.1 工具链与独立样板阶段，使用用户指定的 HBuilderX-dev。根目录运行工程仍是待迁移的 UTS/VDOM 基线；examples/vapor 单独开启 vapor/TS，按平台记录编译与运行。不要把 Node 检查通过写成蒸汽编译、六端或视觉验收通过；不要为让检查变绿自动扩大迁移豁免。

先读 [当前计划](docs/开发计划.md) 和 [项目规范](docs/项目规范.md)，按变更阅读 [基建与验证](docs/基建与验证.md)、[平台矩阵](docs/平台支持矩阵.md)、[问题清单](docs/迁移问题清单.md)。历史文档只在 docs/archive，用作问题背景。

## 执行要求

- 新通用组件采用 `.uvue` / `<script setup lang="ts">`；既有 UTS 按工作包迁移，原生插件保留必要 UTS。新 TS 实现先在独立样板验证，再按工作包接入主工程。
- props/emits/slots 按职责裁剪；业务流程不进入基础组件。组件在 `uni_modules/kit-ui/components/`，演示在 `pages-demo/`，路由同步 pages.json。
- 主题令牌、CSS 与命令式实色必须同源；检查 light/dark/auto 和默认无 Config 情形。
- 使用最小必要检查。基建变更运行 `npm run check`；组件变更另按平台矩阵使用真实 HBuilderX 构建与运行，不用热更新替代全量编译。
- 纯函数测试导入真实源码。持续资源有取消/释放，平台补丁写明版本、复现场景与移除条件。
- [项目技能索引](.cursor/skills/README.md) 只负责场景流程；Cursor rules 是项目规范的精简入口。用户本次明确要求优先于仓库历史规则。
