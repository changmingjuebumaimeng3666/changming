// 程序 · 工具 · 临时实例（2027-01-01）
//
// 起一个真实的长命实例，但家在你自己指的地方：真家一个字节都不碰。
//
// 为什么要有：以前「改长命时起个干净实例」是手写一串 env（DSH_MEM_ROOT / DSH_WORK_ROOT /
// DSH_ALLOW_ROOT / DSH_SESSIONS / DSH_LOG_DIR）临时凑的，而且漏了一项要紧的——
// 可写根、审批策略、沙箱档、每日上限都还在生产那份 配置.json 里，
// 临时实例照样能写真生产家的记忆和人格。现在这件事归这个模块管。
//
// 三样东西分清楚（这是这一版的核心）：
//   · 家（记忆/茅房/人格/会话/日志/产物）→ 指到哪儿就是哪儿，跟生产那份配置脱钩；
//   · 钱包（花费账）→ 默认跟生产同一个：钱是同一个钱包的，家分开、钱不分家。
//     不然两个实例各花一份、当日上限 8 块能花成 16 块，闸形同虚设。
//     要完全零接触（跑测试）就自己指一个 --钱包；
//   · 配置（端口/可写根/审批策略/沙箱/上限/模型清单）→ 临时自己派生一份，
//     模型段照抄生产（真模型）；钥匙从生产的 .env 读——钥匙是机器的，不是这间屋子的。

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** 长命根（代码根）。 */
export const 长命根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
/** 生产宿主根（小宿主）。代码、插件、生产的 配置.json 都在这儿。 */
export const 生产宿主根 = join(长命根, '小宿主')

/** 等一会儿（起宿主要轮询健康检查）。 */
function 等(毫秒) {
  return new Promise((做) => setTimeout(做, 毫秒))
}

/** 读生产那份 配置.json（模型段、开关的底稿）。读不出来就空表——临时实例照样能起，只是没模型清单。 */
export function 读生产配置() {
  try {
    return JSON.parse(readFileSync(join(生产宿主根, '配置.json'), 'utf8').replace(/^\uFEFF/, ''))
  } catch {
    return {}
  }
}

/** 生产家根：记忆的上一层。默认的钱包在这儿（钱是同一个钱包的）。 */
export function 生产家根() {
  const 配 = 读生产配置()
  return resolve(String(配.记忆根 ?? join(长命根, '家', '记忆')), '..')
}

/**
 * 派生一份临时配置：模型段照抄生产，路径全指到临时家，可写根只给临时家。
 * 生产路径一个字都不留——留着就等于「临时实例能写真家」。
 */
export function 派生配置({ 家目录, 端口 = 0, 生产配置 = 读生产配置(), 档位 = '' }) {
  const 家 = resolve(String(家目录))
  // 授权档（2027-01-01）：只读 / 工作区 / 完全。写了就以写的为准，
  // 没写就沿用生产配置里的那一档（生产配置没写就是工作区）。
  const 档 = String(档位 ?? '').trim() !== ''
    ? String(档位).trim()
    : String(生产配置?.授权档?.档 ?? '工作区')
  return {
    ...生产配置,
    授权档: { ...(生产配置?.授权档 ?? {}), 档 },
    _说明: '临时实例配置（起临时实例.mjs 派生，2027-01-01）：路径全指到临时家，模型段照抄生产。',
    端口: Number(端口) || 0,
    记忆根: join(家, '记忆'),
    地盘: join(家, '工作篮'),
    允许根: 家,
    可写根: [join(家, '工作篮'), join(家, '记忆'), join(家, '自留地'), join(家, '记忆', '人格')],
    沙箱额外根: [join(家, '自留地'), join(家, 'logs'), join(家, '临时')],
    // 隔离实例不自己醒：醒来也是白花钱。
    心跳开关: false,
  }
}

/** 把临时家该有的目录建出来。 */
export function 备好目录(家目录) {
  const 家 = resolve(String(家目录))
  const 们 = [
    join(家, '记忆'), join(家, '记忆', '人格'), join(家, '工作篮'), join(家, 'sessions'),
    join(家, 'logs'), join(家, '临时'), join(家, '自留地'), join(家, '宿主'),
  ]
  for (const 一个 of 们) mkdirSync(一个, { recursive: true })
  return 家
}

