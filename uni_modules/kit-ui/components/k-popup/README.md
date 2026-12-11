# k-popup 弹出层

提供四向与居中定位、遮罩、安全区和按需挂载。

## 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
const show = ref(false)
</script>
<template>
  <k-button text="选择内容" @click="show = true" />
  <k-popup v-model:show="show" position="bottom" round closeable>
    <k-text text="弹层内容" />
    <k-button text="完成" @click="show = false" />
  </k-popup>
</template>
```

## 使用说明

position 可为 top / bottom / left / right / center。居中默认宽 86%，侧向尺寸随 width/height 配置；bodyPadding='0' 去除内容内边距与其包装层。lazyRender 决定是否首次打开才挂载，destroyOnClose 决定关闭后是否销毁，两者独立。

关闭图标、遮罩等内部关闭请求经过 beforeClose；返回 false、抛出异常或 Promise 拒绝都会保留弹层。等待中锁定重复操作，show/handler 变化、页面隐藏或卸载使旧结果失效。外部直接改 show 或调用 close() 绕过守卫。

安全区未指定时按 position/defaultSafeArea 推导；显式 false 必须生效。默认自动分配活动层，zIndex>0 使用显式值。当前尚未提供完整焦点圈定、焦点恢复、Esc/系统返回和背景滚动锁定，相关平台能力见集中验收与问题记录。

## API

### Props

| 属性                | 类型                 | 默认值         | 说明                                                                           |
| ------------------- | -------------------- | -------------- | ------------------------------------------------------------------------------ |
| show                | `boolean`            | `false`        | 受控显隐状态                                                                   |
| position            | `string`             | `'bottom'`     | top / bottom / left / right / center                                           |
| overlay             | `boolean`            | `true`         | 显示遮罩                                                                       |
| overlayOpacity      | `number`             | `0.5`          | 遮罩透明度，范围 0–1                                                           |
| closeOnClickOverlay | `boolean`            | `true`         | 点击遮罩请求关闭                                                               |
| round               | `boolean`            | `false`        | 使用大圆角                                                                     |
| duration            | `number`             | `300`          | 过渡时长，毫秒                                                                 |
| zIndex              | `number`             | `0`            | 0 自动分配，正值显式指定                                                       |
| safeAreaInsetTop    | `boolean`            | 未指定         | 未指定时按位置/策略推导；显式 false 关闭                                       |
| safeAreaInsetBottom | `boolean`            | 未指定         | 未指定时按位置/策略推导；显式 false 关闭                                       |
| defaultSafeArea     | `boolean`            | `true`         | 启用默认安全区策略                                                             |
| bgColor             | `string`             | `''`           | 背景色；空时使用主题                                                           |
| closeable           | `boolean`            | `false`        | 显示关闭图标                                                                   |
| closeIcon           | `string`             | `'close-line'` | 关闭图标名称                                                                   |
| closeIconPosition   | `string`             | `'top-right'`  | top-left / top-right / bottom-left / bottom-right                              |
| zoom                | `boolean`            | `true`         | center 时启用缩放过渡                                                          |
| lazyRender          | `boolean`            | `true`         | 首次打开前不挂载内容                                                           |
| destroyOnClose      | `boolean`            | `false`        | 关闭过渡结束后销毁内容                                                         |
| width               | `string`             | `''`           | 宽度，空时使用默认布局                                                         |
| height              | `string`             | `''`           | 高度，空时使用默认布局                                                         |
| customStyle         | `string`             | `''`           | 根节点附加样式                                                                 |
| bodyPadding         | `string`             | `'16px'`       | 内容内边距；0 移除内层包装                                                     |
| beforeClose         | `BeforeCloseHandler` | 未指定         | 关闭原因回调，返回 boolean / void / null 或对应 Promise；类型见 close-guard.ts |
| label               | `string`             | `'弹出层'`     | 弹层可访问名称                                                                 |
| layerBase           | `number`             | `2000`         | 自动层级的语义下限，通常无需修改                                               |

类型定义与值域以 [k-popup.uvue](../k-popup/k-popup.uvue) 的 Props 为准；关联类型从同目录 TS 文件或对应依赖导入。

### Events

| 事件         | 参数（按顺序）   | 说明                                                |
| ------------ | ---------------- | --------------------------------------------------- |
| update:show  | `value: boolean` | 显隐状态更新请求                                    |
| open         | 无               | 开始打开                                            |
| opened       | 无               | 打开过渡结束                                        |
| close        | 无               | 开始关闭                                            |
| closed       | 无               | 关闭过渡结束                                        |
| clickOverlay | 无               | 点击遮罩；是否关闭由 closeOnClickOverlay 与守卫决定 |

### Slots

| 名称    | 说明                       |
| ------- | -------------------------- |
| header  | 面板头部，位于内容包装之外 |
| default | 面板内容                   |

### 实例方法

| 方法    | 返回值 | 说明                                  |
| ------- | ------ | ------------------------------------- |
| open()  | void   | 请求更新 show=true                    |
| close() | void   | 请求更新 show=false，绕过 beforeClose |

## 主题与平台

默认跟随宿主亮暗模式，可通过 [Config](../k-config/README.md) 设置局部 light/dark/auto 与令牌覆盖。自定义颜色需同时考虑前景与背景对比度。各端编译、运行及尚未验证的能力见 [平台支持矩阵](../../../../docs/平台支持矩阵.md)。

## 完整示例

[正式popup演示](../../../../pages-demo/popup/popup.uvue) 保留原使用场景并迁移为 TS，可在 Web 回归工程的同路径访问。

包含：基础用法、弹出位置、状态用法、边界用法、k-overlay独立用法。
