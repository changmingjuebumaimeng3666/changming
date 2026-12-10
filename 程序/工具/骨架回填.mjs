/**
 * 骨架回填空跑（只读）：把茅房里所有归档文件扫一遍，估出「能切成多少段、seq 有没有洞或重叠、
 * 抽十条看看标题像不像样、真写要调多少次模型」，写成一份报告。不改任何东西。
 *
 * 用法：
 *   node 工具\骨架回填.mjs            只看报告
 *   node 工具\骨架回填.mjs --write    真写（这一版还没接，先留开关占位）
 */
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'

const ROOT = 'D:\\deepseek工作区\\记忆'
const ARCHIVE = join(ROOT, '茅房')
const OUT_DIR = join(ROOT, '骨架')

function walkJsonl(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    const st = statSync(full)
    if (st.isDirectory()) walkJsonl(full, acc)
    else if (name.endsWith('.jsonl')) acc.push(full)
  }
  return acc
}

const files = walkJsonl(ARCHIVE).sort()
// 两类要跳过：dropped.jsonl 是宿主"丢掉的事件"整包转储，不是压缩归档；
// 超过 12 MB 的通常是整段会话转储（11-17 那两个 57 MB 跟 dropped 是同一批话），先不碰。
const SKIP_NAMES = new Set(['dropped.jsonl'])
const MAX_MB = 12
const skipped = []
const candidates = []
for (const file of files) {
  const name = file.split('\\').pop()
  const mb = statSync(file).size / 1024 / 1024
  if (SKIP_NAMES.has(name)) { skipped.push({ file, why: 'dropped 转储' }); continue }
  if (mb > MAX_MB) { skipped.push({ file, why: `超过 ${MAX_MB} MB（${mb.toFixed(1)} MB），疑似整包转储` }); continue }
  candidates.push(file)
}
const segs = []
const seqOwner = new Map()
const seenSig = new Set()
let overlaps = 0
let duplicates = 0

for (const file of candidates) {
  const day = file.split('\\').slice(-2)[0]
  const name = file.split('\\').pop()
  let raw = ''
  try {
    raw = readFileSync(file, 'utf8')
  } catch (error) {
    segs.push({ file, day, name, error: String(error?.message ?? error) })
    continue
  }
  const seqs = []
  let chars = 0
  let firstUser = ''
  let minTime = Infinity
  let maxTime = -Infinity
  const kinds = {}
  for (const line of raw.split('\n')) {
    if (line.trim().length === 0) continue
    let event
    try { event = JSON.parse(line) } catch { continue }
    const seq = Number(event?.seq)
    if (Number.isFinite(seq)) seqs.push(seq)
    if (Number.isFinite(Number(event?.time))) {
      minTime = Math.min(minTime, Number(event.time))
      maxTime = Math.max(maxTime, Number(event.time))
    }
    kinds[event?.type] = (kinds[event?.type] ?? 0) + 1
    const blocks = event?.data?.content ?? event?.data?.message?.content
    if (Array.isArray(blocks)) {
      const text = blocks.filter((b) => b?.type === 'text').map((b) => b.text).join(' ')
      chars += text.length
      if (firstUser === '' && event?.type === 'user/message' && text.trim().length > 0) {
        firstUser = text.trim().replace(/\s+/g, ' ').slice(0, 70)
      }
    }
    if (Number.isFinite(seq)) {
      if (seqOwner.has(seq)) overlaps += 1
      else seqOwner.set(seq, file)
    }
  }
  seqs.sort((a, b) => a - b)
  const from = seqs[0]
  const to = seqs[seqs.length - 1]
  const span = Number.isFinite(from) && Number.isFinite(to) ? to - from + 1 : 0
  const holes = span > 0 ? span - new Set(seqs).size : 0
  // 同一批话存在两个文件里时（历史上出现过整包复制），只留第一份
  const sig = `${from}-${to}-${seqs.length}`
  if (seenSig.has(sig)) { duplicates += 1; skipped.push({ file, why: '与前面的文件同一批话（seq 区间与条数完全相同）' }); continue }
  seenSig.add(sig)
  segs.push({
    file, day, name, from, to, count: seqs.length, holes, chars,
    tokens: Math.round(chars / 2.2),
    timeFrom: Number.isFinite(minTime) ? new Date(minTime).toISOString() : null,
    timeTo: Number.isFinite(maxTime) ? new Date(maxTime).toISOString() : null,
    title: firstUser,
    kinds,
  })
}

