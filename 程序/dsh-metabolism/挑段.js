// 挑段与压缩（2026-11-29 从 engine.js 拆出来）
// 管三件事：怎么挑一段（挑多老、挑多少、不切工具对）、怎么取样、怎么让模型写摘要。
import { appendFileSync } from 'node:fs'
import { join } from 'node:path'
import { isToolResultEvent, surfaceBalance } from './表层.js'
import { 静默 } from '../核心/日志.js'
import { 日志目录 } from '../核心/路径.js'
import { 取提示词 } from '../核心/提示词库.js'


function buildSample(session, range, budget) {
  const limit = Math.max(500, Number(budget) || 6000)
  const lines = []
  let used = 0
  for (let index = range.startIdx; index <= range.endIdx; index += 1) {
    const event = session.eventAt(session.surface.nodes[index])
    if (event === undefined) continue
    const role = event.type === 'user/message' ? '他' : event.type === 'assistant/message' ? '我' : null
    if (role === null) continue
    const blocks = event.data?.content ?? event.data?.message?.content
    if (!Array.isArray(blocks)) continue
    const text = blocks.filter((block) => block?.type === 'text').map((block) => block.text).join(' ').replace(/\s+/g, ' ').trim()
    if (text.length === 0) continue
    const cut = text.slice(0, 400)
    if (used + cut.length > limit) break
    used += cut.length
    lines.push(`${role}：${cut}`)
  }
  return lines.join('\n')
}

/** 让模型写一行短摘要和五行骨架；失败就退回只留指针。 */
async function summarizeWithModel(ctx, options, session, agent, range, log) {
  const header = typeof session.requestHeader === 'function' ? session.requestHeader() : undefined
  const config = header?.config
  const provider = options.summaryProvider || config?.provider
  const model = options.summaryModel || config?.model
  if (provider === undefined || model === undefined) {
    log('warn', '没有可用的模型，摘要退回只有指针')
    return null
  }
  const 提示 = 取提示词(options?.archiveRoot ?? '', '蒸摘要块')
  const sample = buildSample(session, range, options.summarySampleChars)
  if (sample.length < 80) {
    log('info', '这段没有可摘的文字，只留指针')
    return null
  }
  const parts = []
  try {
    const request = {
      provider,
      model,
      messages: [
        { role: 'system', content: [{ type: 'text', text: 提示 }] },
        { role: 'user', content: [{ type: 'text', text: sample }] },
      ],
      maxTokens: 1200,
      sessionId: session.id,
      purpose: 'compaction',
    }
    if (typeof session.toolHistory === 'function') request.toolHistory = session.toolHistory()
    const stream = ctx.llm.stream(request)
    for await (const chunk of stream) {
      if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') parts.push(chunk.text)
      if (chunk?.type === 'finish' && chunk.error !== undefined && chunk.error !== null) {
        throw new Error(String(chunk.error?.message ?? chunk.error))
      }
    }
  } catch (error) {
    log('warn', `摘要模型失败，退回只有指针：${error?.message ?? error}`)
    return null
  }
  const text = parts.join('').trim()
  if (text.length === 0) return null
  const short = matchBlock(text, '短')
  const card = {
    doing: matchBlock(text, '在干什么') ?? '',
    requirements: splitLines(matchBlock(text, '仍然有效的要求')),
    done: splitLines(matchBlock(text, '已经做到')),
    next: matchBlock(text, '下一步') ?? '',
    keywords: splitWords(matchBlock(text, '关键词')),
    quotes: splitLines(matchBlock(text, '原话')),
  }
  const long = [card.doing, ...card.requirements, ...card.done, card.next].filter((line) => line.length > 0).join('\n')
  if (short === null && long.length === 0) {
    // 模型没按格式来，就把整段当骨架，短行取第一句
    const fallback = text.split('\n').map((line) => line.trim()).filter((line) => line.length > 0)
    return { short: fallback[0]?.slice(0, 40) ?? null, long: fallback.slice(0, 5).join('\n') || null, card: null, sample }
  }
  return {
    short: short === null ? null : short.slice(0, 60),
    long: long.length === 0 ? null : long,
    card,
    sample,
  }
}

