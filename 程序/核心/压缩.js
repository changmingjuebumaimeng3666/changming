// 压缩（2026-11-29 从 engine.js 搬进内核）
// 落点：把表层里选中的一段，归档成文件、换成一条摘要块。
// 三条闸原样保留：尾巴不能悬着工具调用、区间两头不能悬、区间里不能夹摘要块。
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { renderSummaryBlock, estimateTokens } from '../dsh-metabolism/摘要块.js'
import { readSummaryRegistry, writeSummaryRegistry, dayKeyOf, contentTextOf, isInjectedText, deterministicSummary, foldSummaries } from '../dsh-metabolism/摘要折叠.js'
import { writeSnapshot } from '../dsh-metabolism/快照.js'
import { appendToIndex } from '../dsh-metabolism/recall.js'
import { tailBalanced, surfaceBalance } from '../dsh-metabolism/表层.js'
import { pickRange, applyManualLock, buildSample, resolveWindow, matchBlock, splitLines, splitWords } from '../dsh-metabolism/挑段.js'
import { 取提示词 } from './提示词库.js'
import { 打标归档 } from './打标.js'
import { 静默 } from './日志.js'
import { 原子写 } from './落盘.js'

/**
 * 补悬空（2026-12-02）：末尾有「说要调工具、结果没回来」的调用时，
 * 给它补一条「被中断」的结果，让表层重新配平。
 * 不补的话，压缩整轮拒绝、下一次请求也会被接口拒（400）。
 */
function 补悬空(session, log) {
  let 补了 = 0
  for (let 轮 = 0; 轮 < 400; 轮 += 1) {
    const 事 = session.surfaceEvents()
    // 整个表层里已有的结果（2026-12-03 修）：
    // 以前只看「紧跟在调用后面的那几条」，别处已经有结果也看不见，于是重复补，
    // 越补越多，配平永远是负的，压缩就被挡在门外（-2001 就是这么来的）。
    const 已有结果 = new Set()
    for (const e of 事) {
      if (e?.type === 'tool/result') 已有结果.add(String(e?.data?.callId ?? ''))
    }
    // 找出还缺结果的调用
    const 缺 = []
    for (let i = 0; i < 事.length; i += 1) {
      const 调 = 事[i]?.data?.message?.tool_calls ?? []
      if (调.length === 0) continue
      for (const c of 调) {
        const id = String(c?.id ?? '')
        if (id !== '' && !已有结果.has(id)) 缺.push({ c, i })
      }
    }
    if (缺.length === 0) break
    const { c } = 缺[0]
    try {
      session.append('tool/result', {
        callId: String(c?.id ?? ''),
        message: { content: [{ type: 'text', text: '（这一轮被中断，工具没有返回结果）' }] },
      })
      补了 += 1
      已有结果.add(String(c?.id ?? ''))
    } catch (e) {
      try { log?.('warn', '补悬空失败：' + (e?.message ?? e)) } catch (e) { 静默(e, '压缩') }
      break
    }
  }
  if (补了 > 0) { try { log?.('info', '补了 ' + 补了 + ' 条悬空调用') } catch (e) { 静默(e, '压缩') } }
  return 补了
}

