/**
 * 把卡里的「原话」搬进索引：让骨架能听懂他说过的话。
 *
 * 起因（2026-11-19 晚大题库）：七十九道题，原文路第一名 82%，骨架路只有 20%。
 * 差在哪儿很清楚——题是原话，骨架卡是摘要，原话里的字在卡里根本没有。
 * 设计稿本来就要求每张卡带三到六条逐字原话，只是当初没进索引。
 *
 * 做法：读 骨架\L1\*.md 里「**原话**」那一节，写回 index.json 的 quotes 字段。
 * 只动 index，不动卡文件。要反悔用 index.json.bak-20261119-原话前 还原。
 *
 * 用法：
 *   D:\nodejs\node.exe D:\deepseek工作区\工具\卡回填原话.cjs          空跑
 *   D:\nodejs\node.exe D:\deepseek工作区\工具\卡回填原话.cjs --write  真写
 */
const fs = require('node:fs')
const path = require('node:path')

const ROOT = 'D:\\deepseek工作区\\记忆\\骨架'
const INDEX = path.join(ROOT, 'index.json')
const L1 = path.join(ROOT, 'L1')
const write = process.argv.includes('--write')

/** 从一张卡里抠「原话」那几条。 */
function quotesOf(id) {
  let text
  try {
    text = fs.readFileSync(path.join(L1, `${id}.md`), 'utf8')
  } catch {
    return []
  }
  const at = text.indexOf('**原话**')
  if (at === -1) return []
  const rest = text.slice(at + '**原话**'.length)
  const end = rest.indexOf('\n**')
  const block = end === -1 ? rest : rest.slice(0, end)
  return block
    .split('\n')
    .map((line) => line.replace(/^[-*·\d.、]+\s*/, '').trim())
    .filter((line) => line.length >= 4 && line !== '（没有摘原话）')
    .slice(0, 8)
}

function main() {
  let index
  try {
    index = JSON.parse(fs.readFileSync(INDEX, 'utf8').replace(/^\uFEFF/, ''))
  } catch (error) {
    console.error(`index.json 读不了：${error?.message ?? error}`)
    process.exit(1)
  }
  const entries = Array.isArray(index.entries) ? index.entries : []
  let added = 0
  let empty = 0
  let totalChars = 0
  for (const entry of entries) {
    if (entry?.layer !== 1) continue
    const quotes = quotesOf(entry.id)
    if (quotes.length === 0) {
      empty += 1
      continue
    }
    entry.quotes = quotes
    added += 1
    totalChars += quotes.join('').length
  }
  console.log(`L1 条目 ${entries.filter((e) => e?.layer === 1).length} 张：带回原话 ${added} 张，没原话 ${empty} 张，原话合计约 ${Math.round(totalChars / 1000)} 千字。`)
  if (!write) {
    console.log('要真写，加 --write 再跑一次。')
    return
  }
  index.updatedAt = new Date().toISOString()
  fs.writeFileSync(INDEX, `${JSON.stringify(index, null, 2)}\n`, 'utf8')
  const size = fs.statSync(INDEX).size
  console.log(`已写回 index.json，现在 ${Math.round(size / 1024)} KB。`)
}

main()
