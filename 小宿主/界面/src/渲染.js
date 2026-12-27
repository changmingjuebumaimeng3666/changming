// 渲染 markdown（2026-12-01 抽出来，谁都能用，不用再从壳里拿）
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { 着色源码, 按标注认语言, 高亮限额 } from './高亮.js'

marked.setOptions({ breaks: true, gfm: true })

// 段落级缓存（2026-12-10 阶段 3A）：同一个字符串只解析一次。
const 缓存 = new Map()
const 上限 = 400

// 2026-12-11（第三方审计 P0-2）：渲染前先洗一遍。模型读进来的字不能直接当 HTML 执行。
const 洗干净 = (html) => DOMPurify.sanitize(html, { USE_PROFILES: { html: true } })

/**
 * 工具参数/结果的轻量四色（2026-12-24；2026-12-27 起不再用于 Markdown 围栏）。
 * 工具自由 stdout 不猜语言，这里仍只要注释、字符串、关键字、数字四类；
 * Markdown 明确标注的围栏与工作台源码预览改走 ./高亮.js 的真文法。
 *
 * 安全：所有文本先转义再包 span，转义之前不碰任何标签；
 * 再经 DOMPurify 洗一遍，html 白名单放行 span 和 class。
 */
const 关键字 = [
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'class',
  'new', 'await', 'async', 'import', 'export', 'from', 'default', 'try', 'catch',
  'finally', 'throw', 'typeof', 'instanceof', 'null', 'true', 'false', 'this',
  'of', 'in', 'break', 'continue', 'switch', 'case', 'do', 'extends', 'super',
  'yield', 'delete', 'void', 'static', 'get', 'set',
]
const 双 = String.fromCharCode(34)
const 单 = String.fromCharCode(39)
const 反引 = String.fromCharCode(96)
// 四组记号：1 注释 2 字符串 3 关键字 4 数字
// 正则一律用 String.raw 拼：普通字符串字面量会把转义吃掉（\n 变换行、\b 变退格），正则就废了。
// \ 是写文件时的占位符，落地后就是一个反斜杠。
const 引号类 = '[' + 双 + 单 + 反引 + ']'
const 记号源 = [
  String.raw`(\/\[^\n]*|\/\*[\s\S]*?\*\/)`,
  '|(' + 引号类 + '[^' + 双 + 单 + 反引 + ']*' + 引号类 + ')',
  String.raw`|\b(` + 关键字.join('|') + String.raw`)\b|`,
  String.raw`|\b(\d+(?:\.\d+)?)\b|`,
].join('')
const 记号 = new RegExp(记号源, 'g')

/** 转义：只放行文本本身。 */
const 转义 = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')

/** 一段代码 → 带 span 的 HTML 片段。 */
export const 高亮代码 = (原文) => {
  const 文 = String(原文 ?? '')
  let 出 = ''
  let 位 = 0
  for (const m of 文.matchAll(记号)) {
    出 += 转义(文.slice(位, m.index))
    const [全, 注, 串, 键, 数] = m
    if (注) 出 += '<span class="hl-cmt">' + 转义(注) + '</span>'
    else if (串) 出 += '<span class="hl-str">' + 转义(串) + '</span>'
    else if (键) 出 += '<span class="hl-kw">' + 转义(键) + '</span>'
    else if (数) 出 += '<span class="hl-num">' + 转义(数) + '</span>'
    else 出 += 转义(全)
    位 = m.index + 全.length
  }
  出 += 转义(文.slice(位))
  return 出
}

/** marked 转义过的代码正文 → 原文。单次替换，不会把 &amp;lt; 解码两次。 */
const 解代码实体 = (文) => String(文).replace(
  /&(#x[\da-f]+|#\d+|amp|lt|gt|quot|#39);/gi,
  (全, 码) => {
    const 小 = 码.toLowerCase()
    if (小 === 'amp') return '&'
    if (小 === 'lt') return '<'
    if (小 === 'gt') return '>'
    if (小 === 'quot') return '"'
    if (小 === '#39' || 小 === '#x27') return "'"
    if (小.startsWith('#x')) return String.fromCodePoint(parseInt(小.slice(2), 16))
    if (小.startsWith('#')) return String.fromCodePoint(Number(小.slice(1)))
    return 全
  }
)

/**
 * Markdown 围栏代码块（2026-12-27）：只亮 marked 明确给出 language-xxx 的白名单语言。
 * 未标、未知、超单块/单行/每轮累计上限都原样保留 marked 的转义 HTML，绝不猜语言。
 */
const 高亮代码块 = (html) => {
  const 额度 = { 已用: 0 }
  return String(html).replace(
    /<pre><code([^>]*)>([\s\S]*?)<\/code><\/pre>/g,
    (全, 属性, 正文) => {
      const 类 = /class="([^"]*)"/.exec(属性)?.[1] ?? ''
      const 标 = 类.split(/\s+/).find((x) => /^language-/i.test(x))
      if (!标) return 全
      const 语 = 按标注认语言(标)
      if (!语) return 全
      const 原 = 解代码实体(正文)
      if (原.length > 高亮限额.单块 || 原.length > 高亮限额.每轮总量 - 额度.已用) return 全
      const 得 = 着色源码(原, 语)
      if (!得.已着色) return 全
      额度.已用 += 原.length
      return '<pre><code class="hljs language-' + 语 + '">' + 得.html + '</code></pre>'
    }
  )
}

export const 渲染 = (文本) => {
  const 键 = String(文本 ?? '')
  const 有 = 缓存.get(键)
  if (有 !== undefined) return 有
  let 果
  try {
    果 = { __html: 洗干净(高亮代码块(marked.parse(键))) }
  } catch {
    // 洗挂了宁可当纯文本，也不要原样塞进去
    果 = { __html: 洗干净(键.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))) }
  }
  if (缓存.size > 上限) 缓存.clear()
  缓存.set(键, 果)
  return 果
}
