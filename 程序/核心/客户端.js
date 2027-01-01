// 程序 · 核心 · 客户端（2027-01-01）
//
// 长命的「SDK」：外面程序怎么调长命，一个文件说清楚。
//
// 为什么要有：命令行入口（跑一轮 / 排队 / 一条龙）是给人和脚本用的；
// 外面项目想把它当库用，就该有一份稳定的调用契约——不然只能去读源码。
// 这个模块把那套契约收在一处：
//   · 接一轮()：发一句话，收一整轮的答复与事件流（SSE）
//   · 批准() / 回答() / 叫停()：审批卡自己答、提问自己答、叫停那一轮
//   · 运行记录那三个：成没成、为什么、留下什么
//   · 会话那几个：列会话、开会话、切会话
//
// 三条规矩：
//   1. 零依赖：只用 Node 内置的 fetch（Node 24 起自带）。
//   2. 不认识就说认识：宿主没起、门禁挡了、忙、超预算——都原样带回，不装作成功。
//   3. 出口跟 程序\核心\输出.js 那份固定结构对齐：同一个形状，别处再写一遍必然漂。
//
// 边界：宿主只听本机，门禁只认本机 Host / Origin（见 小宿主\宿主\门禁.js），
// 所以这个客户端只在本机用。要跨机，自己架隧道——别把端口开到外头。

const 默认基址 = 'http://127.0.0.1:8123'

/** 基址洗一下：去掉末尾的斜杠，空的用默认。 */
export function 认基址(基址 = 默认基址) {
  const 字 = String(基址 ?? '').trim()
  if (字 === '') return 默认基址
  return 字.replace(/\/+$/, '')
}

/** 读一份 JSON；读不出来给 null（不装作有）。 */
async function 读json(答) {
  try {
    const 文 = await 答.text()
    try { return JSON.parse(文) } catch { return { 原文: 文 } }
  } catch { return null }
}

/** 发一个请求。POST 默认带 JSON 体。 */
async function 发(基址, 路径, 体 = null, 方法 = 'POST') {
  const 选项 = { method: 方法, headers: { 'content-type': 'application/json; charset=utf-8' } }
  if (体 !== null) 选项.body = JSON.stringify(体)
  const 答 = await fetch(认基址(基址) + 路径, 选项)
  const 体2 = await 读json(答)
  return { 状态: 答.status, 体: 体2, 原文: String(体2?.原文 ?? '') }
}

/** 宿主活着吗。返回 {活, 状态, 体, 原文}。 */
export async function 健康(基址 = 默认基址) {
  try {
    const r = await 发(基址, '/health', null, 'GET')
    return { 活: r.状态 === 200, 状态: r.状态, 体: r.体, 原文: r.原文 }
  } catch (e) {
    return { 活: false, 状态: 0, 体: null, 原文: String(e?.message ?? e) }
  }
}

/**
 * 接一轮：发一句话，收一整轮。
 *
 * 审批卡与提问自己答：默认一律拒（没人点头 = 拒，fail-closed），
 * 加 允许=true 才放行；提问一律回空串。答法可以自己换（答审批 / 答提问）。
 *
 * @param {object} 选
 * @param {string} [选.基址] 默认 http://127.0.0.1:8123
 * @param {string} 选.任务 要说什么
 * @param {string} [选.档] 对话 / 干活 / 目标
 * @param {boolean} [选.允许] 审批默认放行
 * @param {number} [选.超时毫秒] 到点叫停
 * @param {function} [选.逐事件] 每收到一个 SSE 事件调一次（流式用）
 * @param {function} [选.答审批] (卡) => void；不给就用默认（默认拒）
 * @param {function} [选.答提问] (卡) => void；不给就用默认（回空串）
 * @returns {Promise<object>} {忙, 超预算, 状态, 答复, 事件[], 超时, 错, 花费}
 */