function writeCompaction(session, range, options, digest, log, 预期快照 = null) {
  // 末端悬着调用时，先补一条「被中断」的结果，别整轮拒绝（2026-12-02 改）
  if (!tailBalanced(session)) 补悬空(session, log)
  if (!tailBalanced(session)) {
    throw new Error('表层末尾还是悬着工具调用，补不上，这轮先不压')
  }
  // 区间两头也必须是「没有悬着的调用」的位置：
  //   - 起点前面悬着调用，说明这条调用的结果落在区间里，压完会剩下一个没有结果的调用；
  //   - 终点后面悬着调用，说明结果会被留在区间外。
  // 111909 那次就是起点切在了一条调用的结果上（调用在 111907），DeepSeek 直接拒收。
  const balance = surfaceBalance(session)
  if (Number(balance.before[range.startIdx] ?? 0) > 0) {
    throw new Error(`压缩起点 seq ${range.start} 前面还有没回的调用，要往前挪到那条调用之前`)
  }
  if (Number(balance.after[range.endIdx] ?? 0) > 0) {
    throw new Error(`压缩终点 seq ${range.end} 后面还有没回的调用，要往前挪`)
  }
  // 吞并闸（2026-11-28）：压缩区间不许夹着摘要块，压下去会把老摘要吞掉。
  // 2026-12-01 改：天块现在排在表层最老那头，一夹到就整段拒收，等于永远收不动。
  // 改成「起点挪到最后一个摘要块之后」——不吞摘要，也不拦路。
  // 吞并闸（2026-11-28）：压缩区间不许夹着摘要块，压下去会把老摘要吞掉。
  // 2026-12-01：我们的天块排在表层最老那头，挑段已经会跳过它们；
  // 这里只保留「区间里夹到就拒」这一条，跟 DSH 一致。
  for (let index = range.startIdx; index <= range.endIdx; index += 1) {
    const ev = session.eventAt(session.surface.nodes[index])
    const src = ev?.source ?? ev?.data?.source
    if (src?.kind === 'compact-checkpoint' || src?.kind === 'summary-fold' || src?.kind === 'summary-rehydrate') {
      throw new Error(`压缩区间 seq ${range.start}–${range.end} 中间夹着摘要块（seq ${session.surface.nodes[index]}），会把老摘要吞掉，不写`)
    }
  }
  const shadowedSeqs = session.surface.nodes.slice(range.startIdx, range.endIdx + 1)
  if (Array.isArray(预期快照) && (预期快照.length !== shadowedSeqs.length || 预期快照.some((seq, i) => seq !== shadowedSeqs[i]))) {
    throw new Error('压缩区间的内容已经变了，这张定稿不能套到新内容上')
  }
  const now = Date.now()
  const stamp = new Date(now)
  const pad = (value) => String(value).padStart(2, '0')
  const day = `${stamp.getFullYear()}-${pad(stamp.getMonth() + 1)}-${pad(stamp.getDate())}`
  const clock = `${pad(stamp.getHours())}-${pad(stamp.getMinutes())}-${pad(stamp.getSeconds())}`
  const compactionId = `metabolism-${now.toString(36)}-${randomUUID().slice(0, 4)}`
  // 编号只在这里生成一次（2026-12-12 修）：以前写归档那边自己再随机一次，
  // 指针里写的文件名和实际落盘的文件名必然不同，摘要说「去翻那个文件」就翻不到。
  // 现在这个编号连同日期一起交给写归档，两边用同一套。

  // 指针里带 seq 区间：以后捞原文不用先猜它在第几条。
  // 完整路径太长，只留文件名（recall 按文件名能找着），省下来的字够写半句摘要。
  const pointer = `【这一段已归档：${compactionId}.jsonl，seq ${range.start}–${range.end}，${shadowedSeqs.length} 条，约 ${range.tokens} tokens。要细节就去翻那个文件。】`
  // 摘要块（2026-11-20）：整段 400~700 字留在上下文里，不再只剩一行。
  const wantBlock = options.summaryBlock !== false
  const blockBody = wantBlock && typeof digest?.long === 'string' && digest.long.trim().length > 0
    ? digest.long.trim()
    : null
  // 真实日期（2026-11-28）：从被压掉的原文事件里取 time，算出这段内容的真实起止日。
  // 2026-12-25：同日也写进摘要块——主脑在请求里看得见这段是哪天的，不用靠 seq 瞎推。
  const shadowTimes = shadowedSeqs.map((s) => Number(session.eventAt(s)?.time)).filter((n) => Number.isFinite(n) && n > 0)
  const dayOf = (ms) => { const d = new Date(ms); const p = (v) => String(v).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` }
  const dateFrom = shadowTimes.length ? dayOf(Math.min(...shadowTimes)) : null
  const dateTo = shadowTimes.length ? dayOf(Math.max(...shadowTimes)) : null
  const shortLine = blockBody !== null
    ? renderSummaryBlock({ text: blockBody, seqFrom: range.start, seqTo: range.end, archiveName: `${compactionId}.jsonl`, tokenCount: range.tokens, dateFrom, dateTo })
    : (digest?.short === null || digest?.short === undefined
      ? pointer
      : `【已归档 seq ${range.start}–${range.end}，约 ${range.tokens} tokens：${digest.short}】`)
  // 钉住的要求：压进去也不丢
  const pins = readPins(options)
  const pinBlock = pins === null ? null : { type: 'text', text: `【钉住，别丢】\n${pins}` }
  // 茅房那份带五行骨架 + 指针，供以后翻查
  const archiveBlocks = [
    ...(digest?.long === null || digest?.long === undefined ? [] : [{ type: 'text', text: digest.long }]),
    { type: 'text', text: pointer },
    ...(pinBlock === null ? [] : [pinBlock]),
  ]

  // 登记这一块，折叠时靠它算年龄和总量（2026-11-20）
  if (blockBody !== null) {
    const rows = readSummaryRegistry(options)
    rows.push({
      compactionId, seqFrom: range.start, seqTo: range.end, at: Date.now(),
      dateFrom,
      dateTo,
      tokens: estimateTokens(blockBody), layer: 1, body: blockBody, mode: digest?.mode ?? 'passive',
    })
    writeSummaryRegistry(rows, options)
  }

  const turn = openTurnOf(session)
  const startEvent = session.append('compaction/start', { compactionId, turn })

  const summaryEvent = session.append('compaction/summary', {
    compactionId,
    summary: archiveBlocks,
    shadowedRange: { start: range.start, end: range.end },
    shadowedSeqs: [...shadowedSeqs],
    shadowedTokenCount: range.tokens,
    provider: digest === null ? 'dsh-metabolism' : 'dsh-metabolism+llm',
    model: digest === null ? 'pointer-template' : 'digest-2layer',
  })

  session.append('user/message', {
    id: randomUUID(),
    role: 'user',
    content: [
      { type: 'text', text: `${digest?.转述 === true ? 转述抬头 : CHECKPOINT_PREAMBLE}\n\n<compacted-summary>` },
      { type: 'text', text: shortLine },
      ...(pinBlock === null ? [] : [pinBlock]),
      { type: 'text', text: '</compacted-summary>' },
    ],
    source: { kind: 'compact-checkpoint', compactionId },
  }, {
    surfaceOp: { op: 'replace', startSeq: range.start, endSeq: range.end },
    sourceEventSeqs: [startEvent.seq, summaryEvent.seq, ...shadowedSeqs],
  })

  session.append('compaction/end', { compactionId, turn })

  // 骨架卡 / 提炼闸 已删（2026-11-28 用户定）：正则抽的四类（决定/偏好/承诺/线头）是噪声，
  // 骨架卡也只写不读、和摘要块重复。整块移除，不再写。旧的归档留在 备份\骨架-20261128-删前。

  // 昨天的快照（2026-11-21）：每压完一段，给明天的自己留一份味道 + 线头 + 最后那句。
  // 只写盘、不进上下文；失败只记日志，压缩本身照旧完成。
  if (options.snapshotEnabled !== false) {
    try {
      const threads = []
      const mood = moodFromBlock(blockBody)
      const snap = writeSnapshot({
        archiveRoot: options.archiveRoot,
        day: dayKeyOf(now),
        mood: mood.mood,
        residue: mood.residue,
        threads,
        lastWords: lastUserTextIn(session, range),
      })
      if (typeof log === 'function') {
        if (snap.ok) log('info', `昨天的快照写好了：${snap.file}`)
        else log('warn', `快照没写成：${snap.error}`)
      }
    } catch (error) {
      if (typeof log === 'function') log('warn', `快照失败：${error?.message ?? error}`)
    }
  }

  // 归档打标挪到压一轮里做了：要等归档文件写完、也要拿到模型（2026-11-30）

  return { compactionId, day, summary: shortLine, shadowedSeqs }
}


// ---------- 新宿主自己的三件：估 token、写摘要、压一轮 ----------


/**
 * 把被压掉的那些事件原样写进茅房。原文永远在，靠的就是这一下。
 * 编号 / 日期（2026-12-12）：由压一轮传进来，指针和文件名必须是同一个。
 * 不传才自己生成（老调用方还能用）。
 */
export function 写归档(session, range, shadowedSeqs, options, log = () => {}, 编号 = null, 日期 = null) {
  const now = Date.now()
  const d = new Date(now)
  const p = (v) => String(v).padStart(2, '0')
  const day = typeof 日期 === 'string' && 日期 !== ''
    ? 日期
    : `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
  const id = typeof 编号 === 'string' && 编号 !== ''
    ? 编号
    : `metabolism-${now.toString(36)}-${randomUUID().slice(0, 4)}`
  const dir = join(options.archiveRoot, day)
  mkdirSync(dir, { recursive: true })
  const file = join(dir, `${id}.jsonl`)
  const rows = []
  let 跳过 = 0
  for (const seq of shadowedSeqs) {
    const event = session.eventAt(seq)
    if (event === undefined) continue
    // 带「不压」记号的是从茅房展开回来的原文（2026-12-12）：它本来就在茅房里，
    // 再写一份就是同一件事归档两次。账本里那条记录照旧留着。
    if (event?.data?.不压 === true) { 跳过 += 1; continue }
    rows.push(JSON.stringify({ seq: event.seq, type: event.type, time: event.time, data: event.data }))
  }
  if (跳过 > 0) log('info', `归档跳过 ${跳过} 条「展开回来的原文」（茅房里已经有了）`)
  // 茅房只增不改：同名文件一律不覆盖（2026-12-12）。
  // 真撞上了（几乎不可能）就原样留着，报一声，绝不拿新内容盖掉旧原文。
  if (existsSync(file)) {
    log('warn', `归档已存在，不覆盖：${day}\\${id}.jsonl`)
    return { day, file: `${id}.jsonl`, path: file, count: rows.length, 已存在: true }
  }
  // 写临时文件、落盘、再改名：中途崩了不会在茅房留下半截文件。
  原子写(file, rows.join('\n') + '\n')
  log('info', `归档写好：${day}\\${id}.jsonl，${rows.length} 条`)
  return { day, file: `${id}.jsonl`, path: file, count: rows.length }
}

// ---------- 工具结果与长输出：掐中段（纯代码，不调模型） ----------

/** 摘出来的中间标记。跟 DSH 用同一句话，方便对照。 */
const 掐断标记 = '\n\n[... 中间这段掐掉了，要原文去账本里翻 ...]\n\n'

/** 数一条事件里所有文字块的字数。 */
function 数字数(blocks) {
  let n = 0
  for (const b of blocks ?? []) if (b?.type === 'text') n += Array.from(String(b.text ?? '')).length
  return n
}

/**
 * 掐一条内容：超阈值就留头、留尾，中间换成标记。
 * 返回新内容数组；没超阈值返回 null。
 */
export function 掐中段(blocks, config = {}) {
  const 阈值 = Number(config.thresholdChars) || 8192
  const 头 = Number(config.headChars) || 4096
  const 尾 = Number(config.tailChars) || 1024
  const 总字数 = 数字数(blocks)
  if (总字数 <= 阈值) return null

  const 新 = []
  let 用过 = 0
  let 插过标记 = false
  for (const b of blocks) {
    if (b?.type !== 'text') { 新.push(b); continue }
    const 点 = Array.from(String(b.text ?? ''))
    const 起 = 用过
    const 止 = 起 + 点.length
    const 头到 = Math.min(点.length, Math.max(0, 头 - 起))
    const 尾从 = Math.min(点.length, Math.max(0, 总字数 - 尾 - 起))
    const 相交 = 起 < 总字数 - 尾 && 止 > 头
    const 标记 = 相交 && !插过标记 ? 掐断标记 : ''
    if (标记 !== '') 插过标记 = true
    const 文本 = 点.slice(0, 头到).join('') + 标记 + 点.slice(尾从).join('')
    if (文本.length > 0) 新.push({ ...b, text: 文本 })
    用过 = 止
  }
  if (!插过标记) return null
  return 新
}

/**
 * 扫一遍表层，把超长的工具结果掐掉。
 * 只改表层（surfaceOp replace），账本里那条原文还在。
 */
/** 读钉（可以没有）：有 pinFile 就读，读不到返回 null。 */
function readPins(options) {
  try {
    if (typeof options?.pinFile !== 'string' || options.pinFile === '') return null
    const raw = readFileSync(options.pinFile, 'utf8')
    const lines = raw.split('\n').map((l) => l.trim()).filter((l) => l.length > 0 && !l.startsWith('#'))
    if (lines.length === 0) return null
    let text = lines.join('\n')
    const max = Number(options.pinMaxChars) || 2000
    if (text.length > max) text = text.slice(0, max) + '…'
    return text
  } catch {
    return null
  }
}

/** 从事件里取文字（消息内容可能是块数组）。 */
function 取文字(event) {
  if (event === undefined || event === null) return ''
  // 天块（正文）和注入卡（文本）不是 message.content 形状，单独认（2026-12-01 修）
  if (typeof event?.data?.正文 === 'string') return event.data.正文
  if (typeof event?.data?.文本 === 'string') return event.data.文本
  const blocks = event?.data?.message?.content ?? event?.data?.content
  if (!Array.isArray(blocks)) return ''
  return blocks
    .filter((b) => b?.type === 'text')
    .map((b) => String(b?.text ?? ''))
    .join(' ')
}

/**
 * 计量（2026-12-02 对齐 DSH：一个计量器，水位和挑段共用一套数）
 * 1. 先按字数估出每个节点的 heuristicTokens
 * 2. 有接口真数（实测提示）就求一个系数 = 真数 / 估算合计，把每个节点按比例缩放
 * 3. totalTokens 直接用真数；没真数就用估算合计
 * 返回的节点同时带 heuristicTokens（原始估）和 tokens（缩放后），挑段一律用 tokens。
 */
// 计量缓存（2026-12-03）：以前每轮都扫整张表层重算 token，"每轮卡一下"就是它。
// 现在把节点表整份缓存着，只给新来的事件算；表层一变短（压缩替换）就整算一次。
const 计量缓存 = new WeakMap()
// 系数缓存（2026-12-06）：真数要等一次请求回来才有；刚重启时真数是 0，
// 以前就退回系数 1，导致手动收按估算值算、处处被拒。现在把上次算出的系数存下来复用。
// 计量系数缓存文件：临时根从 options 传进来（2026-12-11 清硬编码路径）。
// 以前写死 E:\长命\临时，搬盘就静默坏（读不到系数，退回 1，压缩水位跟着漂）。
function 系数路(options) {
  const 根 = String(options?.临时根 ?? '').trim()
  return 根 === '' ? '' : join(根, '计量系数.json')
}
function 读系数(options) {
  const 文件 = 系数路(options)
  if (文件 === '') return 0
  try { const j = JSON.parse(readFileSync(文件, 'utf8')); const n = Number(j?.系数); return n > 0 ? n : 0 } catch { return 0 }
}
function 存系数(n, options) {
  const 文件 = 系数路(options)
  if (文件 === '') return
  try { writeFileSync(文件, JSON.stringify({ 系数: n, 时间: new Date().toISOString() }), 'utf8') } catch (e) { 静默(e, '压缩') }
}

export function 计量(session, options = {}) {
  const 当前 = Array.isArray(session?.surface?.nodes) ? session.surface.nodes : []
  const 上次 = 计量缓存.get(session)
  const 可增量 = 上次 && 当前.length >= 上次.nodes.length && 当前[0] === 上次.首条

  let nodes = []
  let 估合计 = 0
  if (可增量) {
    const 已有 = new Map(上次.nodes.map((n) => [n.seq, n]))
    for (const seq of 当前) {
      const 有 = 已有.get(seq)
      if (有 !== undefined) { nodes.push(有); 估合计 += 有.heuristicTokens; continue }
      const event = session.eventAt(seq)
      const 算 = estimateTokens(取文字(event))
      const 节点 = { seq, type: event?.type, heuristicTokens: 算, tokens: 算 }
      nodes.push(节点)
      估合计 += 算
    }
  } else {
    for (const seq of 当前) {
      const event = session.eventAt(seq)
      const 算 = estimateTokens(取文字(event))
      nodes.push({ seq, type: event?.type, heuristicTokens: 算, tokens: 算 })
      估合计 += 算
    }
  }
  计量缓存.set(session, { nodes, 首条: 当前[0] })

  const 真数 = Number(options?.实测提示) > 0 ? Number(options.实测提示) : 0
  let 系数 = 真数 > 0 && 估合计 > 0 ? 真数 / 估合计 : 0
  if (系数 > 0) 存系数(Math.round(系数 * 1000) / 1000, options)
  if (系数 === 0) { const 旧 = 读系数(options); 系数 = 旧 > 0 ? 旧 : 1 }
  if (系数 !== 1) {
    for (const n of nodes) n.tokens = Math.max(1, Math.round(n.heuristicTokens * 系数))
  }
  const 缩放合计 = 系数 === 1 ? 估合计 : nodes.reduce((a, n) => a + n.tokens, 0)
  return {
    nodes,
    totalTokens: 真数 > 0 ? 真数 : 估合计,
    surfaceTokens: 缩放合计,
    估合计,
    真数,
    系数: Math.round(系数 * 1000) / 1000,
  }
}

/** 拆摘要：第一行短句 + 空行 + 一段叙述。 */
function 拆摘要(text) {
  const 行们 = String(text ?? '').split('\n')
  const 首行 = (行们.shift() ?? '').trim()
  const short = 首行 === '' ? null : 首行.replace(/^[【\[].*?[】\]]\s*/, '').slice(0, 40)
  const 正文 = 行们.join('\n').trim()
  return { short, long: 正文 === '' ? null : 正文 }
}

/**
 * 写候选稿（摘要机）：只读被压那一段的样本，看不见当前对话，也看不见段外的话。
 * 候选稿不直接生效，要主脑审成定稿之后才过账。
 */
export async function 写摘要候选(session, range, options, log, callModel, 反馈 = '') {
  if (typeof callModel !== 'function') return null
  const sample = buildSample(session, range, options.summarySampleChars)
  if (sample.length < 80) {
    log?.('info', `这段没有可摘的文字（样本只有 ${sample.length} 字），写不了候选`)
    return null
  }
  const 系统 = 取提示词(options.archiveRoot ?? '', '蒸摘要候选')
  const 用户文 = (String(反馈 ?? '').trim() === '' ? '' : `【主脑弃稿意见】\n${String(反馈).trim()}\n\n`) + sample
  let text = ''
  try {
    text = String(await callModel(系统, 用户文) ?? '').trim()
  } catch (error) {
    log?.('warn', `摘要机候选失败：${error?.message ?? error}`)
    return null
  }
  if (text === '') {
    log?.('warn', `摘要机回了空正文（样本 ${sample.length} 字），写不出候选`)
    return null
  }
  let 拆 = 拆摘要(text)
  if (拆.long !== null && (拆.long.length < 700 || 拆.long.length > 1200)) {
    const 字数 = 拆.long.length
    const 话 = 字数 > 1200
      ? '上一版太长。请压到七百到一千二百字之间：保留那句原话和当时的味道，删掉次要的过程细节，仍然是连贯的一段叙述，仍然不要写「下一步」。'
      : '上一版太短。请写够七百到九百字：把这段里真发生的事补全，用「你说」「我说」，保留那句原话和当时的味道，仍然是连贯的一段叙述，不要分点，不要写「下一步」。'
    log?.('info', `摘要机候选 ${字数} 字，超出范围，打回一次`)
    try {
      const 再 = String(await callModel(系统, 话 + '\n\n【上一版】\n' + text) ?? '').trim()
      if (再 !== '') { text = 再; 拆 = 拆摘要(text) }
    } catch (error) {
      log?.('warn', `摘要机打回失败，用原稿：${error?.message ?? error}`)
    }
  }
  if (拆.long === null || 拆.long.length < 300) {
    log?.('warn', `摘要机候选不合格（长 ${拆.long === null ? 0 : 拆.long.length} 字）`)
    return null
  }
  log?.('info', `摘要机候选：样本 ${sample.length} 字，长 ${拆.long.length} 字，短 ${拆.short === null ? 0 : 拆.short.length} 字`)
  return { short: 拆.short, long: 拆.long, 转述: false }
}

/**
 * 摘要机转述兜底（主脑审稿两次无效时才用）。
 * 转述写回上下文必须带免责抬头——不然主脑会把第三者的口吻当成自己的原话。
 */
export async function 写摘要(session, range, options, log, callModel) {
  if (typeof callModel !== 'function') return null
  const sample = buildSample(session, range, options.summarySampleChars)
  if (sample.length < 80) {
    log?.('info', `这段没有可摘的文字（样本只有 ${sample.length} 字），只留指针`)
    return null
  }
  let text = ''
  try {
    text = String(await callModel(取提示词(options.archiveRoot ?? '', '蒸摘要块'), sample) ?? '').trim()
  } catch (error) {
    log?.('warn', `摘要模型失败，退回只有指针：${error?.message ?? error}`)
    return null
  }
  if (text === '') {
    log?.('warn', `摘要模型回了空正文（样本 ${sample.length} 字），换短样本再试一次`)
    try {
      text = String(await callModel(取提示词(options.archiveRoot ?? '', '蒸摘要块'), sample.slice(0, 4000)) ?? '').trim()
    } catch (error) {
      log?.('warn', `摘要模型第二次也失败：${error?.message ?? error}`)
      return null
    }
    if (text === '') {
      log?.('warn', '摘要模型两次都回空，这一段只留指针')
      return null
    }
    log?.('info', '摘要第二次成了（用了短样本）')
  }
  // 字数打回（2026-12-06）：多了让它自己压，少了让它自己补，最多两次，第三次收下。
  // 以前只写提示词、不校验，模型写多少算多少（那天写了一千零八十字）。
  const 取长 = (s) => {
    const 行们 = String(s).split('\n')
    行们.shift()
    return 行们.join('\n').trim()
  }
  let 试 = 0
  while (试 < 2) {
    const 长 = 取长(text)
    const 字数 = 长.length
    if (字数 >= 700 && 字数 <= 1200) break
    const 话 = 字数 > 1200
      ? `上一版 ${字数} 字，超出上限。请把它压到七百到一千二百字之间：保留那句原话和当时的味道，删掉次要的过程细节，仍然是连贯的一段叙述，仍然不要写「下一步」。`
      : `上一版只有 ${字数} 字，太短。请写够七百到九百字：把这段里真发生的事补全，用「你说」「我说」，保留那句原话和当时的味道，仍然是连贯的一段叙述，不要分点，不要写「下一步」。`
    试 += 1
    log?.('info', `摘要 ${字数} 字，超出范围，第 ${试} 次打回`)
    try {
      const 再 = String(await callModel(取提示词(options.archiveRoot ?? '', '蒸摘要块'), 话 + '\n\n【上一版】\n' + String(text)) ?? '').trim()
      if (再 !== '') text = 再
    } catch (error) {
      log?.('warn', `摘要打回失败，用原稿：${error?.message ?? error}`)
      break
    }
  }

  // 叙述式（2026-12-06）：提示词改成「第一行短句 + 空行 + 一段叙述」，
  // 不再是【短】【在干什么】那种条目卡，所以解析也照新格式来。
  const 拆 = 拆摘要(text)
  log?.('info', `写摘要：样本 ${sample.length} 字，短 ${拆.short === null ? 0 : 拆.short.length} 字，长 ${拆.long === null ? 0 : 拆.long.length} 字`)
  return { short: 拆.short, long: 拆.long, 转述: true }
}

/**
 * 挑待压段（内部）：量水位 → 到线 → 挑段 → 手动锁 / 配平挪界。
 * 只读表层、不写摘要、不动表层；没到线或挑不出段返回 null。
 */
function 挑待压段(session, options, log) {
  // 挑段之前先把悬空的工具调用补上（2026-12-02）：
  // 不补的话配平数回不到零，pickRange 永远找不到安全切点，日志只写「挑不出能压的段」。
  补悬空(session, log)
  // 计量一次，水位和挑段共用这一套数（2026-12-02 对齐 DSH）
  const m = 计量(session, options)
  // 2026-12-25：自动压缩只认接口真数。真数没回来（刚重启、或这一轮没报 usage）就别拿
  // 「估算 × 系数」去撞线——系数是压缩前的旧账（24.551 把 16 万估成 414 万），白烧一次压缩、
  // 还把缓存全打掉。手动收（你亲手点的那种）照旧能走估算。
  if (options?.手动 !== true && m.真数 <= 0) {
    log('info', '压一轮：这轮没拿到接口真数，自动压缩先等一轮')
    return null
  }
  // 2026-12-08 修：真数拿不到时，用「估算 × 系数」当水位。
  // 以前直接拿估算值比硬线，估算偏小两倍半，于是永远“没到线”，压不动。
  const total = m.真数 > 0 ? m.totalTokens : Math.round(Number(m.估合计 ?? m.totalTokens) * (Number(m.系数) || 1))
  if (total <= 0) return null
  log('info', `压一轮：水位 ${total}（${m.真数 > 0 ? '接口真数' : '估算'}，估算合计 ${m.估合计}，系数 ${m.系数}）`)
  const threshold = options?.手动 === true ? 0 : (Number(options.thresholdTokens) || 20000)
  if (total < threshold) {
    log('info', `压一轮：${total} token，没到线（${threshold}）`)
    return null
  }
  const retain = Number(options?.retainTokens) || 8000
  // 手动收走简单路：复杂挑段在小宿主上一直被拒（时间闸/配对/预算叠在一起），
  // 而手动收本来就是「我挑段、你点头」，给它一条直路（2026-12-01）。
  // 手动收也要守三道锁（照插件，2026-12-02）：时间闸、单次上限、保底。手动不是后门。
  let range = pickRange(session, m, retain, total, options)
  if (range !== null && options?.手动 === true) {
    const 锁后 = applyManualLock(session, range.startIdx, range.endIdx, m, options, log)
    if (锁后 === null) {
      log('info', '压一轮：手动收被锁挡住（低于最少切量 / 时间闸内 / 会压破保底），这一轮不收')
      return null
    }
    const 节点们 = session.surface.nodes
    range = {
      start: 节点们[锁后.startIdx],
      end: 节点们[锁后.endIdx],
      startIdx: 锁后.startIdx,
      endIdx: 锁后.endIdx,
      tokens: 锁后.tokens,
    }
  }
  if (range === null) {
    log('info', '压一轮：挑不出能压的段')
    return null
  }
  log('info', `压一轮：选中 seq ${range.start}–${range.end}，约 ${range.tokens} token`)
  // 配平修正（2026-12-06）：区间两头必须落在「没有悬着调用」的位置。
  // 以前只要压着就整轮拒（今天就是栽在这），现在自动往里挪，挪不动才让写的时候报错。
  try {
    const b = surfaceBalance(session)
    const 节点们 = session.surface.nodes
    let s = range.startIdx
    let e = range.endIdx
    while (s < e && Number(b.before[s] ?? 0) > 0) s += 1
    while (e > s && Number(b.after[e] ?? 0) > 0) e -= 1
    if (s !== range.startIdx || e !== range.endIdx) {
      let tokens = 0
      for (let i = s; i <= e; i += 1) tokens += Number(m.nodes[i]?.tokens ?? 0)
      log('info', `压一轮：两头压着调用，区间挪到 seq ${节点们[s]}–${节点们[e]}，约 ${tokens} token`)
      range = { start: 节点们[s], end: 节点们[e], startIdx: s, endIdx: e, tokens }
    }
  } catch (e) { 静默(e, '压缩') }
  return { range, m, total, threshold }
}

/**
 * 压一轮：挂账 → 摘要机候选 → 主脑审稿 → 定稿。自动 / 手动共用这一条。
 * 只把候选与审稿记进账本，不动表层；下一轮开头由 应用待压 过账。
 */
export async function 压一轮(session, options, log = () => {}, callModel = null, 审稿 = null) {
  return await 推进摘要候选(session, options, log, callModel, 审稿)
}

// ---------- 压缩两拍（2026-12-27）：摘要机候选 → 主脑审 → 定稿 → 下一轮开头过账 ----------

function 作废待压(session, pending, 原因, log = () => {}) {
  try { session.append('compaction/pending-dropped', { id: pending.id, 原因, at: Date.now() }, { surfaceOp: { op: 'none' } }) } catch (e) { 静默(e, '压缩') }
  log('warn', `待压 seq ${pending.start}–${pending.end} 作废：${原因}`)
  return null
}

/** 核对旧待压的区间快照还在不在：内容被改过/换过，就不能拿旧稿去套。 */
export function 核对待压(session, pending) {
  const 节点们 = session?.surface?.nodes ?? []
  const s = 节点们.indexOf(pending?.start)
  const e = 节点们.indexOf(pending?.end)
  if (s < 0 || e < s) return { ok: false, 原因: '区间已不在表层里' }
  if (!Array.isArray(pending?.shadowedSeqs)) return { ok: false, 原因: '旧待压没有区间快照' }
  const 现在 = 节点们.slice(s, e + 1)
  const 原 = pending.shadowedSeqs
  if (现在.length !== 原.length || 现在.some((seq, i) => seq !== 原[i])) {
    return { ok: false, 原因: '区间内容已变' }
  }
  return { ok: true, startIdx: s, endIdx: e, shadowedSeqs: 现在 }
}

/** 从账本翻待压：最新的、区间还在表层里、没作废的；配它最新的候选稿与审稿记录。 */
export function 取待压(session) {
  const 事 = typeof session?.allEvents === 'function' ? session.allEvents() : []
  const 作废 = new Set()
  for (const e of 事) {
    if (e?.type === 'compaction/pending-dropped') {
      const id = e.data?.id
      if (typeof id === 'string') 作废.add(id)
    }
  }
  const 节点们 = session?.surface?.nodes ?? []
  let pending = null
  for (let i = 事.length - 1; i >= 0; i -= 1) {
    const e = 事[i]
    if (e?.type !== 'compaction/pending') continue
    const d = e.data ?? {}
    if (typeof d.id !== 'string' || 作废.has(d.id)) continue
    if (!节点们.includes(d.start) || !节点们.includes(d.end)) continue
    pending = { ...d }
    break
  }
  if (pending === null) return null
  let candidate = null
  let review = null
  for (let i = 事.length - 1; i >= 0; i -= 1) {
    const e = 事[i]
    if (e?.data?.id !== pending.id) continue
    if (candidate === null && e?.type === 'compaction/summary-candidate') candidate = { ...e.data }
    if (review === null && e?.type === 'compaction/summary-review') review = { ...e.data }
    if (candidate !== null && review !== null) break
  }
  const 配上了 = candidate !== null && review !== null && review.轮次 === candidate.轮次
  const 定稿 = Boolean(配上了 && ['收', '改', '兜底'].includes(review.决断)
    && typeof review.定稿长 === 'string' && review.定稿长.trim() !== '')
  const 终态弃稿 = Boolean(review !== null && review.决断 === '弃' && Number(review.轮次) >= 2)
  return {
    pending,
    candidate,
    review,
    定稿,
    终态弃稿,
    候选数: 事.filter((e) => e?.type === 'compaction/summary-candidate' && e.data?.id === pending.id).length,
    审稿数: 事.filter((e) => e?.type === 'compaction/summary-review' && e.data?.id === pending.id).length,
    attempts: Math.max(Number(candidate?.轮次) || 0, Number(review?.轮次) || 0),
  }
}

/** 给页面看的压缩状态：待写候选 / 待主脑审 / 已定稿 / 弃稿终态。 */
export function 取压缩态(session) {
  const 待 = 取待压(session)
  if (待 === null) return null
  const { pending, candidate, review } = 待
  const 节点们 = session?.surface?.nodes ?? []
  const s = 节点们.indexOf(pending.start)
  const e = 节点们.indexOf(pending.end)
  const 已审 = candidate !== null && review !== null && review.轮次 === candidate.轮次
  const 待审 = candidate !== null && !已审
  const 阶段 = 待.终态弃稿 ? '弃稿终态' : (待.定稿 ? '已定稿' : (待审 ? '待主脑审' : '待写候选'))
  const 定稿短 = 待.定稿 ? String(review.定稿短 ?? '') : ''
  const 定稿长 = 待.定稿 ? String(review.定稿长 ?? '') : ''
  return {
    待压: true,
    阶段,
    摘要稿: 待.定稿,
    起: pending.start,
    止: pending.end,
    条数: s >= 0 && e >= s ? e - s + 1 : 0,
    token: Number(pending.tokens) || 0,
    短: 待.定稿 ? 定稿短 : (candidate?.short ?? ''),
    稿字: 待.定稿 ? 定稿长.length : String(candidate?.long ?? '').length,
    写者: 待.定稿 ? String(review.写者 ?? '') : '',
    审者: 待.定稿 ? String(review.审者 ?? '') : '',
    转述: 待.定稿 ? review.转述 === true : false,
  }
}

/** 写候选稿，失败再试一次；两次都不成返回 null。 */
async function 写候选两次(session, range, options, log, callModel, 反馈) {
  for (let 试 = 0; 试 < 2; 试 += 1) {
    const 果 = await 写摘要候选(session, range, options, log, callModel, 反馈)
    if (果 !== null && typeof 果.long === 'string' && 果.long.trim() !== '') return 果
    log('warn', `摘要机没写出候选（第 ${试 + 1} 次）`)
  }
  return null
}

/**
 * 推进候选摘要：待压 → 摘要机写候选 → 主脑审（收/改/弃）→ 定稿。
 * 审稿两次无效才降级摘要机转述兜底；弃稿重写一次；两次弃稿进终态，原文保留等人工处理。
 */
export async function 推进摘要候选(session, options, log = () => {}, callModel = null, 审稿 = null) {
  const 挂 = 压一轮挂账(session, options, log)
  if (挂 === null) return null
  const 成态 = (待, 核) => ({
    ...待.pending,
    startIdx: 核.startIdx,
    endIdx: 核.endIdx,
    待压: true,
    已有: true,
    摘要稿: 待.定稿,
    终态: 待.终态弃稿 ? '弃稿' : null,
    写者: 待.定稿 ? String(待.review.写者 ?? '') : '',
    审者: 待.定稿 ? String(待.review.审者 ?? '') : '',
    转述: 待.定稿 ? 待.review.转述 === true : false,
    定稿短: 待.定稿 ? String(待.review.定稿短 ?? '') : '',
    定稿长: 待.定稿 ? String(待.review.定稿长 ?? '') : '',
  })
  for (let 步 = 0; 步 < 12; 步 += 1) {
    const 待 = 取待压(session)
    if (待 === null) return null
    const { pending, candidate, review } = 待
    const 核 = 核对待压(session, pending)
    if (!核.ok) return 作废待压(session, pending, 核.原因, log)
    if (待.终态弃稿) {
      log('warn', `待压 seq ${pending.start}–${pending.end} 已两次弃稿，原文保留等人工处理`)
      return 成态(待, 核)
    }
    if (待.定稿) return 成态(待, 核)
    const range = { start: pending.start, end: pending.end, startIdx: 核.startIdx, endIdx: 核.endIdx, tokens: Number(pending.tokens) || 0 }
    const 已审 = candidate !== null && review !== null && review.轮次 === candidate.轮次
    if (已审 && review.决断 === '弃') {
      // 第一次弃稿：带着主脑的理由让摘要机重写一轮；第二次弃稿下一圈进终态。
      const 新轮 = Number(review.轮次) + 1
      const 新稿 = await 写候选两次(session, range, options, log, callModel, String(review.理由 ?? ''))
      if (新稿 === null) return 作废待压(session, pending, '主脑弃稿后，摘要机两次都没写出新候选', log)
      const 候选记录 = { id: pending.id, 轮次: 新轮, short: 新稿.short ?? null, long: 新稿.long.trim(), 写者: '摘要机', at: Date.now() }
      session.append('compaction/summary-candidate', 候选记录, { surfaceOp: { op: 'none' } })
      log('info', `摘要机候选已存：待压 ${pending.id} 第 ${新轮} 轮，长 ${候选记录.long.length} 字（按主脑弃稿意见重写）`)
      continue
    }
    if (candidate === null) {
      const 新轮 = (review?.决断 === '弃' ? Number(review.轮次) + 1 : 1)
      const 反馈 = review?.决断 === '弃' ? String(review.理由 ?? '') : ''
      const 新稿 = await 写候选两次(session, range, options, log, callModel, 反馈)
      if (新稿 === null) return 作废待压(session, pending, '摘要机两次都没写出候选', log)
      const 候选记录 = { id: pending.id, 轮次: 新轮, short: 新稿.short ?? null, long: 新稿.long.trim(), 写者: '摘要机', at: Date.now() }
      session.append('compaction/summary-candidate', 候选记录, { surfaceOp: { op: 'none' } })
      log('info', `摘要机候选已存：待压 ${pending.id} 第 ${新轮} 轮，长 ${候选记录.long.length} 字`)
      continue
    }
    if (!已审) {
      let 审果 = null
      for (let 试 = 0; 试 < 2; 试 += 1) {
        if (typeof 审稿 !== 'function') break
        const 追问 = 试 === 0 ? '' : '上一版格式不对或改稿太短。请只按【决断】【短句】【正文】【理由】四栏输出，【正文】写够七百到九百字。'
        let 回 = null
        try {
          回 = await 审稿(session, range, { ...candidate }, options, log, 追问)
        } catch (error) {
          log('warn', `主脑审稿调用失败（第 ${试 + 1} 次）：${error?.message ?? error}`)
        }
        if (回 === null || typeof 回 !== 'object' || !['收', '改', '弃'].includes(回.决断)) {
          log('warn', `主脑审稿无效（第 ${试 + 1} 次），还没给出可解析的决断`)
          continue
        }
        if (回.决断 === '改' && String(回.正文 ?? '').trim().length < 400) {
          log('warn', `主脑改稿太短（${String(回.正文 ?? '').trim().length} 字），打回`)
          continue
        }
        if (回.决断 === '改' && String(回.短句 ?? '').trim() === '') {
          log('warn', '主脑改稿缺短句，打回')
          continue
        }
        if (回.决断 === '弃' && String(回.理由 ?? '').trim() === '') {
          log('warn', '主脑弃稿没写理由，打回')
          continue
        }
        审果 = 回
        break
      }
      if (审果 === null) {
        const 兜底 = await 写摘要(session, range, options, log, callModel)
        if (兜底 === null || typeof 兜底.long !== 'string' || 兜底.long.trim() === '') {
          return 作废待压(session, pending, '主脑审稿两次无效，摘要机兜底也写不出', log)
        }
        const 记录 = {
          id: pending.id, 轮次: candidate.轮次, 决断: '兜底',
          定稿短: 兜底.short ?? null, 定稿长: 兜底.long.trim(),
          理由: '主脑审稿两次无效，摘要机转述兜底',
          写者: '摘要机', 审者: '兜底', 转述: true, at: Date.now(),
        }
        session.append('compaction/summary-review', 记录, { surfaceOp: { op: 'none' } })
        log('warn', `摘要定稿：待压 ${pending.id} 主脑审稿两次无效，摘要机转述兜底 ${记录.定稿长.length} 字`)
        continue
      }
      let 记录
      if (审果.决断 === '收') {
        记录 = { id: pending.id, 轮次: candidate.轮次, 决断: '收', 定稿短: candidate.short ?? null, 定稿长: String(candidate.long).trim(), 理由: '', 写者: '摘要机', 审者: '主脑', 转述: false, at: Date.now() }
      } else if (审果.决断 === '改') {
        记录 = { id: pending.id, 轮次: candidate.轮次, 决断: '改', 定稿短: String(审果.短句).trim(), 定稿长: String(审果.正文).trim(), 理由: '', 写者: '主脑', 审者: '主脑', 转述: false, at: Date.now() }
      } else {
        记录 = { id: pending.id, 轮次: candidate.轮次, 决断: '弃', 定稿短: '', 定稿长: '', 理由: String(审果.理由).trim(), 写者: '', 审者: '主脑', 转述: false, at: Date.now() }
      }
      session.append('compaction/summary-review', 记录, { surfaceOp: { op: 'none' } })
      log('info', `主脑审稿：待压 ${pending.id} 第 ${candidate.轮次} 轮 -> ${记录.决断}${记录.决断 === '弃' ? '（' + 记录.理由 + '）' : '，定稿 ' + 记录.定稿长.length + ' 字'}`)
      continue
    }
  }
  log('warn', '摘要推进超过最大步数，先停在这里等下一轮')
  return null
}

/**
 * 到线只挂账：挑好段、写一条只进账本的 compaction/pending，表层原文一个字不动、不写归档。
 * 已有没作废的待压就复用它，不另挂一段；快照对不上则作废重挑。
 */
export function 压一轮挂账(session, options, log = () => {}) {
  const 已有 = 取待压(session)
  if (已有 !== null) {
    const 核 = 核对待压(session, 已有.pending)
    if (!核.ok) {
      作废待压(session, 已有.pending, 核.原因, log)
    } else if (已有.终态弃稿 && options?.手动 !== true) {
      return { ...已有.pending, startIdx: 核.startIdx, endIdx: 核.endIdx, 待压: true, 已有: true, 摘要稿: false, 终态: '弃稿' }
    } else if (已有.终态弃稿 && options?.手动 === true) {
      session.append('compaction/pending-dropped', { id: 已有.pending.id, 原因: '手动重来，清掉弃稿终态', at: Date.now() }, { surfaceOp: { op: 'none' } })
      log('info', `手动收：清掉 seq ${已有.pending.start}–${已有.pending.end} 的弃稿终态，重挑一段`)
    } else {
      log('info', `压一轮：已有待压 seq ${已有.pending.start}–${已有.pending.end}，不另挂`)
      return { ...已有.pending, startIdx: 核.startIdx, endIdx: 核.endIdx, 待压: true, 已有: true, 摘要稿: 已有.定稿 }
    }
  }
  const 挑 = 挑待压段(session, options, log)
  if (挑 === null) return null
  const { range, total, threshold } = 挑
  const shadowedSeqs = session.surface.nodes.slice(range.startIdx, range.endIdx + 1)
  const id = `待-${Date.now().toString(36)}-${randomUUID().slice(0, 4)}`
  const pending = {
    id,
    start: range.start,
    end: range.end,
    startIdx: range.startIdx,
    endIdx: range.endIdx,
    tokens: range.tokens,
    total,
    threshold,
    at: Date.now(),
    shadowedSeqs,
  }
  session.append('compaction/pending', pending, { surfaceOp: { op: 'none' } })
  log('info', `压一轮：到线挂账 seq ${range.start}–${range.end}，约 ${range.tokens} token，表层先不动`)
  return { ...pending, 待压: true, 摘要稿: false }
}

/**
 * 下一轮开头过账：有待压 + 主脑定稿 → 核对区间快照 → 替换表层 seq 区间 → 写归档。
 * 快照对不上、过账失败都作废返回 null；终态弃稿保留待压不动，等人工处理。
 */
export async function 应用待压(session, options, log = () => {}, callModel = null) {
  const 待 = 取待压(session)
  if (待 === null) return null
  const { pending, review } = 待
  const 核 = 核对待压(session, pending)
  if (!核.ok) return 作废待压(session, pending, 核.原因, log)
  if (待.终态弃稿) {
    log('warn', `待压 seq ${pending.start}–${pending.end} 已两次弃稿，原文保留，这一轮不过账`)
    return null
  }
  if (!待.定稿 || review === null || typeof review.定稿长 !== 'string' || review.定稿长.trim() === '') {
    log('info', `待压 seq ${pending.start}–${pending.end} 还没有定稿摘要，这一轮先不过账`)
    return null
  }
  const range = { start: pending.start, end: pending.end, startIdx: 核.startIdx, endIdx: 核.endIdx, tokens: Number(pending.tokens) || 0 }
  try {
    const result = writeCompaction(session, range, options, {
      short: review.定稿短 ?? null,
      long: review.定稿长.trim(),
      转述: review.转述 === true,
    }, log, 核.shadowedSeqs)
    const 归档 = 写归档(session, range, result.shadowedSeqs ?? [], options, log, result.compactionId, result.day)
    log('info', `过账：待压 seq ${range.start}–${range.end} 已换成摘要块，归档 ${归档.file}`)
    if (归档.file !== `${result.compactionId}.jsonl` || !existsSync(归档.path)) {
      log('error', `过账：指针和归档对不上！指针 ${result.compactionId}.jsonl，落盘 ${归档.file}`)
    }
    if (typeof callModel === 'function' && typeof 归档.path === 'string') {
      打标归档(归档.path, options.archiveRoot, log, callModel)
        .then((r) => log('info', `归档打标完成：${归档.file} 新增 ${r?.新增 ?? 0} 条，跳过 ${r?.跳过 ?? 0} 条`))
        .catch((e) => log('warn', `归档打标挂了：${e?.message ?? e}`))
    }
    return { ...result, ...归档 }
  } catch (error) {
    return 作废待压(session, pending, '过账失败：' + String(error?.message ?? error), log)
  }
}

export { writeCompaction }


// ---------- 从 engine 带过来的四个小件 ----------

const CHECKPOINT_PREAMBLE = '【这一段已压缩成摘要，当背景读，别复述。】'
// 摘要机兜底时写的那份是旁观者转述。抬头必须说清楚，
// 不然主脑读回自己的上下文，会把这份转述当成自己当时说过的话。
const 转述抬头 = '【这一段已压缩成摘要（事后转述，不是当时的原话），当背景读，别复述。】'

function moodFromBlock(text) {
  if (typeof text !== 'string' || text.trim() === '') return { mood: '', residue: '' }
  const lines = text.split('\n').map((line) => line.trim()).filter((line) => line.length > 0)
  const mood = MOOD_WORDS.find((word) => text.includes(word)) ?? ''
  const pick = lines.find((line) => MOOD_WORDS.some((word) => line.includes(word)))
    ?? lines.find((line) => line.includes('那天'))
    ?? ''
  return { mood, residue: pick.slice(0, 100) }
}

/** 从被压段的尾部往前找最后一句用户原话（跳过系统注入）。 */
function lastUserTextIn(session, range) {
  for (let index = range.endIdx; index >= range.startIdx; index -= 1) {
    const event = session.eventAt(session.surface.nodes[index])
    if (event?.type !== 'user/message') continue
    const text = contentTextOf(event)
    if (text === null || text.length < 4 || isInjectedText(text)) continue
    return text.slice(0, 50)
  }
  return ''
}

/** 当前开着的是第几轮；自动压缩必须落在开着的轮里。 */
function openTurnOf(session) {
  for (let at = session.seq - 1; at >= 0; at -= 1) {
    const event = session.eventAt(at)
    if (event === undefined) continue
    if (event.type === 'turn/start') return event.data?.turn ?? null
    if (event.type === 'turn/end') return null
  }
  return null
}


// 情绪词表（从 engine 带过来）
const MOOD_WORDS = ['高兴', '闷', '紧', '慌', '热', '累', '松', '静', '难过', '踏实', '上头', '乏', '疼']

// ---------- 折叠：摘要块到期按层降 ----------

/**
 * 折一轮：块超预算就把最老的按层降（L1 按天并、L2 按周并）。
 * 24 小时内的块不动；只报不动的用 foldDryRun。
 */
export function 折叠一轮(session, options, log = () => {}) {
  // foldSummaries 只在签名里带 ctx，里面没用到，传 null 就行
  return foldSummaries(null, options, session, log)
}
