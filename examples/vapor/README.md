# M1 蒸汽独立消费样板

工具链为项目指定的 HBuilderX-dev，完整版本与插件指纹见根目录 [project.config.json](../../project.config.json)。此工程为编译/回归宿主。M2.6 起同步消费真实 pages-demo 的 40 个完整正式页面，并显式引入演示公共样式；库组件自身仍不依赖演示样式。M2.7 主工程根 App/main.ts/manifest 已切换，可直接运行根项目。当前先完成全库组件源码迁移，使用 Web 做必要编译/页面加载，多端及组件专项留到整体完成后统一验收。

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

App 与小程序用 compile-only，Web 用本地发行构建并关闭网页托管上传。每个目标串行执行；构建前确认样板没有活动运行会话，再同步模块并清除该目标的旧输出。存在 GUI/CLI 运行会话时先停止，脚本不会自动中断；HBuilderX 可能仍启动自身的编译服务。日志、版本、源码摘要、生成文件数/字节数和结果写入 unpackage/verification。结果同时检查 CLI 退出码、成功日志与新生成的入口/字节码，不根据退出码 0 单独判定成功。

本机沙箱中 Qt 处理器探测可能阻止 CLI 启动；在正常本机终端或获准的本机执行环境运行同一命令。不要用修改编译参数或跳过结果校验掩盖环境失败。

## M1.2 主题场景

首页点击“查看主题上下文样例”，进入 pages/theme/theme。这里消费真实的零节点 Config 与 useKitTheme；按需 SCSS 和 TS 实色来自同一 tokens.ts。样例包括无 Config、嵌套继承、固定 light、独立 auto、分模式对象替换、删键回退、卸载与重挂载。卡片内 CSS 主色与“实色”文字应始终相同，固定 light 的卡片不应继承外层暗色背景。

应用默认 App 主题为 auto；Web/微信/支付宝启用 darkmode，导航栏/页面底色通过同源生成的 theme.json 跟随宿主。局部 Config 不修改应用导航栏或系统外观。完整 API 和新组件消费方式见 [Config 文档](../../uni_modules/kit-ui/components/k-config/README.md)。修改 tokens.ts 后执行 npm run generate:theme；check:theme 只检查同步，不自动覆盖手改的产物。

## M1.3a Icon/Button 场景

首页“查看图标与按钮样例”展示六种语义按钮、图标、loading、禁用、紧凑/通栏/圆形与文本 slot。计数器用于检查点击、Enter/空格是否只触发一次；禁用/加载不增加计数。切换亮暗或局部主题时图标/按钮前景背景应同步。内置 searchIcons(' CHECK ') 返回 18 项。动画可卸载重挂载，页面隐藏时暂停。普通按钮模板仅有一个 button，字体图标一个 text；图标按钮的额外定位容器职责见组件 README。微信字体在样板 App onLaunch 只初始化一次。

## M1.3b Input/Cell 场景

首页“查看输入与单元格样例”消费正式 Input/Cell/CellGroup 源码。覆盖输入/失焦/清除事件、密码、禁用/只读、maxlength=0、前后缀/错误说明、上下文禁用与校验、Cell value/default slot、键盘激活、分组删项与响应式边框。field-host 是样板 provider，验证既有字符串注入契约，不代表完整 Form 已迁移。原生只读为文本展示，复杂重排显式传 Cell border，详见组件 README。

## M1.1 探针运行检查

HBuilderX-dev 打开此目录，完整运行至目标设备或宿主。检查：

1. 默认探针应为灰蓝文字；App 中同名红色 class 不应穿透组件，验证隔离 2.0。
2. 切换 light/dark；auto 跟随系统 prefers-color-scheme，检查背景和文字同步变化。
3. 替换配置对象后变为紫色，恢复后回到当前模式；探针自身只有一个 text 节点。
4. 既有 k-text 应显示带 KIT_UI_SOURCE_CONSUMER 标记的文本，验证 TS 页面消费真实组件（M2.4 后 Text 已改 TS）。

探针仅用于验证编译器/运行时能力，不是公开主题 API，也不意味着M1.1 当时的旧 k-text 已完成暗色迁移。编译、运行、视觉和性能分别记录到 [平台矩阵](../../docs/平台支持矩阵.md)；产物字节数只是样板输出量，不作为库独立包体或 release 性能。

## M1.4 开发基建验收

`npm run vapor:build -- <目标> --consumer` 按真实依赖闭包生成并编译 unpackage/consumer；该工程只有 baseline 路由，不带旧 UTS、旧样式入口或正式演示布局。此目录由脚本管理，不手改。baseline 按 case 和 count=1/100 分别测空白、Config、图标、普通/图标按钮、输入/只读/错误说明、Cell/值/分组；资源统计分原始字节、JS/CSS gzip、字体和字节码。

