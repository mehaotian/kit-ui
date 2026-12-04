# M1 蒸汽独立消费样板

工具链为项目指定的 HBuilderX-dev，完整版本与插件指纹见根目录 [project.config.json](../../project.config.json)。此工程独立于旧 demo，不引入其 App 全局样式。主工程仍是待迁移的 UTS/VDOM 基线。

## 使用

在仓库根目录执行：

```sh
npm run doctor:sample
npm run vapor:prepare
npm run vapor:build -- app-android
npm run vapor:build -- app-ios
npm run vapor:build -- app-harmony
npm run vapor:build -- web
npm run vapor:build -- mp-weixin
npm run vapor:build -- mp-alipay
```

构建命令会同步当前真实库源码到本目录的 uni_modules/kit-ui，并比对 SHA-256；该目录为忽略的生成副本，不在此处编辑库代码。若发现非脚本管理的同名目录，会拒绝覆盖。

AppID 来自本机 HBuilderX 创建的蒸汽模板；其他账号使用时，在 HBuilderX 中为自己的样板获取 AppID。占位 ID 可能被本地 Web 发行构建拒绝，不能据此推断组件编译失败。

App 与小程序用 compile-only，Web 用本地发行构建并关闭网页托管上传。每个目标串行执行，重建前清除该目标的旧输出；HBuilderX 可能仍启动自身的编译服务。日志、版本、源码摘要、生成文件数/字节数和结果写入 unpackage/verification。结果同时检查 CLI 退出码、成功日志与新生成的入口/字节码，不根据退出码 0 单独判定成功。

本机沙箱中 Qt 处理器探测可能阻止 CLI 启动；在正常本机终端或获准的本机执行环境运行同一命令。不要用修改编译参数或跳过结果校验掩盖环境失败。

## 运行检查

HBuilderX-dev 打开此目录，完整运行至目标设备或宿主。检查：

1. 默认探针应为灰蓝文字；App 中同名红色 class 不应穿透组件，验证隔离 2.0。
2. 切换 light/dark；auto 跟随系统 prefers-color-scheme，检查背景和文字同步变化。
3. 替换配置对象后变为紫色，恢复后回到当前模式；探针自身只有一个 text 节点。
4. 既有 k-text 应显示带 KIT_UI_SOURCE_CONSUMER 标记的文本，验证 TS 页面消费真实 UTS 组件。

探针仅用于验证编译器/运行时能力，不是公开主题 API，也不意味着旧 k-text 已完成暗色迁移。编译、运行、视觉和性能分别记录到 [平台矩阵](../../docs/平台支持矩阵.md)；产物字节数只是样板输出量，不作为库独立包体或 release 性能。
