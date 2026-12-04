# 开发脚本

当前命令与真实构建边界统一见 [基建与验证](../docs/基建与验证.md)。

- check-project.mts：路由、当前文档/AI链接、迁移特征增量与本期依赖约束。
- migration-baseline.json：记录既有旧语法特征，禁止自动扩容掩盖新债务。
- doctor.mts：指定 Dev/插件指纹与目标 vapor/TS 诊断；默认检查根工程，doctor:sample 检查独立样板。诊断不能代替编译。
- prepare-vapor.mts：将真实模块同步到忽略的独立消费副本，并比对源码 SHA-256。
- build-vapor.mts：真实 HBuilderX-dev 全量编译，联合日志/退出码/新产物判定结果；记录警告与源码摘要，保存在样板 unpackage/verification。
- test-register.mjs / test-uts-loader.mjs：仅供Node测试导入三个现有.uts模块的标准TS子集，不提供uni/UTSJSONObject模拟。
- generate-icon-config.js：历史图标生成器，暂保留；时间戳/UTS模板与搜索缺陷在迁移问题M02/M12中，M1更新。
- check-icon-pairs.js：历史配对报告工具，会写报告文件，非CI门禁。

复制算法的三个旧测试脚本已删除，命令 test:slider/test:rate/test:icons 对应 tests 中的真实源码断言。
