/**
 * 权重重算（2026-11-25）
 *
 * 分量从哪来（本地统计，纯代码，不调模型）：
 *   1. 被印证：这条判断的 quote 在茅房原文里出现几次。
 *   2. 被纠正：纠正记录里有这条，一次降一档。
 *   3. 被取代：status=superseded 归零。
 *
 * 权重 = 0.5 + min(0.45, 印证次数 × 0.06) - min(0.3, 纠正次数 × 0.1)
 * 上限 0.95，下限 0.1。superseded → 0。
 *
 * @module dsh-metabolism/权重
 */
import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { join } from 'node:path'
import { 人格目录, 索引文件 } from '../../核心/路径.js'
import { 静默 } from '../../核心/日志.js'

/** 原子写：先写临时文件再改名，半截文件不会留在盘上。 */
function atomicWrite(file, text) {
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}`
  writeFileSync(tmp, text, 'utf8')
  renameSync(tmp, file)
}

/** 人格目录：记忆\人格（跟茅房同级）。 */
function dirOf(root) {
  return 人格目录(root)
}

function countIn(hay, needle) {
  if (!needle || needle.length < 6) return 0
  let n = 0
  let at = 0
  while (true) {
    const idx = hay.indexOf(needle, at)
    if (idx < 0) break
    n += 1
    at = idx + needle.length
    if (n > 200) break
  }
  return n
}

/**
 * 重算全部判断的权重，写回判断.jsonl。返回 { total, changed }。
 * log 可选。
 */
export function recalcWeights(root, log = () => {}) {
  const dir = dirOf(root)
  const judgeFile = join(dir, '判断.jsonl')
  if (!existsSync(judgeFile)) return { total: 0, changed: 0 }

  const judges = readFileSync(judgeFile, 'utf8')
    .split('\n')
    .filter((l) => l.trim() !== '')
    .map((l) => {
      try { return JSON.parse(l) } catch { return null }
    })
    .filter((j) => j !== null)

  // 茅房原文：拼成一个大字符串
  let corpus = ''
  const unitFile = 索引文件(root)
  if (existsSync(unitFile)) {
    const parts = []
    for (const line of readFileSync(unitFile, 'utf8').split('\n')) {
      if (line.trim() === '') continue
      try { parts.push(String(JSON.parse(line).x ?? '')) } catch (e) { 静默(e, '权重') }
    }
    corpus = parts.join('\n')
  }

  // 纠正记录：{ "content": 次数 }
  let fixes = {}
  const fixFile = join(dir, '纠正记录.json')
  try { fixes = JSON.parse(readFileSync(fixFile, 'utf8')) } catch (e) { 静默(e, '权重') }

  let changed = 0
  for (const j of judges) {
    const before = j.weight ?? 0.5
    if (j.status === 'superseded') {
      j.weight = 0
    } else {
      let hits = countIn(corpus, j.quote)
      if (hits === 0) {
        const slice = String(j.content ?? '').replace(/[，。、；：！？\s]/g, '').slice(0, 12)
        hits = countIn(corpus, slice)
      }
      const fixCount = fixes[j.content] ?? 0
      const w = 0.5 + Math.min(0.45, hits * 0.06) - Math.min(0.3, fixCount * 0.1)
      j.weight = Math.max(0.1, Math.min(0.95, Number(w.toFixed(2))))
      j.hits = hits
      j.fixes = fixCount
    }
    if (j.weight !== before) changed += 1
  }

  atomicWrite(judgeFile, judges.map((j) => JSON.stringify(j)).join('\n') + '\n')
  log('info', `权重重算：${judges.length} 条，${changed} 条有变化`)
  return { total: judges.length, changed }
}