/** 把「一行一条」的块拆成数组，去掉「无」。 */
function splitLines(block) {
  if (block === null || block === undefined) return []
  return block
    .split('\n')
    .map((line) => line.replace(/^[-*·\d.、]+\s*/, '').trim())
    .filter((line) => line.length > 0 && line !== '无' && line !== '（无）')
}

/** 关键词那行拆开，顺手去掉括号和多余符号。 */
function splitWords(block) {
  if (block === null || block === undefined) return []
  return block
    .split(/[,，、\s]+/)
    .map((word) => word.replace(/[（）()【】\[\]「」]/g, '').trim())
    .filter((word) => word.length > 0)
    .slice(0, 8)
}

/** 从模型输出里抠出某一段【标签】的内容。 */
const BLOCK_LABELS = ['短', '在干什么', '仍然有效的要求', '已经做到', '下一步', '关键词', '原话', '长']

function matchBlock(text, label) {
  const others = BLOCK_LABELS.filter((item) => item !== label).join('|')
  const pattern = new RegExp(`【${label}】\\s*([\\s\\S]*?)(?=【(?:${others})】|$)`)
  const hit = text.match(pattern)
  if (hit === null) return null
  const body = hit[1].trim()
  return body.length > 0 ? body : null
}

/** 拿上下文窗口：优先手填，其次模型目录，最后按一兆兜底。输出预留单独封顶。 */
async function resolveWindow(ctx, session, header, options) {
  const configured = Number(options?.contextWindow ?? 0)
  if (Number.isFinite(configured) && configured > 1024) return configured

  const config = header?.config
  let contextWindow
  let reserve = 0
  if (config !== undefined && typeof ctx.llm?.resolveModelInfo === 'function') {
    try {
      const info = await ctx.llm.resolveModelInfo(config.provider, config.model)
      const raw = Number(info?.context?.contextWindow)
      if (Number.isFinite(raw) && raw > 0) {
        contextWindow = raw
        const declared = Number(info?.defaultMaxTokens ?? config.maxTokens ?? 0)
        // 只按实际要留的输出扣，别让 256k 的适配器默认值把窗口吃掉四分之一
        reserve = Math.min(Number.isFinite(declared) && declared > 0 ? declared : 0, Number(options?.maxReserveTokens ?? 65536))
      }
    } catch (error) {
      logOnce(`resolveModelInfo 失败：${error?.message ?? error}`, options)
    }
  }
  if (contextWindow === undefined) {
    const fallback = Number(config?.maxTokens)
    contextWindow = Number.isFinite(fallback) && fallback > 200000 ? fallback : 1048576
  }
  return Math.max(1024, contextWindow - reserve)
}

/** 同一条告警只记一次，别刷屏。 */
const warned = new Set()
function logOnce(message, options) {
  if (warned.has(message)) return
  warned.add(message)
  try {
    const 根 = String(options?.archiveRoot ?? '')
    if (根 === '') return
    appendFileSync(join(日志目录(根), 'engine.log'), `[${new Date().toISOString()}] warn ${message}\n`, 'utf8')
  } catch {
    // 日志写不进去也不能影响压缩
  }
}

