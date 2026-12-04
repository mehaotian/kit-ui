# k-rate 评分

用于星级评分与满意度打分。基于 `k-icon` 自绘，支持整星 / 半星、只读、禁用与表单联动。

## 基础用法

```vue
<template>
  <k-rate v-model="score" :show-score="true" />
</template>

<script setup lang="uts">
const score = ref(3)
</script>
```

## 半星

```vue
<k-rate v-model="score" allow-half :show-score="true" />
```

再次点击当前满星（或当前半星对应命中区）可清零。

## 组件属性

| 属性名 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue / v-model | Number | `0` | 当前分值（`0`～`count`） |
| count | Number | `5` | 星数（至少 1） |
| allowHalf | Boolean | `false` | 是否允许半星 |
| disabled | Boolean | `false` | 是否禁用（含 form-item 继承） |
| readonly | Boolean | `false` | 只读（可展示，不可改） |
| size | String | `'medium'` | 尺寸：`small` / `medium` / `large` |
| activeColor | String | `''` | 选中色，空则主题主色 |
| inactiveColor | String | `''` | 未选中色，默认 `#d1d5db` |
| icon | String | `'star-fill'` | 满星图标名（k-icon） |
| voidIcon | String | `'star-line'` | 空星图标名 |
| halfIcon | String | `'star-half-fill'` | 半星图标名 |
| showScore | Boolean | `false` | 是否在右侧显示分值 |
| customStyle | String | `''` | 根节点内联样式 |

## 组件事件

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| update:modelValue | 分值变化 | `value: number` |
| change | 分值变化（触发 form change 校验） | `value: number` |

## 尺寸预设

| size | 图标约 px | 星间距 |
| --- | --- | --- |
| small | 16 | 4 |
| medium | 22 | 6 |
| large | 28 | 8 |

## 主题变量

| 变量 | 说明 |
| --- | --- |
| `--k-color-primary` | 默认选中色 |
| `--k-border-color` | 默认空星色（WEB/MP） |
| `--k-text-color-secondary` | 分值文案色 |

## 表单联动

与 `k-switch` / `k-slider` 一致：

- inject `K_FORM_ITEM_DISABLED_KEY` → 继承表单项禁用
- `change` 时调用 `validateByTrigger('change')`

```vue
<k-form-item label="评分" prop="score">
  <k-rate v-model="form.score" />
</k-form-item>
```

## 注意事项

- 半星通过左右透明命中层判定，不依赖 `createSelectorQuery`。
- `readonly` 仅锁定交互，不降低透明度；`disabled` 会降低透明度。
- 一期不支持拖拽连续评分、文字描述联动；可用业务层自行扩展。
- 样式红线：无 `grid` / `gap` / `@media`；分值文案写在 `text`。
