import fs from 'node:fs'
import path from 'node:path'
import { root } from './lib/project.mts'
import { cssAliases, cssTokenName } from '../uni_modules/kit-ui/theme/model.ts'
import { themeTokens, tokenNames } from '../uni_modules/kit-ui/theme/tokens.ts'

const header =
	'// 由 scripts/generate-theme.mts 从 theme/tokens.ts 生成，请勿手改。\n'
const maps = Object.entries(themeTokens)
	.map(
		([mode, values]) =>
			`$k-${mode}-tokens: (\n${tokenNames.map((key) => `  '${cssTokenName(key)}': (${values[key]}),`).join('\n')}\n);\n`,
	)
	.join('\n')
const mixins = `
@function k-token($name, $mode: light) {
  $tokens: $k-light-tokens;
  @if $mode == dark { $tokens: $k-dark-tokens; }
  @if not map-has-key($tokens, $name) { @error 'Unknown kit-ui token: #{$name}'; }
  @return map-get($tokens, $name);
}

// 新组件只输出实际使用的属性，自动主题交给媒体查询；显式模式覆盖宿主。
@mixin k-theme($block, $properties) {
  .#{$block} {
    @each $property, $token in $properties {
      #{$property}: var(--k-#{$token}, #{k-token($token)});
    }
  }
  $changing: ();
  @each $property, $token in $properties {
    @if k-token($token) != k-token($token, dark) { $changing: map-merge($changing, ($property: $token)); }
  }
  @if length($changing) > 0 {
    @media (prefers-color-scheme: dark) {
      .#{$block} { @each $property, $token in $changing { #{$property}: var(--k-#{$token}, #{k-token($token, dark)}); } }
    }
    .#{$block}--light { @each $property, $token in $changing { #{$property}: var(--k-#{$token}, #{k-token($token)}); } }
    .#{$block}--dark { @each $property, $token in $changing { #{$property}: var(--k-#{$token}, #{k-token($token, dark)}); } }
  }
}

// 仅供旧组件的整套变量入口，迁移组件使用上方按需 mixin。
@mixin k-variables($mode: light, $changed-only: false) {
  $tokens: $k-light-tokens;
  @if $mode == dark { $tokens: $k-dark-tokens; }
  @each $token, $value in $tokens {
    @if not $changed-only or map-get($k-light-tokens, $token) != map-get($k-dark-tokens, $token) { --k-#{$token}: #{$value}; }
  }
${Object.entries(cssAliases)
	.map(
		([alias, token]) =>
			`  @if not $changed-only or map-get($k-light-tokens, '${token}') != map-get($k-dark-tokens, '${token}') { --k-${alias}: #{map-get($tokens, '${token}')}; }`,
	)
	.join('\n')}
}
`
const legacy =
	header +
	"@import './color-function.scss';\n" +
	tokenNames
		.map(
			(key) => `$k-${cssTokenName(key)}: ${themeTokens.light[key]} !default;`,
		)
		.join('\n') +
	'\n\n' +
	tokenNames
		.filter((key) => key.startsWith('shadowNeumorphism'))
		.map(
			(key) =>
				`$k-dark-${cssTokenName(key)}: ${themeTokens.dark[key]} !default;`,
		)
		.join('\n') +
	'\n'
const navigation = Object.fromEntries(
	Object.entries(themeTokens).map(([mode, values]) => [
		mode,
		{
			navigationBarTextStyle: mode === 'dark' ? 'white' : 'black',
			navigationBarBackgroundColor: values.bgColor,
			backgroundColor: values.bgColorPage,
			backgroundTextStyle: mode === 'dark' ? 'light' : 'dark',
		},
	]),
)
const outputs = {
	'uni_modules/kit-ui/theme/tokens.generated.scss': header + maps + mixins,
	'uni_modules/kit-ui/theme/variables.scss': legacy,
	'examples/vapor/theme.json': JSON.stringify(navigation, null, 2) + '\n',
	'theme.json': JSON.stringify(navigation, null, 2) + '\n',
}
let failed = false
for (const [file, content] of Object.entries(outputs)) {
	const absolute = path.join(root, file)
	if (process.argv.includes('--check')) {
		if (
			!fs.existsSync(absolute) ||
			fs.readFileSync(absolute, 'utf8') !== content
		) {
			console.error(`主题产物不同步：${file}，运行 npm run generate:theme`)
			failed = true
		}
	} else fs.writeFileSync(absolute, content)
}
if (!process.argv.includes('--check'))
	console.log(
		`已从 ${tokenNames.length} 个同源令牌生成 SCSS 与样板 theme.json。`,
	)
process.exitCode = failed ? 1 : 0
