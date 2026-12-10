// 表层小工具（2026-11-29 从 engine.js 拆出来）
// 三件事：这个 seq 是不是工具结果、表层里工具调用和结果配不配平、尾巴配不配平。

function isToolResultEvent(session, seq) {
  if (seq === undefined) return false
  return session.eventAt(seq)?.type === 'tool/result'
}

/** 每个表层节点「之前」和「之后」的未闭合工具调用数。 */
function surfaceBalance(session) {
  const nodes = session.surface.nodes
  const before = []
  const after = []
  let count = 0
  for (const seq of nodes) {
    before.push(count)
    const event = session.eventAt(seq)
    if (event?.type === 'assistant/message') {
      // 两种形状都认：DSH 原生把调用放在 content 里（tool-call 块），
      // 小宿主用 OpenAI 那套放在 tool_calls 字段（2026-12-01 修）。
      const blocks = event.data?.message?.content
      if (Array.isArray(blocks)) count += blocks.filter((block) => block?.type === 'tool-call').length
      const 调用们 = event.data?.message?.tool_calls
      if (Array.isArray(调用们)) count += 调用们.length
    } else if (event?.type === 'tool/result') {
      count -= 1
    }
    after.push(count)
  }
  return { before, after }
}

/**
 * 表层末尾是不是「全部闭合」：没有发出去还没回的工具调用。
 *
 * 压缩要把新消息 append 到会话尾部，末尾正悬着一条调用时写，就会把调用和
 * 结果拆开。只有末端闭合，写入才是安全的。
 */
function tailBalanced(session) {
  const surface = session.surface?.nodes
  if (!Array.isArray(surface) || surface.length === 0) return true
  // 2026-12-03 修：以前用「累加余额」判，历史里只要有重复结果就把余额拖成负数，
  // 永远不为零，压缩一直被挡在门外。改成按 id 对账：每个调用在表层里都能找到结果就算平。
  const 调用 = new Set()
  const 结果 = new Set()
  for (const seq of surface) {
    const e = session.eventAt(seq)
    if (!e) continue
    if (e.type === 'assistant/message' && Array.isArray(e?.data?.message?.tool_calls)) {
      for (const c of e.data.message.tool_calls) 调用.add(String(c?.id ?? ''))
    }
    if (e.type === 'tool/result') 结果.add(String(e?.data?.callId ?? ''))
  }
  for (const id of 调用) if (id !== '' && !结果.has(id)) return false
  return true
}

export { isToolResultEvent, surfaceBalance, tailBalanced }