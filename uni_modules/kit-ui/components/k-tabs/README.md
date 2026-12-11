# k-tabs 标签页

提供选项导航、受控切换与面板挂载策略，搭配 TabPane 使用。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const active = ref<string | number>('overview')
const beforeChange = async (name: string | number) => name !== 'locked'
</script>
<template>
  <k-tabs v-model="active" lazy :before-change="beforeChange">
    <k-tab-pane name="overview" title="概览"
      ><k-text text="概览内容"
    /></k-tab-pane>
    <k-tab-pane name="details" title="详情" :badge="12"
      ><k-text text="详情内容"
    /></k-tab-pane>
    <k-tab-pane name="locked" title="暂不可访问"
      ><k-text text="等待授权"
    /></k-tab-pane>
  </k-tabs>
</template>
```

## 使用说明

valueType=name 按 name 匹配，index 按索引匹配；数字与字符串严格区分。空 name 使用当前注册索引，推荐明确唯一 name。无效值/移除当前项回退首个启用项，只请求更新 model，不伪造用户事件；全部禁用时无激活项。可重排 v-for 传唯一 key、name 和 order。

非 lazy 挂载全部面板并隐藏非当前项；lazy 只在首次访问时挂载并保留；destroyOnHide 独立决定隐藏即销毁。Pane 的 lazy 省略时继承父级，显式 false 可覆盖。

beforeChange(name,index) 可同步或异步返回；false、异常或拒绝阻止切换。快速选择只接受最后请求，外部值/配置改变、隐藏或卸载使旧等待失效。点击当前项仅 click。导航支持左右/Home/End 跳过禁用项；读屏和原生焦点实际支持见平台记录。

## API

### Props

| 属性           | 类型              | 默认值     | 说明                                                           |
| -------------- | ----------------- | ---------- | -------------------------------------------------------------- |
| modelValue     | `TabValue`        | `''`       | v-model 当前值                                                 |
| valueType      | `string`          | `'name'`   | name / index                                                   |
| type           | `string`          | `'line'`   | line / card / button                                           |
| size           | `string`          | `'medium'` | small / medium / large                                         |
| animated       | `boolean`         | `true`     | 启用指示线过渡                                                 |
| stretch        | `boolean`         | `false`    | 均分选项宽度；显式 scrollable=true 时使用内容宽度              |
| swipeThreshold | `number`          | `5`        | 项数超过阈值时滚动；未超出均分，实际溢出仍可滚动；stretch 优先 |
| scrollable     | `boolean`         | `false`    | 内容宽度布局；溢出可横向滚动                                   |
| lazy           | `boolean`         | `false`    | 面板首次访问时才挂载                                           |
| destroyOnHide  | `boolean`         | `false`    | 隐藏面板时销毁内容，与 lazy 独立                               |
| duration       | `number`          | `300`      | 过渡时长，毫秒                                                 |
| lineWidth      | `string`          | `''`       | 指示线宽度，非负 px；空时根据按钮内容计算                      |
| lineHeight     | `string`          | `'2px'`    | 指示线高度                                                     |
| activeColor    | `string`          | `''`       | 选中文字/指示线颜色                                            |
| inactiveColor  | `string`          | `''`       | 未选中文字颜色                                                 |
| background     | `string`          | `''`       | 导航背景                                                       |
| beforeChange   | `TabBeforeChange` | 未指定     | (name, index) → boolean / void 或对应 Promise                  |
| disabled       | `boolean`         | `false`    | 禁用用户交互                                                   |
| customStyle    | `string`          | `''`       | 根节点附加样式                                                 |
| customClass    | `string`          | `''`       | 根节点附加类名                                                 |
| label          | `string`          | `'标签页'` | 标签文本                                                       |

类型定义与值域以 [k-tabs.uvue](../k-tabs/k-tabs.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件              | 参数（按顺序）                  | 说明                                   |
| ----------------- | ------------------------------- | -------------------------------------- |
| update:modelValue | `value: TabValue`               | v-model 值更新请求                     |
| change            | `name: TabValue, index: number` | 守卫允许后的切换请求，参数 name、index |
| click             | `name: TabValue, index: number` | 启用项被点击，包括当前项               |

### Slots

| 名称      | 说明         |
| --------- | ------------ |
| nav-left  | 导航左侧内容 |
| nav-right | 导航右侧内容 |
| default   | TabPane 子项 |

## k-tab-pane API

### Props

| 属性        | 类型       | 默认值  | 说明                                       |
| ----------- | ---------- | ------- | ------------------------------------------ |
| name        | `TabValue` | `''`    | 唯一标识；空时使用当前注册索引             |
| title       | `string`   | `''`    | 标题文本                                   |
| disabled    | `boolean`  | `false` | 禁用用户交互                               |
| dot         | `boolean`  | `false` | 显示红点                                   |
| badge       | `TabValue` | `''`    | 徽标内容                                   |
| icon        | `string`   | `''`    | 标题前图标                                 |
| lazy        | `boolean`  | 未指定  | 省略继承 Tabs；显式 false 可关闭父级懒加载 |
| order       | `number`   | 未指定  | 动态重排顺序；省略为注册顺序               |
| customStyle | `string`   | `''`    | 根节点附加样式                             |

类型定义与值域以 [k-tab-pane.uvue](../k-tab-pane/k-tab-pane.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

无组件自定义事件。

### Slots

| 名称    | 说明     |
| ------- | -------- |
| default | 面板内容 |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式tabs演示](../../../../pages-demo/tabs/tabs.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、视觉类型、自定义颜色、尺寸、徽标、图标+标题、滚动导航、禁用、切换拦截、懒加载、导航附加区、动态增删Tab、按索引绑定。