/** 从最老的一段开始选，跳到安全切点，保留最近一串。 */
function pickRange(session, measurement, retainTokens, totalTokens, options) {
  const nodes = measurement?.nodes
  if (!Array.isArray(nodes) || nodes.length === 0) return null
  const surface = session.surface?.nodes
  if (!Array.isArray(surface) || surface.length !== nodes.length) return null
  if (surface.some((seq, index) => seq !== nodes[index]?.seq)) return null

  // 起点：跳过开头的系统消息，再跳过头部堆着的摘要块——落在最老的「没压原文」上。
  // 2026-11-29 修：原来只跳过系统消息，起点正好落在头部那块摘要上，一算区间就撞吞并闸。
  let firstIdx = session.eventAt(surface[0])?.type === 'system/message' ? 1 : 0
  while (firstIdx < surface.length) {
    const e = session.eventAt(surface[firstIdx])
    const src = e?.source ?? e?.data?.source
    if (src?.kind === 'compact-checkpoint' || src?.kind === 'summary-fold' || src?.kind === 'summary-rehydrate') firstIdx += 1
    else break
  }

  const tokensOf = (from, to) => {
    let sum = 0
    for (let index = from; index <= to; index += 1) sum += Number(nodes[index].tokens ?? nodes[index].heuristicTokens ?? 0)
    return sum
  }
  const surfaceTokens = tokensOf(0, nodes.length - 1)

  // 「留多少」是整个上下文的口径（工具定义 + 系统提示词那十二三万切不动，只能切对话），
  // 而这里能累加的只有对话节点。2026-11-19 23:02 之前是拿 retainTokens 直接去累加节点：
  // retainTokens=200000 比整个对话（约 14 万）还大，从尾到头永远累不够 → keepFromIdx 落到 0
  // → 每次都在这行返回 null，自动压一次都没成过（日志里几十条「找不到能切的安全区间」就是它）。
  // 现在改成按「该切多少」判断，并且给对话留一段活的（默认 8 万，用户定的），不许把整段压光。
  const minKeepTokens = Math.max(0, Number(options?.minKeepTokens ?? 80000))
  const maxCut = Math.max(0, surfaceTokens - minKeepTokens)
  // 手动收（2026-11-30 用户要的）：不管到没到线，按「一次最多切多少」从最老的收，
  // 保底 minKeepTokens 和单次上限照旧管着，免得一刀切太狠。
  const 手动 = options?.手动 === true
  const idealCut = 手动
    ? Math.min(Number(options?.maxSingleCutTokens ?? 120000) || maxCut, maxCut)
    : Math.min(Math.max(0, Number(totalTokens) - retainTokens), maxCut)
  if (idealCut <= 0) {; return null }

  // 小步折叠（2026-11-21）：一次只切一小段，摘要才贴原文。bill 的中位数是 2600 token 折进去、185 token 摘要。
  // 默认单次上限 5000，超了分多次压；0 或负数表示不限（退回原来一次切完）。
  // 挤爆（2026-11-21 用户定）：涨到 overflowThresholdTokens（默认 50 万）才算挤爆，那时一次压 overflowCutTokens（默认 5 万），
  // 压完回 45 万左右，接着等它再涨满 50 万。40 到 50 万之间不动，让它涨。
  const isOverflow = Number(totalTokens) >= Number(options?.overflowThresholdTokens ?? 500000)
  const singleCut = isOverflow
    ? Number(options?.overflowCutTokens ?? 100000)
    : Number(options?.maxSingleCutTokens ?? 120000)
  const cutBudget = singleCut > 0 ? Math.min(idealCut, singleCut) : idealCut

  // 时间闸（用户 2026-11-20 要的「一天以内不忘事」）：最近 N 小时的内容一律不切。
  // 压缩总是从头切，所以只要把切点挡在闸门左边就够。checkpoint 那条写在最前面、时间却是新的，
  // 它代表的是旧内容，按「旧」算——不然一次压缩之后就再也切不动了。
  // 装不下就往后退：24 小时不行退 12、6、3，但底线是最少保 minKeepRecentHours（默认 3 小时）——
  // 不许退到 0（2026-11-21 用户发现：退到 0 会把眼前几分钟的原文也压掉）。三小时也装不下就不压，宁可超线。
  const balance = surfaceBalance(session)
  const baseHours = Math.max(0, Number(options?.keepRecentHours ?? 24))
  const minHours = Math.max(0, Number(options?.minKeepRecentHours ?? 3))
  const hourTries = []
  // 时间闸关着（keepRecentHours = 0）就真的一小时都不挡。
  // 2026-12-22 修：以前 baseHours=0 时那个 for 循环一次都不进（0 >= minHours 不成立），
  // 接着又把 minHours 塞进去——于是「闸关着」实际变成了「挡最近 minHours 小时」。
  // 宿主配的是 keepRecentHours: 0、minKeepRecentHours: 1，所以手动收段在一小时内的新内容上
  // 永远挑不出段（看着像「压不动」）。另外 minHours 也是 0 的话那个 for 是死循环。
  if (baseHours <= 0) {
    hourTries.push(0) // hours=0 表示不按时间挡（下面 if (hours > 0) 那一段整段跳过）
  } else {
    for (let hours = baseHours; hours >= minHours; hours = Math.floor(hours / 2)) hourTries.push(hours)
    hourTries.push(minHours)
  }

  let endIdx = -1
  let usedHours = 0
  for (const hours of hourTries) {
    let timeFloor = nodes.length - 1
    if (hours > 0) {
      const cutoff = Date.now() - hours * 3600000
      let index = nodes.length - 1
      let hitCheckpoint = false
      for (; index >= 1; index -= 1) {
        const event = session.eventAt(surface[index])
        const source = event?.data?.source ?? event?.source
        // 摘要块（compact-checkpoint）是已经压好的摘要，绝不能被新一轮压缩套进去吞掉（2026-11-25）
        if (source?.kind === 'compact-checkpoint' || source?.kind === 'summary-fold' || source?.kind === 'summary-rehydrate') { hitCheckpoint = true; break }
        const at = Number(event?.time)
        if (!Number.isFinite(at) || at < cutoff) break
      }
      timeFloor = hitCheckpoint ? index - 1 : index
    }
    if (timeFloor <= firstIdx) {
      continue
    }

    // 工具配对：按宿主的规矩——只有「这一刻没有悬着的调用」（计数回到 0）才是安全切点。
    // 在安全点里挑最靠后的那个，优先不超过「该收多少」，超了才取最近的一个。
    let candidate = -1
    let fallbackIdx = -1
    let running = 0
    for (let index = firstIdx; index <= timeFloor && index < nodes.length - 1; index += 1) {
      running += Number(nodes[index].tokens ?? nodes[index].heuristicTokens ?? 0)
      // 2026-12-08：安全切点从“必须等于 0”放宽到“≤ 0”。
      // 多出来的结果（负数）不危险；真正要挡的是“还有调用没回”（正数）。
      // 今天表层里结果比调用多两条，计数一路是 -1/-2，等于一个切点都找不到。
      if (Number(balance.after[index] ?? 1) > 0) continue
      if (running <= cutBudget) candidate = index
      else {
        if (fallbackIdx < 0) fallbackIdx = index
        break
      }
    }
    if (candidate < firstIdx && fallbackIdx >= firstIdx) candidate = fallbackIdx
    if (candidate < firstIdx) continue
    while (candidate + 1 <= timeFloor && candidate + 1 < surface.length - 1 && isToolResultEvent(session, surface[candidate + 1])) candidate += 1
    if (candidate <= firstIdx) continue
    endIdx = candidate
    usedHours = hours
    break
  }
  if (endIdx < 0) {
    // 2026-12-08：以前这里静默返回，外面只看到“挑不出”。把现场打出来，省得瞎猜。
    try {
      const 前二十 = []
      for (let i = firstIdx; i < Math.min(nodes.length, firstIdx + 20); i += 1) 前二十.push(String(balance.after[i] ?? '?'))
      console.log('[挑段诊断] firstIdx=' + firstIdx + ' 节点=' + nodes.length + ' baseHours=' + baseHours + ' minHours=' + minHours + ' cutBudget=' + cutBudget + ' maxCut=' + maxCut + ' 配对前20=' + 前二十.join(','))
    } catch (e) { 静默(e, '挑段') }
    return null
  }
  if (usedHours < baseHours) logOnce(`时间闸退让：本来要保住最近 ${baseHours} 小时，装不下，实际只保住 ${usedHours} 小时`, options)

  const balancedTokens = tokensOf(firstIdx, endIdx)
  if (balancedTokens < Math.max(1, cutBudget * 0.5)) {
    const heavy = nodes
      .map((node, index) => ({ index, tokens: Number(node.tokens ?? node.heuristicTokens ?? 0), seq: surface[index] }))
      .sort((left, right) => right.tokens - left.tokens)
      .slice(0, 3)
      .map((item) => `#${item.index}(${session.eventAt(item.seq)?.type ?? '?'} ${item.tokens})`)
      .join(' ')
    logOnce(`切点偏低（拿到 ${balancedTokens} tokens，理想 ${Math.round(idealCut)}；最重的三个节点：${heavy}）`, options)
  }
  if (endIdx <= firstIdx) return null

  const startIdx = firstIdx
  const tokens = tokensOf(startIdx, endIdx)
  if (tokens < 1) return null
  return { start: surface[startIdx], end: surface[endIdx], startIdx, endIdx, tokens }
}