/** 找一个当下没人占用的端口（比随机撞端口稳）。 */
export async function 空闲端口() {
  const s = createServer()
  await new Promise((做) => s.listen(0, '127.0.0.1', 做))
  const 号 = s.address().port
  await new Promise((做) => s.close(做))
  return 号
}

/**
 * 无头跑一件事（2027-01-01）：起一个隔离实例，用无头模式跑一轮，跑完收工。
 * 不监听端口——真无头该有的样子：一条命令，一次任务，答案和退出码带走。
 * @returns {Promise<object>} { 码, 标准输出, 标准错误, 家目录, 钱包根 }
 */
export async function 跑无头({
  家目录, 任务, 档 = '对话', 允许 = false, 超时毫秒 = 900000, 端口 = 0, 会话号 = '',
  档位 = '', 钱包根 = 生产家根(), 环境 = {}, JSON输出 = false, 流式 = false, 事件出口 = null, 死线毫秒 = 180000,
} = {}) {
  const 家 = 备好目录(String(家目录 ?? ''))
  // 不监听，但 server.js 要个端口值（管理口那几处要用）。
  // 端口给人占着也行——它压根不 listen。
  const 号 = Number(端口 ?? 0) > 0 ? Number(端口) : await 空闲端口()
  const 配置根 = join(家, '宿主')
  const 钱包 = resolve(String(钱包根 ?? 生产家根()))
  writeFileSync(
    join(配置根, '配置.json'),
    JSON.stringify(派生配置({ 家目录: 家, 端口: 号, 档位 }), null, 2) + '\n',
    'utf8',
  )
  const 子 = spawn(process.execPath, [join(生产宿主根, 'server.js')], {
    cwd: 生产宿主根,
    env: {
      ...process.env,
      PORT: String(号),
      DSH_HOST_ROOT: 配置根,
      DSH_MEM_ROOT: join(家, '记忆'),
      DSH_WORK_ROOT: join(家, '工作篮'),
      DSH_ALLOW_ROOT: 家,
      DSH_SESSIONS: join(家, 'sessions'),
      DSH_LOG_DIR: join(家, 'logs'),
      DSH_HEARTBEAT: '0',
      DSH_WALLET_ROOT: 钱包,
      // 无头模式：宿主自己不起 HTTP 服务，在进程内跑一轮就跑完退。
      DSH_HEADLESS: String(任务 ?? ''),
      DSH_HEADLESS_档: String(档 ?? '对话'),
      DSH_HEADLESS_允许: 允许 === true ? '1' : '0',
      DSH_HEADLESS_超时: String(Math.max(5, Math.round(Number(超时毫秒 ?? 900000) / 1000))),
      DSH_HEADLESS_JSON: JSON输出 === true ? '1' : '0',
      DSH_HEADLESS_流式: 流式 === true ? '1' : '0',
      // 会话号（2027-01-01）：批处理里每条任务一个会话，上下文互不相见。
      ...(String(会话号 ?? '').trim() !== '' ? { DSH_SESSION_ID: String(会话号).trim() } : {}),
      ...环境,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let 标准输出 = ''
  let 标准错误 = ''
  // 流式（2027-01-01）：子进程把事件一行一行吐在 stdout 上（NDJSON）。
  // 带 kind 的是事件，当场转给外面；最后那份结果体留下，由调用方包成固定结构再打。
  let 流式缓 = ''
  const 吃流式行 = (行) => {
    const 净 = 行.trim()
    if (净 === '') return
    let 件 = null
    try { 件 = JSON.parse(净) } catch { 件 = null }
    if (件 === null || typeof 件 !== 'object') return
    if (typeof 件.kind === 'string') {
      // 出口：默认自己写 stdout（NDJSON 一行一条）；调用方给了出口就交给它
      // （批量那边要给每条事件加上序号和任务名）。
      try {
        if (typeof 事件出口 === 'function') 事件出口(件)
        else process.stdout.write(净 + '\n')
      } catch (e) { /* 写不出去算了 */ }
      return
    }
    标准输出 += 净 + '\n'
  }
  子.stdout.on('data', (块) => {
    const 文 = String(块)
    if (流式 !== true) { 标准输出 += 文; return }
    流式缓 += 文
    let 切 = 流式缓.indexOf('\n')
    while (切 >= 0) {
      吃流式行(流式缓.slice(0, 切))
      流式缓 = 流式缓.slice(切 + 1)
      切 = 流式缓.indexOf('\n')
    }
  })
  子.stderr.on('data', (块) => { 标准错误 += String(块) })
  const 码 = await new Promise((决) => {
    const 钟 = setTimeout(() => {
      try { 子.kill('SIGKILL') } catch { /* 已经退了 */ }
      决(null)
    }, 死线毫秒)
    子.on('close', (c) => { clearTimeout(钟); 决(c) })
  })
  if (流式 === true && 流式缓.trim() !== '') 吃流式行(流式缓)
  return { 码, 标准输出, 标准错误, 家目录: 家, 钱包根: 钱包 }
}

/**
 * 起一个临时实例。
 * @param {object} 选
 * @param {string} 选.家目录 家放哪儿（必填）
 * @param {number} [选.端口] 0 = 让系统挑一个
 * @param {string} [选.钱包根] 花费账记哪儿；默认生产家（同一个钱包）
 * @param {object} [选.环境] 额外环境变量（测试用：把模型指到假服务器）
 * @returns {Promise<object>} { 端口, 家目录, 配置根, 钱包根, 子, 输出(), 关() }
 */
export async function 起临时实例({ 家目录, 端口 = 0, 钱包根 = 生产家根(), 环境 = {}, 档位 = '', 死线毫秒 = 90000 } = {}) {
  const 家 = 备好目录(String(家目录 ?? ''))
  const 号 = Number(端口) > 0 ? Number(端口) : await 空闲端口()
  const 配置根 = join(家, '宿主')
  const 钱包 = resolve(String(钱包根 ?? 生产家根()))
  writeFileSync(
    join(配置根, '配置.json'),
    JSON.stringify(派生配置({ 家目录: 家, 端口: 号, 档位 }), null, 2) + '\n',
    'utf8',
  )

  const 子 = spawn(process.execPath, [join(生产宿主根, 'server.js')], {
    cwd: 生产宿主根,
    env: {
      ...process.env,
      PORT: String(号),
      // 配置走临时那份（2027-01-01）：端口、可写根、审批策略、沙箱档、上限全跟生产脱钩。
      DSH_HOST_ROOT: 配置根,
      DSH_MEM_ROOT: join(家, '记忆'),
      DSH_WORK_ROOT: join(家, '工作篮'),
      DSH_ALLOW_ROOT: 家,
      DSH_SESSIONS: join(家, 'sessions'),
      DSH_LOG_DIR: join(家, 'logs'),
      DSH_HEARTBEAT: '0',
      // 钱包：默认生产家（钱是同一个钱包的）。要零接触就传一个临时目录。
      DSH_WALLET_ROOT: 钱包,
      ...环境,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  let 输出 = ''
  子.stdout.on('data', (块) => { 输出 += String(块) })
  子.stderr.on('data', (块) => { 输出 += String(块) })

  const 死线 = Date.now() + Number(死线毫秒)
  let 活了 = false
  while (Date.now() < 死线) {
    try {
      const 答 = await fetch(`http://127.0.0.1:${号}/health`)
      if (答.status < 500) { 活了 = true; break }
    } catch {
      // 还没起来
    }
    await 等(300)
  }
  if (!活了) {
    try { 子.kill('SIGKILL') } catch { /* 已经退了 */ }
    throw new Error('临时实例没起来（' + 家 + '）。输出：\n' + 输出.slice(-2500))
  }
  return {
    端口: 号,
    家目录: 家,
    配置根,
    钱包根: 钱包,
    子,
    输出: () => 输出,
    关: async () => {
      try { 子.kill() } catch { /* 已经退了 */ }
      await 等(400)
      try { 子.kill('SIGKILL') } catch { /* 已经退了 */ }
    },
  }
}
