/**
 * 一次性补齐：给茅房里老的 .summary.md 补上 seq 区间与召回命令。
 *
 * 起因：2026-11-19 之前归档的摘要头只写了文件路径，没写 seq 区间，
 * 以后要按题捞原文得先猜在第几条。新压缩已经带上了（index.js 里），这份是补旧账。
 *
 * 用法：
 *   D:\nodejs\node.exe D:\deepseek工作区\工具\补seq.cjs          空跑，只列要改哪几份
 *   D:\nodejs\node.exe D:\deepseek工作区\工具\补seq.cjs --write  真写
 *
 * 只动 .summary.md 的头，不碰 .jsonl 原文。
 */
const fs = require('node:fs')
const path = require('node:path')

const ROOT = 'D:\\deepseek工作区\\记忆\\茅房'
const write = process.argv.includes('--write')

/** 从原文里数出 seq 的最小最大和条数。 */
function seqRangeOf(file) {
  let text
  try {
    text = fs.readFileSync(file, 'utf8')
  } catch {
    return null
  }
  const lines = text.split('\n').filter((line) => line.trim().length > 0)
  if (lines.length === 0) return null
  let min = Infinity
  let max = -Infinity
  for (const line of lines) {
    try {
      const seq = Number(JSON.parse(line).seq)
      if (Number.isFinite(seq)) {
        if (seq < min) min = seq
        if (seq > max) max = seq
      }
    } catch {
      // 坏行跳过，不影响其余
    }
  }
  if (min === Infinity) return null
  return { min, max, count: lines.length }
}

function main() {
  const days = fs
    .readdirSync(ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()

  const rows = []
  for (const day of days) {
    const dir = path.join(ROOT, day)
    const files = fs.readdirSync(dir).filter((name) => name.endsWith('.summary.md'))
    for (const name of files) {
      const summary = path.join(dir, name)
      const jsonl = path.join(dir, name.replace(/\.summary\.md$/, '.jsonl'))
      if (!fs.existsSync(jsonl)) {
        rows.push({ day, name, state: '原文没了，跳过' })
        continue
      }
      let text
      try {
        text = fs.readFileSync(summary, 'utf8')
      } catch {
        rows.push({ day, name, state: '摘要读不了，跳过' })
        continue
      }
      if (text.includes('- seq 区间：')) {
        rows.push({ day, name, state: '已经带了' })
        continue
      }
      const range = seqRangeOf(jsonl)
      if (range === null) {
        rows.push({ day, name, state: '原文里数不出 seq' })
        continue
      }
      const lines = text.split('\n')
      const at = lines.findIndex((line) => line.startsWith('- 原文：'))
      const insert = [
        `- seq 区间：${range.min}–${range.max}`,
        `- 召回：metabolism_recall(file=${path.basename(jsonl)}, fromSeq=${range.min}, toSeq=${range.max})`,
      ]
      if (at === -1) {
        lines.unshift('', ...insert)
      } else {
        lines.splice(at, 0, ...insert)
      }
      if (write) fs.writeFileSync(summary, lines.join('\n'), 'utf8')
      rows.push({ day, name, state: `补 ${range.min}–${range.max}（${range.count} 条）` })
    }
  }

  for (const row of rows) {
    console.log(`${row.day}  ${row.name}  ${row.state}`)
  }
  const changed = rows.filter((row) => row.state.startsWith('补 ')).length
  console.log(`\n共 ${rows.length} 份摘要，这次${write ? '写了' : '会改'} ${changed} 份。`)
  if (!write && changed > 0) console.log('要真写，加 --write 再跑一次。')
}

main()