/**
 * 手动收上锁（2026-11-21）：手动收也得跟自动压一个规矩，别让「我自己挑段」变成绕保护的后门。
 * 1. 时间闸：keepRecentHours 内的原文先不动（从尾部往前挡）。
 * 2. 单次上限：一次最多 maxSingleCutTokens（从起点往后截）。
 * 3. 保底：压完对话不能低于 minKeepTokens。
 * 返回可压区间（可能被截短）或 null（拒绝）。
 */
function applyManualLock(session, startIdx, endIdx, measurement, options, log) {
  const surface = session.surface?.nodes ?? []
  if (!Array.isArray(surface)) return null
  const tokenOf = (seq) => {
    const node = (measurement?.nodes ?? []).find((item) => item.seq === seq)
    return Number(node?.tokens ?? node?.heuristicTokens ?? 0)
  }

  // 1. 时间闸：从尾部往前挡掉最近的
  const hours = Math.max(0, Number(options?.keepRecentHours ?? 24))
  if (hours > 0) {
    const cutoff = Date.now() - hours * 3600000
    while (endIdx >= startIdx) {
      const event = session.eventAt(surface[endIdx])
      const at = Number(event?.time)
      if (Number.isFinite(at) && at >= cutoff) endIdx -= 1
      else break
    }
    if (endIdx < startIdx) {
      log('warn', '手动收被拒：区间里全是时间闸内的原文（近的先不动）')
      return null
    }
  }

  // 2. 单次上限：从起点往后截
  const maxCut = Number(options?.maxSingleCutTokens ?? 120000)
  let tokens = 0
  let cutEnd = startIdx - 1
  for (let index = startIdx; index <= endIdx; index += 1) {
    const t = tokenOf(surface[index])
    if (maxCut > 0 && tokens + t > maxCut && cutEnd >= startIdx) break
    tokens += t
    cutEnd = index
  }
  if (cutEnd < startIdx) {
    log('warn', '手动收被拒：单次上限太小，一个节点都收不下')
    return null
  }
  endIdx = cutEnd

  // 2.5 单次下限（2026-12-06 改自适应）：以前写死 8 万，跟保底 8 万一叠加，
  // 水位不到 16 万就永远压不动——两个 8 万互相卡死。改成「水位减保底」夹在 2~8 万之间。
  const minKeep0 = Math.max(0, Number(options?.minKeepTokens ?? 80000))
  let 水位 = 0
  for (const seq of surface) 水位 += tokenOf(seq)
  const 可切 = Math.max(0, 水位 - minKeep0)
  // 单次下限（2026-12-08 用户定）：一次最少八万，上限由上一步的 maxCut（12 万）管。
  // 注意：下限不能再“向上取到可切”，否则会跟上限撞死（下限=上限=12 万，永远切不满，判定永远失败）。
  const minCut = Math.min(80000, maxCut)
  if (tokens < minCut) {
    log('warn', `手动收被拒：这段只有 ${tokens} tokens，少于下限 ${minCut}（水位 ${水位}，保底 ${minKeep0}）`)
    return null
  }

  // 3. 保底：压完对话不能低于 minKeepTokens
  const minKeep = Math.max(0, Number(options?.minKeepTokens ?? 80000))
  let surfaceTokens = 0
  for (const seq of surface) surfaceTokens += tokenOf(seq)
  if (surfaceTokens - tokens < minKeep) {
    log('warn', `手动收被拒：压完对话只剩 ${surfaceTokens - tokens}，低于保底 ${minKeep}`)
    return null
  }

  return { startIdx, endIdx, tokens }
}

export { buildSample, summarizeWithModel, resolveWindow, logOnce, pickRange, applyManualLock, splitLines, splitWords, matchBlock }





