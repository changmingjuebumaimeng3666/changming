// 渲染 markdown（2026-12-01 抽出来，谁都能用，不用再从壳里拿）
import { marked } from 'marked'
import DOMPurify from 'dompurify'

marked.setOptions({ breaks: true, gfm: true })

// 段落级缓存（2026-12-10 阶段 3A）：同一个字符串只解析一次。
const 缓存 = new Map()
const 上限 = 400

// 2026-12-11（第三方审计 P0-2）：渲染前先洗一遍。模型读进来的字不能直接当 HTML 执行。
const 洗干净 = (html) => DOMPurify.sanitize(html, { USE_PROFILES: { html: true } })

/**
 * 代码高亮（2026-12-24）。
 *
 * 为什么自己写而不引 highlight.js：那是几十 KB 的依赖，还得等它加载完才不闪。
 * 这里只要四类记号——注释、字符串、关键字、数字——一个正则扫一遍就够。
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

/** markdown 里的代码块：把内容换成高亮版。 */
const 高亮代码块 = (html) => String(html).replace(
  /<pre><code([^>]*)>([\s\S]*?)<\/code><\/pre>/g,
  (全, 属性, 正文) => {
    // marked 已经转义过一轮，这里先还原再高亮
    const 文 = String(正文)
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&')
    return '<pre><code' + 属性 + '>' + 高亮代码(文) + '</code></pre>'
  }
)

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
