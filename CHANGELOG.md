# 变更记录

## Unreleased

### Web 样式回归（2026-12-11）

- 修复 Tag 关闭区边框/居中，默认填充、描边和文字形态采用同源柔和色对，保留强调与自定义能力。
- 修复 Button 插槽/渐变按压无反馈、圆形 block 冲突与文字居中；Config 示例按行排列、换行并留间距。
- 修复 Icon padding/border 压缩字形与 Divider 横向宽度塌缩；保留原场景、尺寸和插槽职责。仅检查 Web，未操作 Android，未提交代码。

### M2.7 正式根工程 Web（2026-12-08）

- 根 App/main.ts/manifest 接入蒸汽、TS、隔离 2.0；保留 AppID、平台配置、原首页分类和全部正式示例。
- 修复 uni.scss 前置 @import 导致组件 @use 顺序报错；公共演示样式与根/样板主题同源，颜色页直接消费调色板。
- 增加正式根工程全量构建 profile 和输入摘要，Web 门禁拒绝 VDOM/非 TS 结果；首页/App/main 纳入 TS 和配置检查。仅验证 Web，未操作 Android，代码未提交。

### M2.6 兼容纠偏与完整正式示例（2026-12-08）

- 保留 TS/主题/取消治理，恢复 Grid 路由/点击/追加插槽、合法长度单位、Collapse 旧事件形状、Overlay 实例方法、Tabs 阈值、Input 前缀插槽与 Text 空格/解码。
- 恢复原生 Button 公共样式入口、原尺寸、Tag 浅底 filled 与 Divider 圆点等有效设计；强色 Tag 保留为 solid。
- 恢复 39 页 294 个正式场景，保留 PullRefresh 实验页；40 页迁移 TS 并直接进入 Web 编译。保留真实异步请求入口并增加任务取消，修正旧失效图标与自有 CDN 输入。
- FormItem 在原有根节点预留一行规则提示空间，避免失焦校验使首次提交点击落空；不增加空节点。
- 纠正文档语义并链接完整示例，增加固定 API/场景覆盖守卫与正式示例 TS 检查；不将源码/标题覆盖或 Web 检查写成多端验收。

### M2.4 展示、布局、时间轴与 CDN 演示（2026-12-08）

- Text/Avatar/Empty/Tag/Divider/Card、Row/Col/Grid/GridItem、Timeline/TimelineItem 共 12 项改 setup/TS 与同源亮暗，删除重复包装/SCSS/无消费工具、旧 Timeline 副本与单条 Grid 问题文件。
- 修复格式化非法值/零值、小数位、邮箱与码点边界，动态 gutter/断点/列数、头像换源和时间轴注册释放；Tag 关闭与点击分离。
- Image 示例改用自有 CDN 的固定 seed 照片、PNG 头像，Avatar/Swiper 示例同步，并添加 Web 图片专页和展示回归页。
- 修正纯 TS Web 导出检查，以最终导出与新入口/JS 联合判定，补失败场景；原生验证边界不变。代码留待 review，未提交。

### M2.3 导航、轮播及图片/徽标依赖（2026-12-08）

- Tabs/TabPane/TabsNavWrap、Swiper/SwiperItem/SwiperItemBody、Navbar 及实际 Image/Badge 依赖改 setup/TS；删除纯转发 TabsNavBody、独立 line-indicator、重复 UTS 工具和样式壳。
- Tabs 修复共享索引、0/字符串、非 lazy 状态保留、独立 destroyOnHide；新增可取消异步 beforeChange，合并导航模板、query 和原生横向滚动。
- Swiper 统一 list 原生直子项、标准对象与空数组语义，修复字符串图片生成伪文案、边界假 change、程序切屏/原生回声重复派发；页面隐藏暂停自动播放。
- Image 换源/备用图拒绝旧回调并删除防抖；Navbar 删除状态栏/三列壳，测量真实操作尺寸；Badge 简化独立节点并使用亮暗语义色对。
- 显式保留可选 Boolean 的 undefined 继承语义，同步修正 Popup 默认安全区，并写入规范与 AI 精简规则。同步六个正式示例、Web navigation 集成页和实际源码回归；本批仍保留工作区待 review。

### M2.2 评分、滑块与反馈组件（2026-12-08）

- Rate/Slider/Overlay/Popup/Modal/Toast/RingSpinner/Loading/LoadMore 与内部 Range/Motion 改 setup/TS；同步正式示例/API 和 Web 组合入口。
- Slider 单值直接使用原生 slider，范围版减少布局/拇指装饰层，增加拖动取消、过期测量保护与 Web 拖动监听释放；Rate 删除多余星组容器并接通字段校验。
- 共享弹层 presence/活动层和关闭守卫，移除版本分叉的逐属性动画与冗余全屏容器；修复 Modal Promise 拦截调用两次、Popup beforeClose/安全区显式 false、Toast 相同内容重复提示不重计时。
- Loading 五种效果共用 CSS 动画渲染，RingSpinner 保留兼容入口；LoadMore 状态直接使用最少必要节点。
- 删除 Form 最后 UTS 过渡入口、旧类型/动画工具、五个重复 Loading 私有组件及 Node UTS 测试加载器；源码测试直接导入实际 TS。迁移期检查只覆盖必要源码/类型/Web，多端及专项集中执行，代码未提交。

