// 端到端公共夹具（2026-12-13）
//
// 三条硬规矩：
//   1. 只许在系统临时目录里起宿主——真家、真账本、真茅房一个字节都不碰；
//   2. 假模型只在 127.0.0.1 上，不联网、不花钱；
//   3. 测试失败时保留现场（临时目录 + 宿主输出），成功才清。
//
// 用法见同目录的 端到端-*.test.mjs。
import { mkdtempSync, mkdirSync, rmSync, readdirSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname, resolve } from 'node:path'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'

/** 仓库根（程序\测试 往上两级）。 */
export const 长命根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const 真家根 = join(长命根, '家')

/**
 * 安全闸：测试目录必须在系统临时区里，且不许落在真家里。
 * 任何一条不满足就直接抛——宁可测试起不来，也不许写进真账本。
 */
export function 断言在临时区(路径) {
  const 绝对 = resolve(String(路径))
  const 临时根 = resolve(tmpdir())
  if (!绝对.startsWith(临时根)) throw new Error('测试目录不在系统临时区：' + 绝对)
  if (绝对 === 真家根 || 绝对.startsWith(真家根 + '\\')) throw new Error('测试目录落在真家里：' + 绝对)
  return 绝对
}

/** 等一会儿（测试里唯一允许的等待方式，别用忙等）。 */
export function 等(毫秒) {
  return new Promise((做) => setTimeout(做, 毫秒))
}

/** 给一个 Promise 加死线，超时就报「超时：说明」。 */
export function 带超时(诺, 毫秒, 说明) {
  let 表 = null
  const 钟 = new Promise((_, 拒) => {
    表 = setTimeout(() => 拒(new Error('超时：' + 说明)), 毫秒)
  })
  return Promise.race([诺, 钟]).finally(() => clearTimeout(表))
}

/** 解析 SSE 正文里的 data 帧（跳过 [DONE] 与非 JSON 行）。 */
export function 读事件(文本) {
  const 出 = []
  for (const 行 of String(文本 ?? '').split('\n')) {
    const 净 = 行.trim()
    if (!净.startsWith('data: ')) continue
    const 原 = 净.slice(6).trim()
    if (原 === '' || 原 === '[DONE]') continue
    try {
      出.push(JSON.parse(原))
    } catch {
      // 非 JSON 的帧（心跳、注释）不算事件
    }
  }
  return 出
}

/** 递归找 *.jsonl（账本）。 */
export function 找账本(目录) {
  const 出 = []
  let 们 = []
  try {
    们 = readdirSync(目录, { withFileTypes: true })
  } catch {
    return 出
  }
  for (const 项 of 们) {
    const 全 = join(目录, 项.name)
    if (项.isDirectory()) 出.push(...找账本(全))
    else if (项.name.endsWith('.jsonl')) 出.push(全)
  }
  return 出
}

/** 读文本，读不出来给空串（断言里会报出来）。 */
export function 读文本(路径) {
  try {
    return readFileSync(路径, 'utf8')
  } catch {
    return ''
  }
}

/** 一帧 SSE。 */
function 帧(体) {
  return 'data: ' + JSON.stringify(体) + '\n\n'
}

/** 读请求体。 */
async function 读体(req) {
  let 全 = ''
  for await (const 块 of req) 全 += String(块)
  return 全
}

/**
 * 假模型：按剧本演，剧本可以是一个对象、一个数组（按第几次调用取），或一个函数。
 * 段的样子：
 *   { 正文: '……' }                       普通正文
 *   { 思考: '……', 正文: '……' }           先思考后正文
 *   { 工具: [{ 名, 参数 }] }              工具调用（第二轮才出正文的戏就靠它）
 *   { 状态: 500 }                         直接报错
 *   { 断流: true }                        吐一半就掐
 *   { 慢: { 正文, 每段, 段数 } }          慢慢吐，用来测叫停
 *   { 空: true }                          空回（会触发内核重试）
 */
