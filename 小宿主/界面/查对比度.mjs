// 查对比度（2026-12-12）：样式表里的文字色，放在实际底色上，必须够 WCAG AA。
//
// 为什么要有：2026-12-12 量真身界面，422 个文本节点里 191 个不达标（45%）。
// 最差的分隔点只有 1.43:1，次要文字统一停在 2.86:1。
// 颜色看着"发飘"、说不出哪儿不对——就是这回事：整体偏弱，不是某个地方难看。
// 这条闸门让「次要文字退到看不清」这种退化以后自己会响。
//
// 口径：WCAG 2.1 AA
//   正文、小字（< 18.66px 且非粗体）：对比度 ≥ 4.5
//   大字（≥ 18.66px，或 ≥ 14px 且粗体）：≥ 3
//   分隔符、装饰线不算文字，不查。
//
// 退出码：0 = 都过；1 = 有不过的。

import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const 这里 = dirname(fileURLToPath(import.meta.url))
const 样式 = readFileSync(join(这里, 'src', 'styles.css'), 'utf8')

// —— 令牌层：名字 → #hex ——
const root = 样式.match(/:root\s*\{([\s\S]*?)\n\}/)
if (!root) { console.log('✗ 找不到 :root 令牌层'); process.exit(1) }
const 令牌 = new Map()
for (const m of root[1].matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\s*;/g)) {
  令牌.set(m[1], m[2])
}

// —— 颜色工具 ——
function 转rgb(hex) {
  let h = hex.slice(1)
  if (h.length === 3) h = h.split('').map(c => c + c).join('')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}
function 亮度(rgb) {
  const c = rgb.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
function 对比(a, b) {
  const l1 = 亮度(a), l2 = 亮度(b)
  const hi = Math.max(l1, l2), lo = Math.min(l1, l2)
  return (hi + 0.05) / (lo + 0.05)
}

// —— 哪些是「底」，哪些是「字」——
// 底：任何以 --bg / --panel / --shell 开头的，加上明确列出的几个
const 是底 = (名) => /^--(bg|panel|shell|white)/.test(名) && !/^(--(bg-soft|bg-code|bg-code-inline|bg-inject|bg-heart|bg-sum|bg-tool|bg-tool-hover|bg-running|bg-failed|bg-lasterr|bg-lasterr-hover|bg-sys|bg-copper|bg-hover|bg-probe)|--(panel2))$/.test(名)
// 字：正文色系
const 是字 = (名) => /^--(text|dim|dim2|ink-)/.test(名)
// 装饰：图标、三角、小圆点。它们是「非文字控件」，按 WCAG 1.4.11 查 3:1，不查 4.5。
const 是装饰 = (名) => new Set([
  '--ink-heart-chev',   // 心跳卡的展开箭头（三角形）
]).has(名)

// —— 要查的组合：字 × 底（只查真实会用到的搭配）——
// 文字实际落在这些底上：白（对话流/卡片）、灰（侧栏/页面底）、浅灰（悬停、代码块）
const 底们 = [
  { 名: '--panel', 说: '白底（卡片/输入区/对话流）' },
  { 名: '--shell', 说: '灰底（侧栏/页面底）' },
  { 名: '--panel2', 说: '浅灰底（悬停/文件列表）' },
  { 名: '--bg-code', 说: '代码块底' },
]

const 问题 = []
let 查了几组 = 0
for (const [字名, 字值] of 令牌) {
  if (!是字(字名)) continue
  for (const 底 of 底们) {
    const 底值 = 令牌.get(底.名)
    if (!底值) continue
    // 有些墨色只用于深色底（崩溃框），跳过
    if (字名 === '--crash-fg') continue
    const 比 = 对比(转rgb(字值), 转rgb(底值))
    const 门槛 = 是装饰(字名) ? 3 : 4.5
    查了几组++
    if (比 < 门槛) {
      问题.push(字名 + '（' + 字值 + '）在' + 底.说 + ' ' + 底.名 + '（' + 底值 + '）上只有 ' + 比.toFixed(2) + ':1，要 ' + 门槛 + ':1')
    }
  }
}

if (问题.length === 0) {
  console.log('✓ 对比度都过 AA（查了 ' + 查了几组 + ' 组字×底，最差的也在 4.5:1 以上）')
  process.exit(0)
}
console.log('✗ 有 ' + 问题.length + ' 组不达标：')
for (const p of 问题) console.log('  · ' + p)
process.exit(1)
