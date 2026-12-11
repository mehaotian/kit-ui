# kit-ui

基于 uni-app x 的跨端 UI 组件库，正在升级到蒸汽模式与标准 TypeScript。目标是丰富的组件覆盖、统一现代视觉、完整暗色以及可验证的各端性能。

**当前进度：M2 全库组件迁移。先完成全部既有组件及依赖的蒸汽/TS 迁移与缺陷优化，再集中进行多端和组件专项验收。** M0/M1.1 已本地提交，后续工作区待 review；预览使用 Web，暂不操作 Android 真机。独立回归工程位于 examples/vapor，正式根工程已接入蒸汽/TS，可直接运行。本期中文，不接入多语言。

## 开发

Node.js >=22.14.0，npm 使用仓库 lock 文件：

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run check
npm run doctor
```

`check` 执行基建类型检查、格式检查、迁移特征/文档/路由检查及真实源码纯函数测试。它不包含 HBuilderX 构建。`doctor:strict` 检查根工程，仍会因 vapor 未开启而失败；`doctor:sample` 严格检查独立样板与指定 Dev 工具链指纹。

本期使用 HBuilderX-dev **5.42.2026120801-dev**，同时固定内置编译插件版本与构建指纹。独立样板的准备、真实构建与运行步骤见 [样板说明](examples/vapor/README.md)；平台结果见 [支持矩阵](docs/平台支持矩阵.md)。完整质量门禁见 [基建与验证](docs/基建与验证.md)。

## 文档与协作

- [开发计划与当前状态](docs/开发计划.md)
- [项目规范](docs/项目规范.md)
- [文档索引](docs/README.md)
- [平台支持矩阵](docs/平台支持矩阵.md)
- [AI 协作入口](AGENTS.md)

组件源码与各组件 README 位于 `uni_modules/kit-ui/components/`；组件 API 文档描述当前实现，旧验收结果不代表已完成蒸汽迁移。M1 基建已建立独立消费样板；当前 48/48 个目录主组件及其通用依赖已改为 setup/TS，40 页正式示例已恢复并接入 Web 编译宿主，正式根入口已接入并通过 Web 编译，多端/专项支持以集中验收结果为准。

## 许可

仓库代码按 [MIT License](LICENSE) 发布；第三方字体和资源的来源/许可记录纳入发布检查。

正式项目 Web：在 HBuilderX-dev 打开仓库根目录运行到浏览器。命令行全量检查用 `npm run vapor:build -- web --root`，先停止本项目活动 Web 运行；脚本不会自动停止其他项目/设备。`uni.scss` 仅声明变量/模块，组件样式使用 @use。根工程证据在根 unpackage/verification，回归样板证据仍在 examples/vapor/unpackage/verification。
