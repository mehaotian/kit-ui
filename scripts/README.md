# 开发脚本

当前命令与真实构建边界统一见 [基建与验证](../docs/基建与验证.md)。

- check-project.mts：路由、当前文档/AI链接、迁移特征增量与本期依赖约束。lib/component-docs.mts 校对公开 Props/Events/Slots 与使用手册，拒绝漏项/失效/合并项及破损示例语法、失效组件属性/事件；它不能证明文案语义、运行行为或跨端支持。
- check-demos.mts：抽取 40 个正式示例、首页和 App 共 42 份 setup 脚本，并检查 main.ts，使用真实 TS 依赖和路径别名检查；不替代模板属性、运行行为和各端编译。
- component-compatibility.json：固定 d642894 的 46 个原公开组件 Props/Events/Slots 名称基线，无效声明例外有依据；不随重构自动重建。
- demo-scenarios.json / lib/demo-scenarios.mts：固定 39 个既有正式页面的 294 个场景标题，不允许删场景掩盖能力缩减；标题覆盖不等于功能可用。
- migration-baseline.json：记录既有旧语法特征，禁止自动扩容掩盖新债务。
- doctor.mts：指定 Dev/插件指纹与目标 vapor/TS 诊断；默认检查根工程，doctor:sample 检查独立样板。诊断不能代替编译。
- generate-theme.mts：从唯一 TS 令牌源生成 SCSS、旧样式变量和根/样板 theme.json；check:theme 比对精确内容。
- prepare-vapor.mts：将真实模块与完整 pages-demo 同步到忽略的消费副本，并比对模块 SHA-256；构建输入摘要包含正式页面，不手改副本。
- build-vapor.mts：真实 HBuilderX-dev 全量编译，--root 直接检查正式根工程，--consumer 检查最小消费，默认检查回归工程；证据分别保存在对应工程 unpackage/verification。先确认目标工程无活动运行会话，再处理其输出；联合日志/退出码/新产物与蒸汽/TS 模式判定结果，记录警告和源码摘要。
- Rate/Slider 实际源码已改为标准 TS；删除 test-register.mjs/test-uts-loader.mjs，测试不再依赖 UTS 转译适配。
- generate-icons.mts：从 JSON 与 TTF 同源生成 TS 映射和字体 base64，无时间戳；check:icons 精确比对。旧 generate-icon-config.js 已删除。
- check-icon-pairs.js：历史配对报告工具，会写报告文件，非CI门禁。

复制算法的三个旧测试脚本已删除，命令 test:slider/test:rate/test:icons 对应 tests 中的真实源码断言。

- lib/consumer.mts：从六组件入口追踪实际 TS/uvue/Sass/字体闭包，生成无全局样式的最小消费副本；build-vapor --consumer 使用同一构建判定。
- lib/evidence.mts：按资源类型统计字节/gzip 与 SHA-256，拒绝失败/过期构建证据。
- verify-foundation.mts：运行当前 check，验证两种配置的六端构建快照与 Web 节点/基础回归证据；失败、缺失或源码/输入/编译器/产物摘要变化时返回非零。当前预览只用 Web，不启动真机，原生运行待后续验收。