正式工程迁移前运行 `npm run foundation:verify`。基建验收条件、测量方式和未验证边界统一见[基建与验证](../../docs/基建与验证.md)；功能验证页不是最终组件库展示设计。

当前迁移预览只使用 Web，暂不操作 Android 真机。构建成功产物另存 verification/artifacts/<目标> 并校验摘要；原生仅编译结果与后续设备验收分别记录。

## M2.1 表单链路

首页“查看表单与选择组件”进入 pages/forms/forms，直接消费正式 Form/FormItem/Textarea/Checkbox/CheckboxGroup/Radio/RadioGroup/Switch，含 0/false、数量限制、禁用与亮暗切换。正式业务校验示例在 pages-demo/form-validate；本页只是迁移期集成入口，不提前声明专项验收。当前 Dev/插件指纹已更新到 5.42，历史 5.41 证据不会自动转为新版本结果。

## M2.2 评分、滑块与反馈链路

首页“查看评分滑块与反馈组件”进入 pages/feedback/feedback，直接消费正式 Rate/Slider/Overlay/Popup/Modal/Toast/RingSpinner/Loading/LoadMore。包含半星/只读、单值/范围/重叠、共享亮暗、方向弹层、异步关闭拦截计数、重复命令提示与五种加载效果。正式使用方式在各 pages-demo 和组件 README；此页只做迁移期编译/组合检查，多端手势/安全区/焦点/动画/性能仍待全库完成后统一验收。

## M2.3 导航、轮播与实际依赖

首页“查看导航与轮播组件”进入 pages/navigation/navigation（custom 导航），直接消费正式 Tabs/TabPane/TabsNavWrap、Swiper/SwiperItem/SwiperItemBody、Navbar、Image 和 Badge。包含共享亮暗、异步拦截、非 lazy 输入状态保留、显式顺序/删除、横向分类、轮播方法/单次 change/数据缩短和图片挂载。正式示例分别在 pages-demo/tabs、swiper、navbar、navbar-composite、image、badge；样板继续仅用于迁移期 Web 编译与最小组合回归。

## M2.4 展示、布局与 CDN 图片

首页“查看展示、布局与时间轴”进入 pages/display/display，消费正式的 12 个 TS 组件；“查看 CDN 图片示例”进入 pages/images/images，展示自有 CDN 的固定照片、裁切、PNG 头像、预览、空占位和按按钮启用的备用图失败场景。图片参数来自 devimg.cn 的 photo/avatar 文档，地址在 images.ts 中作为回归输入；正式示例在 pages-demo/demo-images.ts，不注入组件默认值。

本批仍仅有必要 Web 编译/组合检查，其他端文本、原生 query/交互/图片格式、时间轴连线与性能留待集中验收。

## M2.5 折叠与列表

首页“查看折叠、列表与刷新”进入 pages/containers/containers，直接消费最后四个主文件 Collapse/CollapseItem/List/PullRefresh。覆盖数字 0、多项展开/动态内容、列表状态/分页、外部加载与刷新头。正式示例为 pages-demo/collapse、list、pull-refresh，PullRefresh 仍标为实验能力，原生刷新同步问题集中验收。

库内 48 个目录主组件及实际通用依赖已切换 TS，并移除旧主题桥接。完整正式页面已恢复并接入本 Web 宿主，M2.7 根 App/main.ts/manifest 已接入；containers 回归页仍不是正式展示设计。组件使用文档、API 名称和正式场景覆盖由 quality 检查，不能替代语义与运行验收。

## M2.6 完整正式示例与兼容纠偏

pages-demo 为唯一正式示例源，prepare/build 自动复制到本工程，生成副本不可手改；pages.json 保留 10 条回归路由，并登记全部 40 条正式分包路由。首页提供完整 List、FormValidate 和原生 Button 样式入口；也可访问 `/#/pages-demo/<目录>/<页面>`。原 39 页 294 个场景保留，PullRefresh 继续提供实验示例，没有用最小回归页替换原功能。

恢复的内容包括列表完整加载链路/业务块/分组/自定义状态、表单规则/原生输入/密码确认/异步请求入口，以及完整展示变体。页面新增共享主题、可取消演示任务和自有 CDN 图片输入。Popup/Modal 的 Web 锁滚动仅因当前 Dev 的 page-meta 非 setup 编译缺陷采用演示适配；版本、复现和移除条件见问题 M20。

构建输入摘要现在包含真实正式页面；旧样板快照不代表这一范围已通过。具体检查结果与集中验收边界见 [基建与验证](../../docs/基建与验证.md) 和 [兼容性复核](../../docs/迁移兼容性复核.md)。

M2.7 起正式根工程可直接运行，根构建命令为 `npm run vapor:build -- web --root`；本工程继续承担回归和独立消费，不代替正式根项目验证。
