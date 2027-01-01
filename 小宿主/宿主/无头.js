// 宿主 · 无头（2027-01-01）
//
// 不监听端口，在进程内跑一轮，跑完就退。
//
// 为什么要有：常驻形态是为「人在旁边」设计的——监听端口、等人点头、把事件推给界面。
// 无头要的是另一头：一条命令进去，一次任务出来，答案和退出码带走。
// 两者不是两套逻辑，是同一套逻辑的两种跑法。
//
// 怎么做到不复制一遍记账逻辑：不复制，直接调 /chat 那条路由。
// 造一个假的 req/res 喂给它：
//   · req 是可读流，里面装着 {"messages":[...]}；
//   · res 是个收集器——writeHead 记状态码，write 收 SSE 帧，end 收尾；
//   · 收到审批卡当场答（默认拒）：没人点头 = 拒，守门那套规矩原样。
// 记账、判决、运行记录、预算闸全走原路——不复制，就不会漂。

import { Readable } from 'node:stream'
import { 答审批, 答问题 } from './推送.js'

/** 读一帧 SSE（跳过 [DONE] 和非 JSON 的帧）。 */
export function 读帧(串) {
  const 出 = []
  for (const 段 of String(串 ?? '').split('\n\n')) {
    const 净 = 段.trim()
    if (!净.startsWith('data: ')) continue
    const 原 = 净.slice(6).trim()
    if (原 === '' || 原 === '[DONE]') continue
    try { 出.push(JSON.parse(原)) } catch { /* 不是 JSON 的帧不算 */ }
  }
  return 出
}

/** 假的 /chat 请求。 */
function 假请求(体) {
  const r = new Readable({ read() { this.push(JSON.stringify(体)); this.push(null) } })
  r.method = 'POST'
  r.url = '/chat'
  r.headers = { 'content-type': 'application/json' }
  return r
}

/** 假的 res：收状态码、收 SSE 帧；碰到审批卡当场答。 */
function 假响应(允许 = false, 流式 = null) {
  const 收集 = { 状态码: 200, 帧: [], 结束: false, 审批: 0, 提问: 0 }
  const res = {
    headersSent: false,
    statusCode: 200,
    writeHead(码, 头 = {}) {
      收集.状态码 = Number(码)
      res.statusCode = Number(码)
      res.headersSent = true
      return res
    },
    write(串) {
      收集.帧.push(String(串))
      for (const 件 of 读帧(串)) {
        // 流式（2027-01-01）：收到一条就交出去（调用方当场打成 NDJSON 一行）。
        if (typeof 流式 === 'function') {
          try { 流式(件) } catch (e) { /* 推不出去就算了 */ }
        }
        if (件.kind === 'approval') {
          收集.审批 += 1
          // 没人点头 = 拒。允许要显式开（--允许），别默认放行。
          try { 答审批(件.id, 允许 === true) } catch (e) { /* 答不上就当拒 */ }
        } else if (件.kind === 'ask') {
          收集.提问 += 1
          try { 答问题(件.id, '') } catch (e) { /* 答不上就当没答 */ }
        }
      }
      return true
    },
    end() { 收集.结束 = true; return res },
    on() { return res },
    once() { return res },
    emit() { return false },
    setHeader() { return res },
    getHeader() { return undefined },
    removeHeader() { return res },
  }
  return { 收集, res }
}

/**
 * 跑一轮（无头）。
 * @param {function} 处理聊天 /chat 那条路由的处理函数
 * @param {object} 选项
 * @param {string} 选项.任务 要干什么
 * @param {string} [选项.档] 对话 / 干活 / 目标
 * @param {boolean} [选项.允许] 审批默认放行（默认一律拒）
 * @param {number} [选项.超时毫秒] 到点叫停
 * @param {function} [选项.叫停] 叫停当前那一轮
 * @param {function} [选项.取判决] 取最近这次运行的判决（{状态, 退出码}）
 * @param {function} [选项.流式] 每收到一个 SSE 事件就调一次（流式输出用）
 * @returns {Promise<object>} { 退出码, 状态, 答复, 事件, 收集 }
 */
export async function 跑一轮无头(处理聊天, 选项 = {}) {
  const 任务 = String(选项.任务 ?? '')
  const 档 = String(选项.档 ?? '对话')
  const 允许 = 选项.允许 === true
  const 超时毫秒 = Math.max(5, Number(选项.超时毫秒 ?? 900)) * 1000

  const 体 = { messages: [{ role: 'user', content: 任务 }] }
  if (档 === '干活') 体.mode = 'work'
  if (档 === '目标') 体.目标 = true

  const { 收集, res } = 假响应(允许, 选项.流式)
  const req = 假请求(体)

  // 超时：到点叫停这一轮（进程内叫，不用 HTTP 的 /stop）。
  let 钟 = null
  const 超了 = { 是: false }
  if (typeof 选项.叫停 === 'function') {
    钟 = setTimeout(() => {
      超了.是 = true
      try { 选项.叫停() } catch (e) { /* 叫不动就算了 */ }
    }, 超时毫秒)
  }

  try {
    await 处理聊天(req, res)
  } finally {
    if (钟 !== null) clearTimeout(钟)
  }

  const 事件 = 收集.帧.flatMap((串) => 读帧(串))
  const 答复 = 事件.filter((e) => e.kind === 'text').map((e) => String(e.delta ?? '')).join('')

  // 判决：先看 HTTP 那层的状态码（忙 / 超预算 / 内部错），再看运行记录。
  let 状态 = '完成'
  let 退出码 = 0
  if (收集.状态码 === 429) {
    状态 = '超预算'
    退出码 = 3
  } else if (收集.状态码 === 409) {
    状态 = '忙'
    退出码 = 7
  } else if (收集.状态码 >= 500) {
    状态 = '内部错'
    退出码 = 6
  } else {
    const 判 = typeof 选项.取判决 === 'function' ? 选项.取判决() : null
    if (判 !== null && 判 !== undefined) {
      状态 = String(判.状态 ?? 状态)
      退出码 = Number(判.退出码 ?? 退出码)
    } else if (超了.是) {
      状态 = '中断'
      退出码 = 2
    }
  }
  return { 退出码, 状态, 答复, 事件, 收集 }
}
