// 摘要与折叠（2026-11-29 从 engine.js 拆出来）
// 管四件事：摘要块的登记与状态、折叠分级（事件→天→周→指针）、摘一句、日期键。
// 不碰会话、不碰宿主，输入输出都是普通对象。

import { readFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { randomUUID } from 'node:crypto'
import { 日志目录 } from '../核心/路径.js'
import { estimateTokens } from './摘要块.js'
import { 静默 } from '../核心/日志.js'
import { 原子写 } from '../核心/落盘.js'

const SUMMARY_WAIT_MS = 5 * 60 * 1000
const SUMMARY_FORCE_EXTRA_TOKENS = 30000

/** 代谢日志目录：跟开关文件同目录（可配置），没配才退回本机固定路径。 */
function summaryDir(options) {
  if (typeof options?.switchesFile === 'string' && options.switchesFile.length > 0) return dirname(options.switchesFile)
  if (options?.archiveRoot) return 日志目录(options.archiveRoot)
  throw new Error('summaryDir: 既没有 switchesFile 也没有 archiveRoot')
}
function summaryStateFile(options) { return join(summaryDir(options), '待压摘要.json') }
function summaryRegistryFile(options) { return join(summaryDir(options), '摘要块注册.json') }

function readSummaryState(options) {
  try {
    const parsed = JSON.parse(readFileSync(summaryStateFile(options), 'utf8'))
    return parsed !== null && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

function writeSummaryState(state, options) {
  try {
    mkdirSync(summaryDir(options), { recursive: true })
    原子写(summaryStateFile(options), JSON.stringify(state, null, 2))
  } catch (e) { 静默(e, '摘要折叠') }
}

function clearSummaryState(options) {
  writeSummaryState({}, options)
}

/** 摘要块登记册：每次压完登记一块，折叠时按它算年龄和总量。 */
const SUMMARY_BUDGET_TOKENS = 65000
const SUMMARY_PROTECT_MS = 24 * 60 * 60 * 1000

/** 层号 → 哪一级摘要。老登记册写的是 'a'（事件）/ 'index'（指针），这里归一。 */
function layerOf(layer) {
  if (layer === 2 || layer === 3 || layer === 4) return layer
  if (layer === 'index') return 4
  return 1
}

/** 同一周（L2 并 L3 用），按 UTC 周算。 */
function weekKeyOf(ms) {
  const t = Number(ms) || 0
  const y = new Date(t).getUTCFullYear()
  const jan1 = Date.UTC(y, 0, 1)
  return `${y}-w${Math.floor((t - jan1) / (7 * 86400000))}`
}

/** L1→L2、L2→L3：把几块并成一条更短的摘要（每块留第一句 + 归档文件名，可读、能回翻）。 */
function mergeBodies(group, nextLayer) {
  const head = nextLayer === 2 ? '〔天摘要〕' : '〔周摘要〕'
  const parts = group.map((b) => `· ${firstSentence(b.body)}〔${b.cid}.jsonl · seq ${b.seqFrom}–${b.seqTo}〕`)
  return `${head}\n${parts.join('\n')}`
}

/** L3→L4：折成一行指针，正文彻底出窗口，只留「去茅房翻」。 */
function pointerBody(group) {
  const cids = group.map((b) => b.cid).join('、')
  return `这一段已折成指针：${cids}.jsonl，细节去茅房翻原文。`
}

function readSummaryRegistry(options) {
  try {
    const parsed = JSON.parse(readFileSync(summaryRegistryFile(options), 'utf8'))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeSummaryRegistry(rows, options) {
  try {
    mkdirSync(summaryDir(options), { recursive: true })
    // 原子写（2026-12-12）：登记册写一半崩了会变成读不懂的半截文件，
    // 之后每一次压缩都读不回老登记，折叠链就断了。
    原子写(summaryRegistryFile(options), JSON.stringify(rows, null, 2))
  } catch (e) { 静默(e, '摘要折叠') }
}

/** 从一条会话事件里抠出文本正文；没有就 null。 */
function contentTextOf(event) {
  const blocks = event?.data?.content ?? event?.data?.message?.content
  if (!Array.isArray(blocks)) return null
  const text = blocks.filter((block) => block?.type === 'text').map((block) => String(block.text ?? '')).join('\n')
  return text.length > 0 ? text : null
}


/** 系统注入类的文本（画像、骨架、时间线、提醒、Time sampled、路径），抽东西时一律跳过。 */
function isInjectedText(text) {
  if (typeof text !== 'string' || text.length === 0) return true
  const head = text.slice(0, 60)
  return /^<engram_profile|^<骨架|^<时间线|^【|^Time sampled|^<path>|^Current runtime context|^The following information describes|^This is an automatically generated checkpoint/m.test(head)
}





/** 四级降级第 3 级：没模型时，从被压段里按规则抽一个最小可读块（纯代码，永远可用）。 */
function deterministicSummary(session, range) {
  let meLine = ''
  let userLine = ''
  for (let index = range.startIdx; index <= range.endIdx; index += 1) {
    const event = session.eventAt(session.surface.nodes[index])
    if (event === undefined) continue
    const text = contentTextOf(event)
    if (text === null || text.length < 8) continue
    // 注入、旧摘要块、英文 checkpoint 都不当正文抽
    if (isInjectedText(text)) continue
    if (text.startsWith('【这段做了什么】') || text.startsWith('【我们之间】')) continue
    if ((text.match(/[a-zA-Z]/g) ?? []).length / Math.max(1, text.length) > 0.5) continue
    if (event.type === 'assistant/message' && meLine === '') meLine = text.slice(0, 90)
    if (event.type === 'user/message' && userLine === '' && !text.startsWith('<') && !text.startsWith('【') && !text.startsWith('Time sampled')) userLine = text.slice(0, 60)
    if (meLine !== '' && userLine !== '') break
  }
  return [
    '【这段做了什么】',
    meLine !== '' ? meLine : '（没摘到）',
    '',
    '【我们之间】',
    userLine !== '' ? userLine : '（没摘到）',
  ].join('\n')
}

/**
 * 折叠摘要块（2026-11-20，P2）。
 *
 * 先把折叠做成只读报告（foldDryRun 默认 true）：在日志里写清楚"该折哪几块、为什么"，
 * 不动会话。等 P4 在影子会话里验证过 surface 手术，再把 dryRun 关掉，真动手。
 */
/** 从摘要正文取第一句，折叠索引条目用（一句话定位，不多不少）。 */
function firstSentence(text) {
  const t = String(text ?? '').trim()
  if (t === '') return '（无内容）'
  const m = t.match(/^.*?[。！？!?\n]/)
  const one = m ? m[0].trim() : t.slice(0, 40)
  return one.length > 60 ? `${one.slice(0, 60)}…` : one
}

/**
 * 摘要降级链（2026-11-25 重写）：
 *   事件摘要(L1) → 天摘要(L2) → 周摘要(L3) → 指针(L4)。
 * 扳机只有一个：窗口里摘要总量超过预算。没超就永远留全文。
 * 超了从最老那块开始，一级一级往上并；并到总量回线以内就停。跟「7 天」无关。
 */
function foldSummaries(ctx, options, session, log) {
  if (options.foldEnabled !== true) return
  const registry = readSummaryRegistry(options)
  const nodes = session.surface.nodes
  // 只认还在表层里的块：按归档文件名（compactionId）对回登记册
  const byCid = new Map()
  for (const row of registry) byCid.set(row.compactionId, row)
  const blocks = []
  for (let i = 0; i < nodes.length; i += 1) {
    const event = session.eventAt(nodes[i])
    const text = contentTextOf(event)
    // 两种标签都认：新块写 <summary-block>，压缩落地那条写 <compacted-summary>。
    if (text === null || !(text.includes('<summary-block') || text.includes('<compacted-summary'))) continue
    // compactionId 优先从事件 source 里拿；折过的块写在标签 id= 上（2026-11-25 修：正文里没有「归档：」那一行）
    const src = event?.source ?? event?.data?.source
    let cid = String(src?.compactionId ?? '')
    if (cid === '') {
      const idm = text.match(/<summary-block[^>]*\bid="([^"]+)"/)
      cid = String(idm?.[1] ?? '')
    }
    if (cid === '') continue
    const row = byCid.get(cid)
    if (row === undefined) continue
    blocks.push({
      index: i, seq: nodes[i], cid,
      at: Number(row.at) || 0,
      tokens: Number(row.tokens) || estimateTokens(row.body ?? ''),
      body: String(row.body ?? ''),
      seqFrom: row.seqFrom, seqTo: row.seqTo,
      mode: String(row.mode ?? 'passive'),
      layer: layerOf(row.layer),
    })
  }
  if (blocks.length === 0) {
    if (registry.length > 0) log('info', `折叠：登记册 ${registry.length} 块，但表层没扫到摘要块，跳过`)
    return
  }

  const now = Date.now()
  const budget = Number(options.summaryBudgetTokens ?? SUMMARY_BUDGET_TOKENS) || SUMMARY_BUDGET_TOKENS
  const total = blocks.reduce((sum, b) => sum + b.tokens, 0)
  if (total <= budget) {
    log('info', `摘要块 ${blocks.length} 块 / ${total} tokens，没到折叠线（预算 ${budget}）`)
    return
  }
  log('info', `摘要块超预算：${blocks.length} 块 / ${total} tokens（预算 ${budget}），开始逐级降`)

  // 挑要折的：active 先折、passive 最后折（保带味道的人味摘要）；同 mode 里老的在先。
  // 折到「token 回线内」才停（只压最老之后，块不再散，纯 token 就是对的信号）。
  const oldestFirst = [...blocks].sort((a, b) => (a.mode === 'passive' ? 1 : 0) - (b.mode === 'passive' ? 1 : 0) || a.at - b.at)
  let targets = []
  let keptTokens = 0
  for (const b of oldestFirst) {
    targets.push(b)
    keptTokens += b.tokens
    if (total - keptTokens <= budget) break
  }
  // 保护：24 小时内的不折；全员保护又必须折，就破例折最老一块
  const protectedOnes = targets.filter((b) => now - b.at < SUMMARY_PROTECT_MS)
  targets = targets.filter((b) => now - b.at >= SUMMARY_PROTECT_MS)
  if (targets.length === 0 && protectedOnes.length > 0) {
    targets = [oldestFirst[0]]
    log('warn', `摘要块全员在保护期内，破例折最老一块（${oldestFirst[0].cid}）`)
  }
  if (targets.length === 0) return

  // 分组：相邻、且「层 + 键」一致（L1 按天、L2 按周）才并成一撮；中间夹着别的就分开
  const targetSet = new Set(targets)
  const sorted = [...targets].sort((a, b) => a.index - b.index)
  const groups = []
  let run = [sorted[0]]
  for (let i = 1; i < sorted.length; i += 1) {
    const prev = run[run.length - 1]
    const cur = sorted[i]
    const sameLayer = cur.layer === prev.layer
    const adjacent = cur.index === prev.index + 1
    const keyOf = (b) => (b.layer === 1 ? dayKeyOf(b.at) : b.layer === 2 ? weekKeyOf(b.at) : '')
    const sameKey = sameLayer && adjacent && keyOf(cur) === keyOf(prev)
    if (sameKey) {
      run.push(cur)
    } else {
      groups.push(run)
      run = [cur]
    }
  }
  groups.push(run)

  // 演练：只报会折哪些，不动表层
  if (options.foldDryRun === true) {
    const label = groups.map((g) => `${g.length}块L${Math.min(...g.map((b) => b.layer))}→L${Math.min(...g.map((b) => b.layer)) >= 3 ? 4 : Math.min(...g.map((b) => b.layer)) + 1}`).join('；')
    log('info', `[演练] 该折 ${groups.length} 组（${label}），登记 ${blocks.length} 块 / ${total} tokens，预算 ${budget}`)
    return
  }

  // 真折：从最高 index 往下，先折后面的，前面节点的位置不受影响
  const ordered = groups.sort((a, b) => b[0].index - a[0].index)
  const foldedRows = []
  const foldedCids = []
  for (const grp of ordered) {
    const startIdx = Math.min(...grp.map((b) => b.index))
    const endIdx = Math.max(...grp.map((b) => b.index))
    const fromSeq = nodes[startIdx]
    const toSeq = nodes[endIdx]
    const shadowed = session.surface.nodes.slice(startIdx, endIdx + 1)
    const oldestLayer = Math.min(...grp.map((b) => b.layer))
    const nextLayer = oldestLayer >= 3 ? 4 : oldestLayer + 1
    const body = nextLayer === 4 ? pointerBody(grp) : mergeBodies(grp, nextLayer)
    const dayOfBlock = (b) => {
      const d = new Date(Number(b.at) || 0)
      const p = (v) => String(v).padStart(2, '0')
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
    }
    const grpFrom = grp.map((b) => String(b.dateFrom ?? dayOfBlock(b))).filter(Boolean).sort()
    const grpTo = grp.map((b) => String(b.dateTo ?? dayOfBlock(b))).filter(Boolean).sort()
    const folded = {
      compactionId: `idx-${now.toString(36)}-${randomUUID().slice(0, 4)}`,
      seqFrom: fromSeq,
      seqTo: toSeq,
      at: now,
      dateFrom: grpFrom.length ? grpFrom[0] : null,
      dateTo: grpTo.length ? grpTo[grpTo.length - 1] : null,
      tokens: estimateTokens(body),
      layer: nextLayer,
      body,
    }
    log('info', `折叠 ${grp.length} 块 L${oldestLayer}→L${nextLayer}：seq ${fromSeq}–${toSeq}，覆盖 ${shadowed.length} 个表层节点`)
    session.append('user/message', {
      id: randomUUID(),
      role: 'user',
      content: [{ type: 'text', text: `<summary-block seq="${fromSeq}–${toSeq}" id="${folded.compactionId}">\n${body}\n</summary-block>` }],
      source: { kind: 'summary-fold', folded: grp.map((b) => b.cid) },
    }, {
      surfaceOp: { op: 'replace', startSeq: fromSeq, endSeq: toSeq },
      sourceEventSeqs: [...shadowed],
    })
    foldedRows.push(folded)
    foldedCids.push(...grp.map((b) => b.cid))
  }

  const remaining = registry.filter((row) => !foldedCids.includes(row.compactionId))
  remaining.push(...foldedRows)
  writeSummaryRegistry(remaining, options)
  log('info', `折完了：并掉 ${foldedCids.length} 块，新出 ${foldedRows.length} 块，登记册剩 ${remaining.length} 条`)
}

/** 摘要块给上下文用的那一行：短、能扫。 */
function summaryShortLine(text) {
  const first = String(text).split(/[\n。！？]/).map((part) => part.trim()).find((part) => part.length > 0) ?? ''
  return first.length > 60 ? `${first.slice(0, 60)}…` : first
}

function dayKeyOf(ms) {
  const date = new Date(ms)
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export {
  SUMMARY_WAIT_MS,
  SUMMARY_FORCE_EXTRA_TOKENS,
  readSummaryState,
  writeSummaryState,
  clearSummaryState,
  readSummaryRegistry,
  writeSummaryRegistry,
  contentTextOf,
  isInjectedText,
  deterministicSummary,
  foldSummaries,
  summaryShortLine,
  dayKeyOf,
}