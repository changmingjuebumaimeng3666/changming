/**
 * 给骨架索引剔噪：把「没有内容的卡」标出来，检索时不再占位。
 *
 * 起因：2026-11-19 晚的验收，十道题骨架路只中三道。翻出来一看，
 * 索引里混着一堆标题是 "This is an automatically generated check"、"Presented …"、
 * "<path>…" 的卡——那是压缩检查点和工具结果的残渣，占了位子却答不了任何问题。
 *
 * 做法：不改文件、不删卡，只在 index.json 里给命中的条目打 "noise": true，
 * 检索时跳过。要反悔就把 noise 摘掉，或从备份还原 index.json。
 *
 * 用法：
 *   D:\nodejs\node.exe D:\deepseek工作区\工具\清噪.cjs          空跑，只列会标哪些
 *   D:\nodejs\node.exe D:\deepseek工作区\工具\清噪.cjs --write  真写
 */
const fs = require('node:fs')

const INDEX = 'D:\\deepseek工作区\\记忆\\骨架\\index.json'
const write = process.argv.includes('--write')

/** 这些模式一眼就不是内容。 */
const NOISE = [
  /automatically generated check/i,
  /^Presented\s/i,
  /^<path>/i,
  /^\{"path"/,
  /^\[?已归档/,
  /^（无标题）$/,
  /^\s*$/,
]

function looksNoise(entry) {
  const title = String(entry?.title ?? '').trim()
  if (title.length < 6) return '标题太短'
  for (const rule of NOISE) {
    if (rule.test(title)) return `命中 ${rule}`
  }
  // 纯 JSON / 纯路径当标题的
  if (/^[{\[]/.test(title)) return '标题是 JSON'
  if (/^[A-Za-z]:\\/.test(title)) return '标题是路径'
  return null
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
  let marked = 0
  let already = 0
  const samples = []
  for (const entry of entries) {
    if (entry?.layer !== 1) continue
    if (entry.noise === true) {
      already += 1
      continue
    }
    const why = looksNoise(entry)
    if (why === null) continue
    entry.noise = true
    entry.noiseWhy = why
    marked += 1
    if (samples.length < 12) samples.push(`${entry.id} | ${why} | ${String(entry.title).slice(0, 40)}`)
  }

  for (const line of samples) console.log(line)
  const l1 = entries.filter((entry) => entry?.layer === 1)
  const noise = l1.filter((entry) => entry.noise === true).length
  console.log(`\nL1 共 ${l1.length} 张；这次标 ${marked} 张，之前已标 ${already} 张，标完噪音 ${noise} 张、可用 ${l1.length - noise} 张。`)
  if (marked === 0) return
  if (!write) {
    console.log('要真写，加 --write 再跑一次。')
    return
  }
  index.updatedAt = new Date().toISOString()
  fs.writeFileSync(INDEX, `${JSON.stringify(index, null, 2)}\n`, 'utf8')
  console.log('已写回 index.json。')
}

main()
