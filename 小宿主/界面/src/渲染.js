// 渲染 markdown（2026-12-01 抽出来，谁都能用，不用再从壳里拿）
import { marked } from 'marked'
import DOMPurify from 'dompurify'

marked.setOptions({ breaks: true, gfm: true })

// 段落级缓存（2026-12-10 阶段 3A）：同一个字符串只解析一次。
// 改造前实测 marked.parse 每秒 150 次，全是同一批已落定的块被反复重解析。
const 缓存 = new Map()
const 上限 = 400

// 2026-12-11（第三方审计 P0-2）：渲染前先洗一遍。模型读进来的字（网页、文档）不能直接当 HTML 执行，
// 一段 <img src=x onerror=...> 就能在页面里跑起来。洗净规则用 html 白名单，事件属性和 javascript: 都会被去掉。
const 洗干净 = (html) => DOMPurify.sanitize(html, { USE_PROFILES: { html: true } })

export const 渲染 = (文本) => {
  const 键 = String(文本 ?? '')
  const 有 = 缓存.get(键)
  if (有 !== undefined) return 有
  let 果
  try {
    果 = { __html: 洗干净(marked.parse(键)) }
  } catch {
    // 洗挂了宁可当纯文本，也不要原样塞进去
    果 = { __html: 洗干净(键.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))) }
  }
  if (缓存.size > 上限) 缓存.clear()
  缓存.set(键, 果)
  return 果
}
