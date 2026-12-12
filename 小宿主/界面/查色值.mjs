// 查色值（2026-12-12）：样式表里的颜色必须只出现在令牌层（:root）里。
//
// 为什么要有：令牌层是全站配色的唯一出处（见 styles.css 开头那一段）。
// 组件里再写死一个 #xxxx，配色就又分叉了——将来出一版暗色，要一个一个改。
// 这条一立死，谁想写死颜色，先得先在令牌层给它一个位置。
//
// 退出码：0 = 干净；1 = 有硬色值，或者引用了没定义的变量。

import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const 这里 = dirname(fileURLToPath(import.meta.url))
const 样式 = readFileSync(join(这里, 'src', 'styles.css'), 'utf8')
const 色正则 = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g
const 去注释 = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '')

// 令牌层里定义了什么
const 定义们 = new Set()
for (const m of 去注释(样式).matchAll(/:root\s*\{([^{}]*)\}/g)) {
  for (const v of m[1].matchAll(/(--[a-zA-Z][\w-]*)\s*:/g)) 定义们.add(v[1])
}

// 令牌层之外不许有颜色
const 层外 = 样式.replace(/:root\s*\{[^{}]*\}/g, '')
const 硬色值 = [...去注释(层外).matchAll(色正则)].map((m) => m[0])

// 引用的变量都得有定义（运行时才有的那几个除外）
const 引用们 = new Set([...去注释(样式).matchAll(/var\((--[a-zA-Z][\w-]*)/g)].map((m) => m[1]))
const 运行时才有的 = new Set(['--side', '--fs-chat', '--font-chat', '--pw'])
const 没定义 = [...引用们].filter((x) => !定义们.has(x) && !运行时才有的.has(x))

const 问题 = []
if (硬色值.length > 0) 问题.push('令牌层外还有硬色值 ' + 硬色值.length + ' 个：' + [...new Set(硬色值)].slice(0, 8).join(', '))
if (没定义.length > 0) 问题.push('引用了但没定义的变量：' + 没定义.join(', '))

if (问题.length === 0) {
  console.log('✓ 颜色只在令牌层里（' + 定义们.size + ' 个令牌），没有硬色值，变量也都对得上')
  process.exit(0)
}
console.log('✗ ' + 问题.join('；'))
process.exit(1)
