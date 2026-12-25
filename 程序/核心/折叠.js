// 折叠（2026-11-29 新版）
// 总量满十二万才动；按层配额，超的那层从最老的批次往下降一级；降级调模型批量写。
// 跟旧版的差别：不看天数、不用代码拼、批量一次调用、失败不静默。

import { readFileSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { estimateTokens } from '../dsh-metabolism/摘要块.js'
import { 日志目录 } from './路径.js'
import { 静默 } from './日志.js'

/** 四层的份额：原摘要 50%、归纳 25%、极简 15%、指针 10%。 */
const 份额 = { 1: 0.5, 2: 0.25, 3: 0.15, 4: 0.1 }
/** 一批几块。 */
const 批大小 = 5
/** 七天内的块不参与折叠。 */
const 保护毫秒 = 7 * 24 * 3600 * 1000
/** 摘要正文长度要求（按目标层），打回三次就收下。 */
const 目标长度 = { 2: [400, 500], 3: [150, 250] }

function 读登记册(文件) {
  try {
    const j = JSON.parse(readFileSync(文件, 'utf8'))
    return Array.isArray(j) ? j : []
  } catch {
    return []
  }
}

function 写登记册(文件, rows) {
  try {
    writeFileSync(文件, JSON.stringify(rows, null, 2) + '\n', 'utf8')
  } catch (e) { 静默(e, '折叠') }
}

/** 扫表层，把还在表层里的摘要块找出来，带上层和 token。 */
function 扫表层摘要块(session, 登记册) {
  const 名表 = new Map()
  for (const r of 登记册) 名表.set(r.compactionId, r)
  const 块 = []
  const nodes = session.surface.nodes
  for (let i = 0; i < nodes.length; i += 1) {
    const e = session.eventAt(nodes[i])
    const src = e?.source ?? e?.data?.source
    const cid = String(src?.compactionId ?? '')
    if (src?.kind !== 'compact-checkpoint' && src?.kind !== 'summary-fold') continue
    const row = 名表.get(cid)
    if (row === undefined) continue
    块.push({
      index: i,
      seq: nodes[i],
      cid,
      layer: Number(row.layer) || 1,
      tokens: Number(row.tokens) || estimateTokens(String(row.body ?? '')),
      body: String(row.body ?? ''),
      seqFrom: row.seqFrom,
      seqTo: row.seqTo,
      dateFrom: row.dateFrom,
      dateTo: row.dateTo,
      at: Number(row.at) || 0,
      foldedAt: Number(row.foldedAt) || 0,
    })
  }
  return 块
}

/** 让模型把一批块合成一段；不符合字数打回三次，第三次按实际收下。 */
async function 合成(批, 目标层, callModel, log) {
  const [低, 高] = 目标长度[目标层] ?? [150, 250]
  const 素材 = 批
    .map((b, i) => `【第 ${i + 1} 段】${b.dateFrom ?? '?'} ~ ${b.dateTo ?? '?'}（seq ${b.seqFrom}–${b.seqTo}）\n${b.body}`)
    .join('\n\n')
  const 要求 = 目标层 === 2
    ? '把下面几段合成一段。保住来龙去脉：谁做了什么、为什么、决定了什么。叙述式，不要列条目。'
    : '把下面几段压成很短的一段。只留结果：做了什么、定了什么、留一句原话。过程一律砍掉。叙述式。'

  let 上次 = ''
  for (let 次 = 0; 次 < 3; 次 += 1) {
    const 系统 = `${要求}\n\n目标长度 ${低}–${高} 字，超出或不足都不收。这是第 ${次 + 1} 次。`
    let 文 = ''
    try {
      // 2026-12-25 实盘：deepseek-flash 开思考时，1200 额度会被思考吃光，正文回空，
      // 三次都走兜底拼字。跟天摘要一样给 6000，让思考完还有正文的余量。
      const 回 = await callModel(系统, 素材, 6000)
      文 = String(typeof 回 === 'string' ? 回 : (回?.content ?? '')).trim()
    } catch (e) {
      log?.('warn', `折叠合成模型挂了：${e?.message ?? e}`)
    }
    if (文 === '') continue
    上次 = 文
    if (文.length >= 低 && 文.length <= 高) return { 正文: 文, 次数: 次 + 1, 兜底: false }
    log?.('info', `折叠合成第 ${次 + 1} 次字数不合（${文.length} 字，要 ${低}–${高}）`)
  }
  if (上次 !== '') {
    log?.('warn', `折叠合成三次都没合字数，按实际收下（${上次.length} 字）`)
    return { 正文: 上次, 次数: 3, 兜底: true }
  }
  // 模型完全没写出来：代码拼一个顶上，不然总量降不下来
  const 拼 = 批.map((b, i) => `· ${String(b.body).split(/[。！？\n]/)[0] ?? ''}〔${b.cid}〕`).join('\n')
  log?.('warn', '折叠合成彻底失败，用代码拼兜底')
  return { 正文: `〔兜底拼的〕\n${拼}`, 次数: 3, 兜底: true }
}

/**
 * 折一轮。
 * @returns {object|null} 折了什么；没到线返回 null
 */
export async function 折叠一轮(session, options, log = () => {}, callModel = null) {
  const 预算 = Number(options.summaryBudgetTokens) || 120000
  let 登记册文件 = ''
  try { 登记册文件 = String(options.summaryRegistryFile ?? (日志目录(options.archiveRoot) + '\\摘要块注册.json')) } catch { return null }
  const 登记册 = 读登记册(登记册文件)
  if (登记册.length === 0) return null

  const 块们 = 扫表层摘要块(session, 登记册)
  if (块们.length === 0) return null
  const 总量 = 块们.reduce((s, b) => s + b.tokens, 0)
  if (总量 < 预算) return { 折了: false, 总量, 预算, 层: {} }

  const 现在 = Date.now()
  const 层统计 = {}
  for (const b of 块们) 层统计[b.layer] = (层统计[b.layer] || 0) + b.tokens

  // 从最底层往上查配额
  for (const 层 of [1, 2, 3]) {
    const 配额 = 预算 * 份额[层]
    const 该层 = 块们.filter((b) => b.layer === 层)
    const 该层总 = 该层.reduce((s, b) => s + b.tokens, 0)
    if (该层总 <= 配额) continue

    // 取最老的一批（七天内不碰；二十四小时内折过的不碰）
    const 可选 = 该层
      .filter((b) => 现在 - (b.at || 0) >= 保护毫秒)
      .filter((b) => 现在 - (b.foldedAt || 0) > 24 * 3600 * 1000)
      .sort((a, b) => (a.at || 0) - (b.at || 0) || a.index - b.index)
    if (可选.length < 2) continue
    const 批 = 可选.slice(0, Math.min(批大小, 可选.length))

    const 合成结果 = await 合成(批, 层 + 1, callModel, log)
    const 新层 = 层 + 1
    const 起 = 批[0].index
    const 止 = 批[批.length - 1].index
    const fromSeq = 批[0].seq
    const toSeq = 批[批.length - 1].seq
    const 新id = `idx-${现在.toString(36)}-${randomUUID().slice(0, 4)}`
    const 日们 = 批.map((b) => String(b.dateFrom ?? '')).filter(Boolean).sort()
    const 日们2 = 批.map((b) => String(b.dateTo ?? '')).filter(Boolean).sort()
    const 起日 = 日们.length ? 日们[0] : '?'
    const 止日 = 日们2.length ? 日们2[日们2.length - 1] : '?'
    // 块头带真实日期区间：几号到几号，一眼看得见
    const 头 = `<summary-block seq="${fromSeq}–${toSeq}" id="${新id}" date="${起日}~${止日}">`
    const 尾 = `归档：${批.map((b) => b.cid).join('、')}（seq ${fromSeq}–${toSeq}，${起日}~${止日}）`
    const 正文块 = [头, 合成结果.正文, 尾, '</summary-block>'].join('\n')

    session.append('user/message', {
      id: randomUUID(),
      role: 'user',
      content: [{ type: 'text', text: 正文块 }],
      source: { kind: 'summary-fold', compactionId: 新id, folded: 批.map((b) => b.cid) },
    }, {
      surfaceOp: { op: 'replace', startSeq: fromSeq, endSeq: toSeq },
      sourceEventSeqs: session.surface.nodes.slice(起, 止 + 1),
    })

    const 留下的 = 登记册.filter((r) => !批.some((b) => b.cid === r.compactionId))
    const 新行 = {
      compactionId: 新id,
      seqFrom: fromSeq,
      seqTo: toSeq,
      at: 现在,
      foldedAt: 现在,
      dateFrom: 起日 === '?' ? null : 起日,
      dateTo: 止日 === '?' ? null : 止日,
      tokens: estimateTokens(合成结果.正文),
      layer: 新层,
      body: 合成结果.正文,
      mode: 合成结果.兜底 ? 'fallback' : 'passive',
    }
    留下的.push(新行)
    写登记册(登记册文件, 留下的)

    log('info', `折叠 L${层}→L${新层}：并 ${批.length} 块（seq ${fromSeq}–${toSeq}），${合成结果.正文.length} 字，第 ${合成结果.次数} 次成型`)
    return { 折了: true, 从层: 层, 到层: 新层, 并了: 批.length, 字数: 合成结果.正文.length, 兜底: 合成结果.兜底, 总量, 预算 }
  }

  return { 折了: false, 总量, 预算, 层: 层统计, 说明: '各层都在配额内' }
}
