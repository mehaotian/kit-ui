# kit-ui

基于 uni-app x 的跨端 UI 组件库，正在升级到蒸汽模式与标准 TypeScript。目标是丰富的组件覆盖、统一现代视觉、完整暗色以及可验证的各端性能。

**当前进度：M0 基建已建立；现有演示仍使用原 UTS/VDOM 工程，蒸汽与六端验收尚未完成。** 本期使用中文，不接入多语言。

## 开发

Node.js >=22.14.0，npm 使用仓库 lock 文件：

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run check
npm run doctor
```

`check` 执行基建类型检查、格式检查、迁移特征/文档/路由检查及真实源码纯函数测试。它不包含 HBuilderX 构建。`doctor:strict` 要求候选正式版环境和已开启 vapor；当前 M0 阶段预期不会通过。

用 HBuilderX 打开本仓库并运行演示；升级候选为 5.38.2026113003，尚需 M1 验证。完整步骤见 [基建与验证](docs/基建与验证.md)。已移除仅 echo 的 dev/build 命令，避免将提示文字当构建结果。

## 文档与协作

- [开发计划与当前状态](docs/开发计划.md)
- [项目规范](docs/项目规范.md)
- [文档索引](docs/README.md)
- [平台支持矩阵](docs/平台支持矩阵.md)
- [AI 协作入口](AGENTS.md)

组件源码与各组件 README 位于 `uni_modules/kit-ui/components/`；组件 API 文档描述当前实现，旧验收结果不代表已完成蒸汽迁移。消费接入需要等 M1 样板与独立消费项目验证后给出新基线说明。

## 许可

仓库代码按 [MIT License](LICENSE) 发布；第三方字体和资源的来源/许可记录纳入发布检查。
