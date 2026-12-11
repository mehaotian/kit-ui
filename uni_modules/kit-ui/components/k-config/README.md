# k-config 主题上下文

为后代组件提供局部主题，**不创建布局节点**。默认插槽可包含多个组件；不使用 Config 时组件默认跟随宿主主题。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type {
  ThemeConfig,
  ThemeMode,
} from '@/uni_modules/kit-ui/theme/context.ts'

const mode = ref<ThemeMode>('auto')
const theme = ref<ThemeConfig>({
  colorPrimary: '#4338ca',
  dark: { colorPrimary: '#a5b4fc' },
})
</script>

<template>
  <k-config :mode="mode" :theme="theme">
    <k-text type="primary" text="主题文字" />
    <k-config mode="light">
      <k-text text="固定亮色，继承祖先的定制令牌" />
    </k-config>
  </k-config>
</template>
```

## API

### Props

| 属性  | 类型                          | 默认值 | 说明                             |
| ----- | ----------------------------- | ------ | -------------------------------- |
| mode  | `'light' \| 'dark' \| 'auto'` | 未指定 | 省略继承上层；最外层为 auto      |
| theme | `ThemeConfig`                 | 未指定 | 继承祖先覆盖；无覆盖使用内置令牌 |

### Events

无组件自定义事件。

### Slots

| 名称    | 说明                                 |
| ------- | ------------------------------------ |
| default | 需要局部主题的子内容；不创建布局节点 |

## 主题定制

`theme` 的顶层是 `ThemeOverrides`，可附加 `light`、`dark` 两组同类型覆盖。令牌键由 [tokens.ts](../../theme/tokens.ts) 推导，例如 colorPrimary、bgColor、textColorPrimary、spacingMd。使用字符串值，`'0'` / `'0px'` 有效；未知键和空值忽略。

同一令牌的优先级：当前模式默认值 → 祖先主题覆盖 → 本层顶层覆盖 → 本层对应 light/dark 覆盖。每层都按最终解析的模式取值，因此嵌套固定 light 会使用祖先的 light 定制，不会带入整套 dark 默认值。本层显式 auto 独立跟随宿主；省略 mode 才继承父模式。

支持直接修改、删除字段、替换整个 theme 对象和动态 mode。删除字段或设置 undefined 会撤销该层覆盖，回到祖先或默认值；没有已删除值的镜像残留。局部覆盖应保持前景/背景配对的对比度，内置色值测试不代表自定义颜色通过。

Config 的 class/style 没有可绑定的根元素。需要布局、背景或间距时，在有该职责的既有容器或消费组件上设置。

## 新组件消费

```vue
<script setup lang="ts">
import { useKitTheme } from '@/uni_modules/kit-ui/theme/context.ts'
const theme = useKitTheme()
</script>

<template>
  <text
    class="my-label"
    :class="`my-label--${theme.mode.value}`"
    :style="theme.style.value"
  >
    主题文字
  </text>
</template>

<style lang="scss">
@use '@/uni_modules/kit-ui/theme/tokens.generated.scss' as theme;
@include theme.k-theme(
  'my-label',
  (
    'color': 'text-color-primary',
  )
);
</style>
```

- `mode`：继承后的 light/dark/auto 策略，供组件的显式模式 class 使用。
- `resolvedMode`：实际 light/dark；`tokens` 是对应的完整只读实色/尺寸令牌，可用于原生属性、Canvas 等。
- `style`：当前层累计覆盖的 CSS 变量，只在上下文中转换一次。无覆盖时为空，不在每个组件重复输出全部令牌。
- `k-theme` mixin 只为传入属性生成默认、媒体查询和显式亮暗规则；不生成整套主题 class。普通文字的颜色应写在 text 等实际文字节点。

composable 在组件 setup 中调用，读取最近的祖先 Config；同一组件模板内写的 Config 影响其后代。无需 Config 也可直接调用，默认跟随宿主。涉及 CSS 和命令式实色的定制，通过 Config 或组件颜色 prop 保持一致。

## 宿主与生命周期

App 的 auto 读取应用主题 appTheme；应用配置 auto 时跟随 OS。Web/小程序读取 hostTheme。局部 Config 不调用 setAppTheme、不修改导航栏或系统外观。应用级策略由使用方配置：App 的 defaultAppTheme、Web/小程序的 darkmode，以及 pages.json/theme.json；独立样板提供了对应示例。

所有无上层 Config 的消费者共用一个平台主题监听，最后一个作用域销毁时通过 ID 解除；嵌套 Config 和子组件复用上层监听。反复挂载/卸载、对象替换和亮暗变化的测试见 [主题源码测试](../../../../tests/theme.test.mjs)。

`tokens.ts` 为唯一令牌源，运行 `npm run generate:theme` 生成 SCSS、旧变量兼容层和样板 theme.json，`npm run check:theme` 检查同步。生成文件不直接编辑。旧 SCSS 变量仅供既有样式编译，新的品牌/运行时定制使用 Config；直接改旧 SCSS 变量不会同步 TS 实色。

## 示例

[主工程演示](../../../../pages-demo/config/config.uvue)；独立蒸汽样板首页的“查看主题上下文样例”可检查无 Config、嵌套、固定 light、独立 auto、对象替换、删除恢复和卸载重挂载。

## 完整示例

[正式config演示](../../../../pages-demo/config/config.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：默认主题、自定义主题、橙色主题配置、动态主题切换。