export async function 接一轮({
  基址 = 默认基址, 任务 = '', 档 = '对话', 允许 = false, 超时毫秒 = 900000,
  逐事件 = null, 答审批 = null, 答提问 = null,
} = {}) {
  const 基 = 认基址(基址)
  const 体 = { messages: [{ role: 'user', content: String(任务 ?? '') }] }
  if (档 === '干活') 体.mode = 'work'
  if (档 === '目标') 体.目标 = true

  let 答 = null
  try {
    答 = await fetch(基 + '/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(体),
    })
  } catch (e) {
    return {
      忙: false, 超预算: false, 状态: 0, 答复: '', 事件: [], 超时: false,
      错: '宿主连不上（' + 基 + '）：' + String(e?.message ?? e),
    }
  }

  if (答.status === 409) {
    const 体2 = await 读json(答)
    return {
      忙: true, 超预算: false, 状态: 409, 答复: '', 事件: [], 超时: false,
      错: String(体2?.错误 ?? 体2?.原文 ?? '上一轮还在跑'),
      退出码: Number(体2?.退出码 ?? 7),
    }
  }
  if (答.status === 429) {
    const 体2 = await 读json(答)
    return {
      忙: false, 超预算: true, 状态: 429, 答复: '', 事件: [], 超时: false,
      退出码: Number(体2?.退出码 ?? 3),
      花费: 体2?.花费 ?? null,
      错: String(体2?.错误 ?? '今天花超了'),
    }
  }
  if (!答.ok) {
    const 文 = await 答.text()
    return {
      忙: false, 超预算: false, 状态: 答.status, 答复: '', 事件: [], 超时: false,
      错: '宿主回了个 ' + 答.status + '：' + String(文 ?? '').slice(0, 300),
    }
  }

  const 读 = 答.body.getReader()
  const 解 = new TextDecoder()
  let 缓 = ''
  let 正文 = ''
  const 事件 = []
  const 死线 = Date.now() + Math.max(1000, Number(超时毫秒 ?? 900000))
  let 自然结束 = false
  let 超时 = false

  while (Date.now() < 死线) {
    let 块一
    let 钟 = null
    let 到点 = false
    try {
      块一 = await Promise.race([
        读.read(),
        // 死线到了就说「到点」——别把到点当成流自然结束（2027-01-01：这两件事得分开）。
        new Promise((决) => { 钟 = setTimeout(() => { 到点 = true; 决({ done: true, value: undefined }) }, Math.max(200, 死线 - Date.now())) }),
      ])
    } catch (e) {
      break // 连接断了（宿主挂了/被叫停）：当作这一轮到此为止
    } finally {
      // 钟要销掉：留着它，这个进程会一直吊到死线才肯退（900 秒默认，谁等得起）。
      if (钟 !== null) { clearTimeout(钟); 钟 = null }
    }
    const { done, value } = 块一
    if (done) {
      if (到点) 超时 = true
      else 自然结束 = true
      break
    }
    缓 += 解.decode(value, { stream: true })
    let 切 = 缓.indexOf('\n\n')
    while (切 >= 0) {
      const 段 = 缓.slice(0, 切)
      缓 = 缓.slice(切 + 2)
      for (const 件 of 解帧(段)) {
        事件.push(件)
        if (typeof 逐事件 === 'function') { try { 逐事件(件) } catch (e) { /* 回调炸了不许影响这一轮 */ } }
        if (件.kind === 'text') 正文 += String(件.delta ?? '')
        if (件.kind === 'approval') {
          try {
            if (typeof 答审批 === 'function') await 答审批(件)
            else await 发(基, '/approve', { id: 件.id, 允许: 允许 === true })
          } catch (e) { /* 答不上就当拒 */ }
        }
        if (件.kind === 'ask') {
          try {
            if (typeof 答提问 === 'function') await 答提问(件)
            else await 发(基, '/answer', { id: 件.id, 答案: '' })
          } catch (e) { /* 答不上就当没答 */ }
        }
      }
      切 = 缓.indexOf('\n\n')
    }
  }

  if (自然结束 !== true) 超时 = true
  if (超时) {
    try { await 发(基, '/stop', {}) } catch (e) { /* 停了就行 */ }
  }
  return {
    忙: false, 超预算: false, 状态: 200, 答复: 正文, 事件, 超时,
    错: '', // 超时不是「错」：由调用方按 超时 自己判（退出码 2）
  }
}

/** 解一段 SSE（跳过 [DONE] 与非 JSON 的帧）。 */
export function 解帧(段) {
  const 出 = []
  for (const 块 of String(段 ?? '').split('\n\n')) {
    const 净 = 块.trim()
    if (!净.startsWith('data: ')) continue
    const 原 = 净.slice(6).trim()
    if (原 === '' || 原 === '[DONE]') continue
    try { 出.push(JSON.parse(原)) } catch { /* 不是 JSON 的帧不算 */ }
  }
  return 出
}

/** 答一张审批卡。允许=false 是拒。 */
export async function 批准(基址 = 默认基址, id, 允许 = false) {
  return await 发(基址, '/approve', { id: String(id ?? ''), 允许: 允许 === true })
}

/** 回一张提问卡。 */
export async function 回答(基址 = 默认基址, id, 答案 = '') {
  return await 发(基址, '/answer', { id: String(id ?? ''), 答案: String(答案 ?? '') })
}

/** 叫停当前那一轮。强制=true 会把卡死的轮子连锁一起拿回来。 */
export async function 叫停(基址 = 默认基址, { 强制 = false } = {}) {
  return await 发(基址, 强制 === true ? '/stop?强制=1' : '/stop', {})
}

/** 最近一次运行（成没成、为什么、留下什么）。 */
export async function 最近运行(基址 = 默认基址) {
  const r = await 发(基址, '/run/latest', null, 'GET')
  return r.体?.运行 ?? null
}

/** 运行列表。 */
export async function 运行列表(基址 = 默认基址) {
  const r = await 发(基址, '/run/list', null, 'GET')
  return r.体?.运行们 ?? []
}

/** 按运行号取一份运行记录。 */
export async function 取运行(基址 = 默认基址, 运行号 = '') {
  const r = await 发(基址, '/run/get', { 运行号: String(运行号 ?? '') })
  return r.体?.运行 ?? null
}

/** 会话列表。 */
export async function 会话们(基址 = 默认基址) {
  const r = await 发(基址, '/sessions', null, 'GET')
  return r.体?.会话们 ?? []
}

/** 换一个会话（接着那本账往下说）。 */
export async function 切会话(基址 = 默认基址, 号 = '') {
  return await 发(基址, '/switch', { 号: String(号 ?? '') })
}

/** 新开一个会话。 */
export async function 开会话(基址 = 默认基址) {
  return await 发(基址, '/new', {})
}