export function 造假模型(剧本, 临时 = '') {
  const 请求们 = []
  const server = createServer(async (req, res) => {
    const 路径 = String(req.url ?? '')
    if (路径.includes('/models')) {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ data: [{ id: 'fake-flash' }] }))
      return
    }
    if (!路径.includes('/chat/completions')) {
      res.writeHead(404, { 'content-type': 'application/json' })
      res.end('{}')
      return
    }

    const 体 = await 读体(req)
    let 消息 = null
    try {
      消息 = JSON.parse(体)
    } catch {
      消息 = null
    }
    请求们.push({ 体, 消息 })
    const 序号 = 请求们.length - 1

    let 段
    try {
      段 = await 取段(剧本, { 序号, 消息, 体, 临时 })
    } catch (错) {
      段 = { 状态: 500, 体: { error: { message: '剧本自己炸了：' + String(错?.message ?? 错) } } }
    }
    await 播段(段, res)
  })
  return { server, 请求们 }
}

async function 取段(剧本, 上下文) {
  if (typeof 剧本 === 'function') return await 剧本(上下文)
  const 表 = Array.isArray(剧本) ? 剧本 : [剧本]
  return 表[Math.min(上下文.序号, 表.length - 1)] ?? { 正文: '（空剧本）' }
}

async function 播段(段, res) {
  if (段 === null || 段 === undefined) 段 = { 正文: '（空剧本）' }

  if (Number(段.状态) >= 400) {
    res.writeHead(Number(段.状态), { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(段.体 ?? { error: { message: '假模型故意报错' } }))
    return
  }

  const 头 = { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache', connection: 'keep-alive' }
  res.writeHead(200, 头)

  if (段.断流 === true) {
    res.write(帧({ choices: [{ delta: { content: '说到一半' } }] }))
    res.destroy()
    return
  }

  if (段.空 === true) {
    res.write('data: [DONE]\n\n')
    res.end()
    return
  }

  if (typeof 段.思考 === 'string' && 段.思考 !== '') {
    res.write(帧({ choices: [{ delta: { reasoning_content: 段.思考 } }] }))
  }

  if (Array.isArray(段.工具) && 段.工具.length > 0) {
    段.工具.forEach((件, i) => {
      res.write(帧({
        choices: [{
          delta: {
            tool_calls: [{
              index: i,
              id: 'call_' + (i + 1),
              type: 'function',
              function: { name: 件.名, arguments: 件.参数 ?? '{}' },
            }],
          },
        }],
      }))
    })
    res.write(帧({ choices: [{ delta: {}, finish_reason: 'tool_calls' }] }))
    res.write('data: [DONE]\n\n')
    res.end()
    return
  }

  if (段.慢 !== undefined && 段.慢 !== null) {
    const 正文 = String(段.慢.正文 ?? '慢慢说')
    const 段数 = Math.max(1, Number(段.慢.段数) || 20)
    const 每段 = Math.max(0, Number(段.慢.每段) || 50)
    for (let i = 0; i < 段数; i += 1) {
      if (res.destroyed) return
      res.write(帧({ choices: [{ delta: { content: 正文 } }] }))
      if (每段 > 0) await 等(每段)
    }
  } else if (typeof 段.正文 === 'string' && 段.正文 !== '') {
    res.write(帧({ choices: [{ delta: { content: 段.正文 } }] }))
  }

  res.write('data: [DONE]\n\n')
  res.end()
}

/**
 * 一边读 SSE 一边等一张审批卡。等到就把 id 交出来，读句柄仍在你手里（后面接着收流）。
 */
export async function 读到审批卡(答, 毫秒 = 20000) {
  const 读 = 答.body.getReader()
  const 解 = new TextDecoder()
  let 文 = ''
  const 死线 = Date.now() + 毫秒
  while (Date.now() < 死线) {
    const { done, value } = await 带超时(读.read(), Math.max(500, 死线 - Date.now()), '等审批卡')
    if (done) break
    文 += 解.decode(value, { stream: true })
    if (文.includes('"kind":"approval"')) {
      const 找 = 文.match(/"id":"(a\d+)"/)
      if (找 !== null) return { id: 找[1], 文本: 文, 读, 解 }
    }
  }
  throw new Error('没等到审批卡：' + 文.slice(0, 400))
}

/** 把剩下的流读完（带死线）。 */
export async function 收流({ 读, 解, 文本 }, 毫秒 = 30000) {
  let 全文 = String(文本 ?? '')
  const 死线 = Date.now() + 毫秒
  while (Date.now() < 死线) {
    const { done, value } = await 带超时(读.read(), Math.max(500, 死线 - Date.now()), '等流结束')
    if (done) return 全文
    全文 += 解.decode(value, { stream: true })
  }
  return 全文
}

/**
 * 一边读 SSE 一边等某个事件（按帧解析，不靠正则）。
 * 判定收一个事件对象，返回 true 就把它交出来；读句柄和已读文本一并返回。
 */
export async function 读事件流(答, 判定, 毫秒 = 20000) {
  const 读 = 答.body.getReader()
  const 解 = new TextDecoder()
  let 缓 = ''
  let 文本 = ''
  const 死线 = Date.now() + 毫秒
  while (Date.now() < 死线) {
    const { done, value } = await 带超时(读.read(), Math.max(500, 死线 - Date.now()), '等事件')
    if (done) break
    const 块 = 解.decode(value, { stream: true })
    文本 += 块
    缓 += 块
    let 切 = 缓.indexOf('\n\n')
    while (切 >= 0) {
      const 段 = 缓.slice(0, 切)
      缓 = 缓.slice(切 + 2)
      for (const 件 of 读事件(段)) {
        if (判定(件) === true) return { 件, 读, 解, 文本 }
      }
      切 = 缓.indexOf('\n\n')
    }
  }
  throw new Error('没等到要的事件：' + 文本.slice(0, 600))
}

/** 找一个当下没人占用的端口（比随机撞端口稳得多）。 */
async function 空闲端口() {
  const s = createServer()
  await new Promise((做) => s.listen(0, '127.0.0.1', 做))
  const 端口 = s.address().port
  await new Promise((做) => s.close(做))
  return 端口
}

/**
 * 起一个隔离宿主。
 * @param {object} 选
 * @param {*} 选.剧本       假模型的剧本
 * @param {string|null} 选.根  复用已有的临时目录（重启测试用）
 * @param {object} 选.环境   额外环境变量（覆盖默认）
 * @param {number} 选.等毫秒 等 /health 的死线
 */
export async function 起宿主({ 剧本 = [{ 正文: '好。' }], 根 = null, 环境 = {}, 等毫秒 = 40000, 建目录 = true } = {}) {
  const 临时 = 断言在临时区(根 ?? mkdtempSync(join(tmpdir(), '端到端-')))
  const 家 = join(临时, '家', '记忆')
  const 地盘 = join(临时, '工作篮')
  const 会话 = join(临时, 'sessions')
  const 日志 = join(临时, 'logs')
  // 钱包（2027-01-01）：测试的钱包必须隔开——测试一个字节都不碰生产那本账。
  // 宿主默认的钱包跟着真家根走（临时家 → 临时钱包），这里再显式指一次，
  // 免得哪天 真家根 的算法一变、测试就写进生产账本。
  const 钱包 = join(临时, '钱包')
  if (建目录) {
    for (const 目 of [家, join(家, '人格'), 地盘, 会话, 日志, join(临时, '临时')]) {
      mkdirSync(目, { recursive: true })
    }
  }

  const 假 = 造假模型(剧本, 临时)
  await new Promise((做) => 假.server.listen(0, '127.0.0.1', 做))
  const 假端口 = 假.server.address().port

  // 端口：先问系统要一个当下没人占用的（2026-12-13）。
  // 以前是随机 23000~29000 —— 端到端文件并行跑时会撞，撞了报的错还看不懂。
  let 端口 = 0
  let 子 = null
  let 输出 = ''
  let 活了 = false

  for (let 次 = 0; 次 < 3 && !活了; 次 += 1) {
    端口 = await 空闲端口()
    输出 = ''
    子 = spawn(process.execPath, [join(长命根, '小宿主', 'server.js')], {
      cwd: join(长命根, '小宿主'),
      env: {
        ...process.env,
        PORT: String(端口),
        DSH_MEM_ROOT: 家,
        DSH_WORK_ROOT: 地盘,
        DSH_ALLOW_ROOT: 临时,
        DSH_SESSIONS: 会话,
        DSH_LOG_DIR: 日志,
        DSH_WALLET_ROOT: 钱包,
        DSH_HEARTBEAT: '0',
        DSH_SANDBOX: '0',
        DEEPSEEK_BASE_URL: `http://127.0.0.1:${假端口}/v1`,
        DEEPSEEK_API_KEY: 'test-key-not-real',
        ...环境,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    子.stdout.on('data', (块) => { 输出 += String(块) })
    子.stderr.on('data', (块) => { 输出 += String(块) })

    // 等宿主真起来：/health 只要不是 5xx 就算活。
    const 死线 = Date.now() + 等毫秒
    while (Date.now() < 死线) {
      try {
        const 答 = await fetch(`http://127.0.0.1:${端口}/health`)
        if (答.status < 500) { 活了 = true; break }
      } catch {
        // 还没起来
      }
      await 等(300)
    }
    if (活了) break
    try { 子.kill('SIGKILL') } catch { /* 已经退了 */ }
    // 只有端口被别人抢了才换端口重试；别的错（配置不对、起不来）直接报，别把真错盖住。
    if (!/EADDRINUSE/.test(输出)) break
  }

  const 基 = `http://127.0.0.1:${端口}`
  const 宿主 = {
    临时,
    端口,
    钱包根: 钱包,
    模型请求们: 假.请求们,
    日志: () => 输出,
    取: (路) => fetch(基 + 路),
    发: (路, 体) => fetch(基 + 路, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(体 ?? {}),
    }),
    流: async (路, 体, 毫秒 = 30000) => {
      const 答 = await 宿主.发(路, 体)
      const 文 = await 带超时(答.text(), 毫秒, '等 ' + 路 + ' 的流结束')
      return { 状态: 答.status, 文本: 文 }
    },
    关: async ({ 保留 = false } = {}) => {
      try { 子.kill() } catch { /* 已经退了 */ }
      await 等(400)
      try { 子.kill('SIGKILL') } catch { /* 已经退了 */ }
      await new Promise((做) => 假.server.close(() => 做()))
      if (保留) {
        console.log('[端到端] 现场保留：' + 临时)
      } else {
        try { rmSync(临时, { recursive: true, force: true }) } catch { /* 删不掉就留着 */ }
      }
    },
    // 拔网线：把假模型端点关掉。断网测试用。
    断模型: () => new Promise((做) => 假.server.close(() => 做())),
  }

  if (!活了) {
    await 宿主.关({ 保留: true })
    throw new Error('宿主没起来（临时目录已保留）。输出：\n' + 输出.slice(-2500))
  }
  return 宿主
}

/**
 * 起宿主 → 跑测试体 → 一定关掉。
 * 断言失败时保留现场，成功才清。
 */
export async function 用宿主(剧本, 测试体, 选项 = {}) {
  const 宿主 = await 起宿主({ ...选项, 剧本 })
  let 失败 = null
  try {
    await 测试体(宿主)
  } catch (错) {
    失败 = 错
    throw 错
  } finally {
    await 宿主.关({ 保留: 失败 !== null })
  }
}

/** 目录是否存在（断言里常用）。 */
export function 有目录(路径) {
  return existsSync(路径)
}
