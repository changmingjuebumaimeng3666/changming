import { 静默 } from '../../程序/核心/日志.js'
// 宿主 · 历史投影（2026-12-04 从 server.js 抽出来）
//
// 纯函数：吃一个会话，吐页面要的消息列表。不写文件、不改状态，
// 同样的账本进来，永远得同样的结果（会话说刷新能还原，靠的就是这个）。
export function 投影历史(会话, dayStr) {
  const 文本 = (e) => (e.data?.content ?? e.data?.message?.content ?? []).map((b) => b?.text ?? '').join('')
  const messages = []
  let 待注入 = []
  // 目标卡（2026-12-24）：目标模式把计划落进账本（目标/开|步|验|收），
  // 这里攒成一张卡，挂在它后面第一条助手消息的最前面。
  // 为什么落账本而不是只发事件：只发事件的话刷新页面就没了；落账本能靠投影还原。
  // 当前目标：整轮只有一张，开过之后后面来的步/验/收都往它身上攒——
  // 验和收常常落在第一条回复之后，不能因为「没有开」就另起一张空卡。
  let 当前目标 = null
  let 目标没挂 = false
  let 目标seq = 0
  for (const e of 会话.surfaceEvents()) {
    // 压缩记录（2026-12-06）：让「收了一段」这张卡留在历史里，刷新也不丢
    if (e.type === 'compact/记录') {
      const 条 = Number(e.data?.条) || 0
      const 归档 = String(e.data?.归档 ?? '')
      messages.push({
        role: 'system',
        parts: [{ type: 'note', 级: 'cut', text: `（压缩了一段：${条} 条 → 归档 ${归档}）` }],
        seq: e.seq,
        seqs: [e.seq],
      })
      continue
    }
    if (e.type === 'summary/块') {
      messages.push({ role: 'summary', parts: [{ type: 'summary', 日期: String(e.data?.日期 ?? ''), text: String(e.data?.正文 ?? '') }], seq: e.seq, seqs: [e.seq] })
      continue
    }
    if (e.type === '注入/记录') {
      const 这条 = { 名: String(e.data?.名 ?? '注入'), 字: String(e.data?.文本 ?? '').length, 文本: String(e.data?.文本 ?? '').slice(0, 1200) }
      const 回合 = Number(e.data?.回合 ?? 0) || 0
      let 目标 = null
      if (回合 > 0) {
        // 挂到这一轮的回复上（2026-12-06）：以前从后往前找第一条 seq 更大的，
        // 找到的往往是后面几轮的话，注入就顶在用户的消息前头了。
        // 现在从回合起点往后找第一条助手消息，那才是这轮我说的话。
        for (let i = 0; i < messages.length; i += 1) {
          const m = messages[i]
          if (m.role === 'assistant' && Number(m.seq ?? 0) > 回合) { 目标 = m; break }
        }
      }
      // 老记录没有回合号（2026-12-05）：按 seq 就近挂到它前面最近的一条消息上，
      // 别一律挂到最后一条——那会让「上面几轮的注入」看起来消失了。
      if (目标 === null) {
        let 最近 = null
        for (let i = messages.length - 1; i >= 0; i -= 1) {
          const m = messages[i]
          if (Number(m.seq ?? 0) > 0 && Number(m.seq) < Number(e.seq ?? 0)) { 最近 = m; break }
        }
        目标 = 最近 ?? (messages.length > 0 ? messages[messages.length - 1] : null)
      }
      if (目标) 目标.注入 = Array.isArray(目标.注入) ? [...目标.注入, 这条] : [这条]
      else 待注入.push(这条)
      continue
    }
    if (e.type === '目标/开') {
      当前目标 = {
        type: 'goal',
        事件们: [{
          段: '开',
          目标: String(e.data?.目标 ?? ''),
          验收标准: String(e.data?.验收标准 ?? ''),
          步骤们: Array.isArray(e.data?.步骤们) ? e.data.步骤们.map(String) : [],
        }],
      }
      目标没挂 = true
      目标seq = Number(e.seq ?? 0)
      continue
    }
    if (e.type === '目标/步' || e.type === '目标/验' || e.type === '目标/收') {
      // 没有「开」就先到了步/验/收（账本被剪过一截）：照样起一张卡，别把这几步丢了
      if (当前目标 === null) { 当前目标 = { type: 'goal', 事件们: [] }; 目标没挂 = true; 目标seq = Number(e.seq ?? 0) }
      当前目标.事件们.push({ 段: e.type.slice(3), ...(e.data ?? {}) })
      continue
    }
    if (e.type === 'user/message') {
      // 2026-12-25：目标模式每一步的提示（【现在只干第 N 步…】）不是用户说的话——
      // 目标卡上打勾就够了，别在对话里画成一条消息。账本里还在，模型照常看得到。
      // 只有目标账本（主脑目标档）的步才带这个记号；子代理那条不动。
      if (e.data?.目标步 === true) continue
      const 块们 = e.data?.content ?? e.data?.message?.content ?? []
      const 图块们 = 块们.filter((b) => b?.type === 'image' && typeof b?.path === 'string')
      const 源类 = String(e.data?.source?.kind ?? '')
      if (源类 === 'compact-checkpoint' || 源类 === 'summary-fold' || 源类 === 'summary-rehydrate') {
        messages.push({
          role: 'summary',
          parts: [{ type: 'summary', 日期: String(e.data?.source?.日期 ?? e.data?.source?.compactionId ?? ''), text: 文本(e) }],
          seq: e.seq,
          seqs: [e.seq],
        })
        continue
      }
      const 部件 = [{ type: 'text', text: 文本(e) }]
      for (const 图 of 图块们) 部件.push({ type: 'image', path: 图.path })
      const 是系统 = typeof e.data?.来源 === 'string' && e.data.来源 !== ''
      // 注入只挂回复（2026-12-06）：以前待注入会挂到用户消息上，看起来就像顶在用户话前面。
      // 用户消息不吃，一直留着，等这一轮我的回复来。
      messages.push({ role: 是系统 ? 'system' : 'user', 来源: e.data?.来源 ?? '', parts: 部件, seq: e.seq, seqs: [e.seq], 改写: e.data?.改写 ?? null, 合得: false, 注入: 是系统 ? 待注入 : [] })
      if (是系统) 待注入 = []
    } else if (e.type === 'assistant/message') {
      const parts = []
      const 思考 = String(e.data?.reasoning ?? '')
      if (思考 !== '') parts.push({ type: 'think', text: 思考 })
      const 正文 = 文本(e)
      if (正文 !== '') parts.push({ type: 'text', text: 正文 })
      for (const c of (e.data?.message?.tool_calls ?? e.data?.tool_calls ?? [])) {
        parts.push({
          type: 'tool',
          名: String(c?.function?.name ?? ''),
          参: String(c?.function?.arguments ?? ''),
          出: '',
          态: '跑着',
          id: String(c?.id ?? ''),
        })
      }
      if (parts.length > 0) {
        if (待注入.length > 0) {
          const 尾 = messages[messages.length - 1]
          if (尾 !== undefined && 尾.role === 'assistant') 尾.注入 = Array.isArray(尾.注入) ? [...尾.注入, ...待注入] : [...待注入]
          待注入 = []
        }
        const 上一 = messages[messages.length - 1]
        if (上一 !== undefined && 上一.role === 'assistant' && 上一.合得 === true) {
          上一.parts.push(...parts)
          if (Array.isArray(上一.seqs)) 上一.seqs.push(e.seq)
        } else {
          // 目标卡挂在它后面第一条助手消息的最前面（2026-12-24）：
          // 目标卡是这一轮的头，过程和正文都排在它后面。
          if (目标没挂 && 当前目标 !== null) { parts.unshift(当前目标); 目标没挂 = false }
          messages.push({ role: 'assistant', parts, seq: e.seq, seqs: [e.seq], 改写: e.data?.改写 ?? null, 合得: true })
        }
      }
    } else if (e.type === 'prompt/记录') {
      for (let i = messages.length - 1; i >= 0; i -= 1) {
        if (messages[i].role === 'assistant') { messages[i].注入 = e.data?.清单 ?? []; break }
      }
    } else if (e.type === 'tool/result') {
      const id = String(e.data?.callId ?? '')
      const 结果 = 文本(e)
      const 块们 = e.data?.message?.content ?? e.data?.content ?? []
      const 图们 = 块们.filter((b) => b?.type === 'image' && typeof b?.path === 'string').map((b) => ({ path: b.path, mimeType: b.mimeType ?? '' }))
      for (let i = messages.length - 1; i >= 0; i -= 1) {
        const 命 = (messages[i].parts ?? []).find((p) => p.type === 'tool' && p.态 === '跑着' && (id === '' || p.id === id))
        if (命) {
          命.出 = 结果
          if (图们.length > 0) 命.图们 = 图们
          命.态 = '完了'
          命.失败 = /^(参数错了|被拦住了|执行出错|超时了|没有这个工具|找不到)/.test(结果)
          const 母 = messages[i]
          if (Array.isArray(母.seqs)) 母.seqs.push(e.seq)
          break
        }
      }
    }
  }

  // 目标卡还没挂上去（这一轮没出任何助手消息）：自己起一条，别让它凭空消失（2026-12-24）
  if (目标没挂 && 当前目标 !== null) {
    const 尾 = messages[messages.length - 1]
    if (尾 !== undefined && 尾.role === 'assistant') 尾.parts.unshift(当前目标)
    else messages.push({ role: 'assistant', parts: [当前目标], seq: 目标seq, seqs: [目标seq], 合得: false })
    目标没挂 = false
  }

  // 兜底：callId 对不上时，按先后顺序把结果配给还挂着的工具
  try {
    const 未用 = []
    for (const e of 会话.surfaceEvents()) {
      if (e.type !== 'tool/result') continue
      const t = 文本(e)
      if (t !== '') 未用.push(t)
    }
    for (const m of messages) {
      for (const p of m.parts ?? []) {
        if (p.type !== 'tool') continue
        const i = 未用.indexOf(String(p.出 ?? ''))
        if (i >= 0) 未用.splice(i, 1)
      }
    }
    for (const m of messages) {
      for (const p of m.parts ?? []) {
        if (p.type === 'tool' && p.态 === '跑着' && 未用.length > 0) {
          p.出 = 未用.shift()
          p.态 = '完了'
          p.失败 = /^(参数错了|被拦住了|执行出错|超时了|没有这个工具|找不到)/.test(p.出)
        }
      }
    }
  } catch (e) { 静默(e, '历史投影') }

  for (const m of messages) {
    for (const p of m.parts ?? []) if (p.type === 'tool' && p.态 === '跑着') { p.态 = '完了'; p.出 = '（这一轮没留下结果）' }
  }

  let 上一轮用量 = null
  for (const e of 会话.surfaceEvents()) {
    if (e.type === 'usage/记录') {
      上一轮用量 = {
        ...e.data,
        缓存命中率: e.data?.提示 > 0 ? Math.round(((e.data.命中 ?? 0) / e.data.提示) * 100) : 0,
        速度: e.data?.完成 > 0 && e.data?.毫秒 > 0 ? Math.round((e.data.完成 / e.data.毫秒) * 1000) : 0,
      }
    }
  }
  for (const m of messages) {
    try { m.时间 = 会话.eventAt(m.seq)?.time ?? 0 } catch { m.时间 = 0 }
  }
  // 这一轮跑了多久（2026-12-24）：从用户开口到长命答完，整轮多少秒。
  // 为什么不能拿 m.时间：那是这条消息「第一个事件」的时间，也就是模型第一声响应落地的时刻——
  // 拿它减用户开口的时间，算出来只有几秒（响应延迟），不是这一轮的时长。
  // 结束时间要取这条消息最后一个事件的时间（seqs 的最后一个，工具结果也算在内）。
  let 上一用户时间 = 0
  for (const m of messages) {
    try {
      const 末seq = Array.isArray(m.seqs) && m.seqs.length > 0 ? m.seqs[m.seqs.length - 1] : m.seq
      const 末 = Number(会话.eventAt(末seq)?.time ?? 0)
      if (m.role === 'user') {
        上一用户时间 = Number(m.时间 ?? 0)
        m.秒 = 0
        continue
      }
      m.秒 = 末 > 0 && 上一用户时间 > 0 && 末 > 上一用户时间
        ? Math.round((末 - 上一用户时间) / 1000)
        : 0
    } catch { m.秒 = 0 }
  }
  return { day: dayStr(), messages, 用量: 上一轮用量 }
}
