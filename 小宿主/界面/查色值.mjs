// 查色值（2026-12-12）：颜色必须只出现在令牌层（:root）里。
//
// 为什么要有：令牌层是全站配色的唯一出处（见 styles.css 开头那一段）。
// 组件里再写死一个 #xxxx，配色就又分叉了——将来出一版暗色，要一个一个改。
// 这条一立死，谁想写死颜色，先得先在令牌层给它一个位置。
//
// 2026-12-12 补：原来只查 styles.css，JSX 里的 inline 硬色全漏了网
// （当时有 29 处，散在 6 个文件里）。现在样式表和组件一起查。
//
// 退出码：0 = 干净；1 = 有硬色值，或者引用了没定义的变量。

import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const 这里 = dirname(fileURLToPath(import.meta.url))
const 样式 = readFileSync(join(这里, 'src', 'styles.css'), 'utf8')
const 色正则 = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g
const 去注释 = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '')

/** 令牌层里定义了什么 */
const 定义们 = new Set()
for (const m of 去注释(样式).matchAll(/:root\s*\{([^{}]*)\}/g)) {
  for (const v of m[1].matchAll(/(--[a-zA-Z][\w-]*)\s*:/g)) 定义们.add(v[1])
}

// 令牌层之外不许有颜色
const 层外 = 样式.replace(/:root\s*\{[^{}]*\}/g, '')
const 硬色值 = [...去注释(层外).matchAll(色正则)].map((m) => m[0])

// 组件（.jsx / .js）里也不许有硬色值——inline style 也算
function 走(dir, 出 = []) {
  for (const 项 of readdirSync(dir, { withFileTypes: true })) {
    const 全 = join(dir, 项.name)
    if (项.isDirectory()) 走(全, 出)
    else if (/\.(jsx|js)$/.test(项.name)) 出.push(全)
  }
  return 出
}
const 组件硬色 = []
for (const 文件 of 走(join(这里, 'src'))) {
  const 原文 = readFileSync(文件, 'utf8')
  const 命中 = [...原文.matchAll(色正则)].map((m) => m[0])
  if (命中.length > 0) {
    组件硬色.push(文件.replace(/.*界面./, '') + '（' + 命中.length + ' 处：' + [...new Set(命中)].slice(0, 6).join(', ') + '）')
  }
}

// 引用的变量都得有定义（运行时才有的那几个除外）
const 引用们 = new Set([...去注释(样式).matchAll(/var\((--[a-zA-Z][\w-]*)/g)].map((m) => m[1]))
const 运行时才有的 = new Set(['--side', '--fs-chat', '--font-chat', '--pw'])
const 没定义 = [...引用们].filter((x) => !定义们.has(x) && !运行时才有的.has(x))

const 问题 = []
if (硬色值.length > 0) 问题.push('样式表令牌层外还有硬色值 ' + 硬色值.length + ' 个：' + [...new Set(硬色值)].slice(0, 8).join(', '))
if (组件硬色.length > 0) 问题.push('组件里还有硬色值 ' + 组件硬色.length + ' 个文件：' + 组件硬色.join('；'))
if (没定义.length > 0) 问题.push('引用了但没定义的变量：' + 没定义.join(', '))

if (问题.length === 0) {
  console.log('✓ 颜色只在令牌层里（' + 定义们.size + ' 个令牌），样式表和组件都没有硬色值，变量也都对得上')
  process.exit(0)
}
console.log('✗ ' + 问题.join('；'))
process.exit(1)