segs.sort((a, b) => String(a.timeFrom).localeCompare(String(b.timeFrom)))
const totalTokens = segs.reduce((sum, s) => sum + (s.tokens ?? 0), 0)
const totalChars = segs.reduce((sum, s) => sum + (s.chars ?? 0), 0)
const totalHoles = segs.reduce((sum, s) => sum + (s.holes ?? 0), 0)
const withText = segs.filter((s) => (s.chars ?? 0) > 200).length
const noText = segs.filter((s) => (s.chars ?? 0) <= 200)

const sample = segs.filter((s) => (s.chars ?? 0) > 200).slice(0, 10)
const days = [...new Set(segs.map((s) => s.day))].sort()

const lines = []
lines.push('# 骨架回填・空跑报告')
lines.push('')
lines.push(`生成时间：${new Date().toISOString()}`)
lines.push('')
lines.push('## 总数')
lines.push('')
lines.push(`- 归档文件：${files.length} 个，实际参与：${candidates.length} 个，跳过 ${skipped.length} 个（其中重复 ${duplicates} 个），跨 ${days.length} 天（${days[0]} 到 ${days[days.length - 1]}）`)
lines.push(`- 可切成的段：${withText} 段（另有 ${noText.length} 段几乎没字，跳过）`)
lines.push(`- 原文总量：${totalChars} 字，约 ${totalTokens} tokens`)
lines.push(`- 内部空洞（段内 seq 不连续）：${totalHoles} 个`)
lines.push(`- 文件之间 seq 重叠：${overlaps} 个`)
lines.push('')
lines.push('## 真写要花多少')
lines.push('')
lines.push(`- 要调模型：${withText} 次（每次看 6000 字样本、回一张卡）`)
lines.push(`- 输入估算：约 ${withText * 2000} tokens；输出估算：约 ${withText * 500} tokens`)
lines.push(`- 按十小时前那次实压的粒度算，属于一次性成本，之后只按新压缩增量写`)
lines.push('')
lines.push('## 抽十段看标题')
lines.push('')
for (const s of sample) {
  const from = String(s.timeFrom ?? '').slice(0, 16).replace('T', ' ')
  lines.push(`- ${from} ｜ seq ${s.from}–${s.to} ｜ ${s.count} 条 ｜ ${Math.round((s.tokens ?? 0) / 100) / 10} 万 token ｜ ${s.title || '(没抓到用户原话)'}`)
}
lines.push('')
lines.push('## 没有字的段（会跳过）')
lines.push('')
for (const s of noText.slice(0, 20)) lines.push(`- ${s.day}/${s.name} ｜ ${s.count} 条 ｜ ${s.chars} 字`)
if (noText.length > 20) lines.push(`- …还有 ${noText.length - 20} 段`)
lines.push('')
lines.push('## 断口与重叠明细')
lines.push('')
const holed = segs.filter((s) => (s.holes ?? 0) > 0).slice(0, 15)
if (holed.length === 0) lines.push('- 没有内部空洞')
for (const s of holed) lines.push(`- ${s.day}/${s.name} ｜ seq ${s.from}–${s.to} ｜ 空洞 ${s.holes} 个`)
lines.push('')
lines.push('## 跳过的文件')
lines.push('')
for (const s of skipped.slice(0, 20)) lines.push(`- ${s.file} ｜ ${s.why}`)
if (skipped.length > 20) lines.push(`- …还有 ${skipped.length - 20} 个`)
lines.push('')
lines.push('> 这份只是估算，一个字节都没写。看过再决定要不要真写。')

mkdirSync(OUT_DIR, { recursive: true })
const stamp = new Date()
const pad = (n) => String(n).padStart(2, '0')
const outFile = join(OUT_DIR, `回填报告-${stamp.getFullYear()}${pad(stamp.getMonth() + 1)}${pad(stamp.getDate())}-${pad(stamp.getHours())}${pad(stamp.getMinutes())}.md`)
writeFileSync(outFile, lines.join('\n'), 'utf8')
console.log(lines.slice(0, 24).join('\n'))
console.log('')
console.log('报告写到：' + outFile)
