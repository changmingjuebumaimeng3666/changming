// 渲染 markdown（2026-12-01 抽出来，谁都能用，不用再从壳里拿）
import { marked } from 'marked'

marked.setOptions({ breaks: true, gfm: true })

// 段落级缓存（2026-12-10 阶段 3A）：同一个字符串只解析一次。
// 改造前实测 marked.parse 每秒 150 次，全是同一批已落定的块被反复重解析。
const 缓存 = new Map()
const 上限 = 400

export const 渲染 = (文本) => {
  const 键 = String(文本 ?? '')
  const 有 = 缓存.get(键)
  if (有 !== undefined) return 有
  const 果 = { __html: marked.parse(键) }
  if (缓存.size > 上限) 缓存.clear()
  缓存.set(键, 果)
  return 果
}