### M2.1 表单与选择组件（2026-12-08）

- 按用户新顺序先完成全库迁移，再统一多端和组件专项；迁移中保留必要源码/类型/Web 编译检查。
- Form/FormItem 改 setup/TS、直接读取标准对象并保留规则回调；修复 0/false、数字前缀误判、规则污染、重复 prop 和异步取消/过期提交，合并全表深监听。
- Textarea 复用 Input 事件模型，保留 maxlength=0、只读文本与按需工具，删除延迟 blur 与重复校验；Input 接通字段错误状态。
- Checkbox/Radio 及 Group、Switch 改同源亮暗与原生按钮交互，删除值镜像/纯装饰层/旧 App 样式动画分支；修复组边界与事件误报。
- 同步正式表单示例/API 和蒸汽集成页，新增实际源码校验/取消测试；当前 Dev 更新到 5.42，平台专项结果保留待验，未新增本地提交。

### M1.4 开发基建收口（2026-12-07）

- 增加六组件最小消费配置，追踪真实 TS/样式/字体依赖，验证无需旧 UTS 和 demo 全局样式。
- 构建记录增加 JS/CSS 原始字节与 gzip、字体/字节码统计，保存校验过的产物快照，避免运行调试覆盖编译证据。
- 增加 foundation:verify，拒绝失败/缺失/过期的源码、验证输入、工具链和产物证据；补充实际依赖与证据失效测试。
- 按用户要求用 Web 预览与实测节点，暂缓 Android 真机操作；正式根入口与组件实现本轮未改，结果见基建文档和平台矩阵。

### M1.3b Input/Cell（2026-12-07）

- Input 改 setup/TS，默认原生单字段，清除/显隐原生按钮、同源亮暗主题；只读改为可选择的非编辑文本，去掉延迟 blur 与重复 change 校验。
- 精简 Cell 为按需标题/值/说明和根分割边框，恢复 value/default slot/required；CellGroup 同步 TS、响应式主题/边框和注册释放。
- 新增字段注入契约样板、输入提交/清除和边框注册源码测试；主工程 Input/Cell 页面同步 TS 与新 API，旧根入口仍待整体迁移。

### M1.3a Icon/Button（2026-12-07）

- Icon 改为 TS 单 text/image 节点、CSS 动画与共享主题实色；删除逐帧 JS、全量主题导入及未生效全局配置。
- 图标映射与字体 base64 从 JSON/TTF 确定性生成；修复搜索、原型属性名误命中与枚举，微信字体改为 App 单次初始化，可显式重试。
- Button 改用原生 button 承载文案、禁用和 loading；图标形态保留必要定位容器，默认不增加外壳。
- 接入同源亮暗前景/背景色对、局部主题、默认焦点与单次事件；迁移 API/节点职责与平台限制同步文档。

### M1.2 令牌与主题上下文（2026-12-07）

- 将 TS/SCSS/旧变量与样板导航主题统一到 tokens.ts，新增生成同步检查与严格主题类型检查。
- 校准默认语义颜色和亮暗前景色对，最小字号调整为 12px；字体 sm 为 13px。
- Config 改为零节点 setup/TS：light/dark/auto、嵌套、对象替换/删键、分模式覆盖；新组件按需消费主题。
- 共享 App/宿主主题监听并按 ID 释放；局部模式不改全局外观，旧 kit-theme 由单处桥接。
- 增加真实 Config 独立场景、Vue 源码测试与主工程演示；构建前拒绝覆盖活动运行会话。

### M1.1 工具链与样板（2026-12-04）

- 使用指定 HBuilderX-dev 5.41，诊断同时核对内置编译插件版本与构建指纹。
- 增加独立 TS/蒸汽/隔离 2.0 样板，消费真实 UTS k-text，提供亮暗与配置替换探针。
- 增加真实多端构建入口，清理目标旧产物，联合日志/退出码/入口与字节码验收，保存源码摘要及警告。
- 路由/迁移守卫与格式检查覆盖新样板；新增 CLI 误报与鸿蒙完整产物的失败场景测试。
- 同步 AI 入口与开发计划；旧主工程仍待迁移，具体平台结果与限制见平台矩阵。

### 基建（2026-12-04）

- 建立 AGENTS、当前项目规范、分阶段计划与统一文档入口，归档旧 VDOM/早期规划。
- 更新 5 份规则与 9 个项目技能，明确蒸汽/TS、暗色、最少节点及验证范围。
- 新增 lock、Node 质量门禁、迁移债务基线、环境诊断及基础 CI。
- 以真实源码测试替换 Slider/Rate 的算法副本，新增图标映射严格断言。
- 移除仅输出提示的 dev/build 命令和重复测试别名；当前真实构建通过 HBuilderX 执行。

本批未切换运行工程的 vapor 开关；新的六端、暗色、视觉与性能验收未完成。候选工具链和后续状态以 docs/开发计划.md 与平台矩阵为准。
