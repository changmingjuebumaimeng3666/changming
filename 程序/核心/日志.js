// 日志（2026-11-29）
// 目标不是「记一笔」，是「我爬起来能自己看见自己怎么死的」。
// 所以：每次启动记一条、每种失败记一条、崩溃前最后一动也留痕。
// 日志本身绝不能抛错——它挂了，别的还得跑。

import { appendFileSync, mkdirSync, readFileSync, existsSync, readdirSync, statSync, renameSync } from 'node:fs'
import { join } from 'node:path'
import { 当前轮, 当前来源 } from './请求.js'

/** 日志放哪：跟内核同级的 日志 目录。 */
const 日志目录 = process.env.DSH_LOG_DIR || join(process.cwd(), '日志')

function 今天() {
  const d = new Date()
  const p = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function 补零(v) { return String(v).padStart(2, '0') }
function 时刻(d = new Date()) {
  return `${补零(d.getHours())}:${补零(d.getMinutes())}:${补零(d.getSeconds())}`
}
/** 本地日期时间：2026-12-11 14:30:05。给人看的那一份。 */
function 本地时刻(d = new Date()) {
  return `${d.getFullYear()}-${补零(d.getMonth() + 1)}-${补零(d.getDate())} ${时刻(d)}`
}

let 已就绪 = false
function 备好() {
  if (已就绪) return
  try {
    mkdirSync(日志目录, { recursive: true })
    已就绪 = true
  } catch {
    // 建不了目录就放弃写盘，别抛
  }
}

/**
 * 记一条。
 * @param {string} 级 info|warn|error|crash
 * @param {string} 事 发生了什么
 * @param {object} [细] 附带的细节（工具名、耗时、错误栈前几行等）
 */
export function 记(级, 事, 细) {
  const 轮 = 当前轮()
  const 来源 = 当前来源()
  const 现在 = new Date()
  const 行 = {
    时: 现在.toISOString(),
    // 本地时间（2026-12-11）：文件里一直是 UTC，看的人得自己换算；顺手写一份本地的。
    本地: 本地时刻(现在),
    级: 级 || 'info',
    事: String(事 ?? ''),
    ...(轮 !== null ? { 轮 } : {}),
    ...(来源 !== '' ? { 来源 } : {}),
    ...(细 && typeof 细 === 'object' ? { 细 } : {}),
  }
  try {
    // 控制台也出一份，方便当场看（2026-12-07 加时间：闪红时能对上时刻）
    const 短 = 细 && 细.错误 ? `｜${String(细.错误).slice(0, 120)}` : ''
    console.log(`[${时刻()}] [${行.级}] ${行.事}${短}`)
  } catch { /* 日志自己绝不能抛，故意静默 */ }
  try {
    备好()
    appendFileSync(join(日志目录, `${今天()}.jsonl`), JSON.stringify(行) + '\n', 'utf8')
  } catch { /* 日志自己绝不能抛，故意静默 */ }
  return 行
}

/**
 * 今天的日志文件在哪（2027-01-01）：运行记录要指它。
 * 一天的量就一个文件，按「轮」编号就能把一次运行的那几行捞出来。
 */
export function 日志文件() {
  return join(日志目录, `${今天()}.jsonl`)
}

export const info = (事, 细) => 记('info', 事, 细)
export const warn = (事, 细) => 记('warn', 事, 细)
export const error = (事, 细) => 记('error', 事, 细)
export const crash = (事, 细) => 记('crash', 事, 细)

/**
 * 把一条错误的「底层原因」挖出来（2026-12-11）。
 *
 * 为什么要有：fetch failed 这种话没有信息量。真正的原因——连接被拒、证书不对、DNS 查不到、
 * 文件不存在——都藏在 error.cause 里，Node 会一层层套下去。以前这些层全被扔了，
 * 于是「模型挂了」这四个字之后什么都没有，只能靠猜。
 *
 * @param {unknown} e 错误
 * @returns {string} 形如「ECONNREFUSED connect ← …」；挖不到就返回空串（不编）
 */
export function 取原因(e) {
  const 段 = []
  let 当前 = e?.cause ?? null
  let 层 = 0
  const 见过 = new Set()
  while (当前 && 层 < 3 && !见过.has(当前)) {
    见过.add(当前)
    const 码 = String(当前?.code ?? 当前?.errno ?? '').trim()
    const 话 = String(当前?.message ?? 当前 ?? '').trim()
    const 一 = [码, 话].filter((x) => x !== '').join(' ')
    if (一 !== '') 段.push(一)
    当前 = 当前?.cause ?? null
    层 += 1
  }
  return 段.join(' ← ')
}

/**
 * 静默日志（2026-12-11）：给「失败但不该惊动页面」的 catch 用。
 * 起因：第三方审计发现 150 多处空 catch，三处未定义标识符全被它盖住，查了半天才现形。
 * 平时只写 日志\静默.log（单文件，超过 1MB 就滚成 .old），不刷控制台、不进每日日志。
 * 用法：catch (e) { 静默(e, '一轮') }
 */
const 静默上限 = 1024 * 1024
export function 静默(e, 位置) {
  try {
    备好()
    const 文件 = join(日志目录, '静默.log')
    try {
      if (existsSync(文件) && statSync(文件).size > 静默上限) renameSync(文件, 文件 + '.old')
    } catch { /* 日志自己绝不能抛，故意静默 */ }
    const 文 = e && (e.stack || e.message) ? String(e.stack ?? e.message).split('\n').slice(0, 3).join(' | ') : String(e)
    const 因 = 取原因(e)
    appendFileSync(文件, `[${new Date().toISOString()}] ${位置 ?? ''} ${文}${因 !== '' ? ' ← ' + 因 : ''}\n`, 'utf8')
  } catch { /* 日志自己绝不能抛，故意静默 */ }
}

const 已报过 = new Set()
/**
 * 该有信号的失败（2026-12-11 复审）：写进静默.log，且**同一个位置只往控制台喊一次**。
 * 判断法：失败之后系统还像成功一样往前走 → 用 静默；不是 → 用 报一次。
 * 适用：配置读不出来、心跳写状态、容器备料、插件源码读不到。
 */
export function 报一次(e, 位置) {
  静默(e, 位置)
  const 标 = String(位置 ?? '')
  if (已报过.has(标)) return
  已报过.add(标)
  try {
    const 因 = 取原因(e)
    console.log('[要留意] ' + 标 + '：' + String(e?.message ?? e) + (因 !== '' ? ' ← ' + 因 : ''))
  } catch { /* 日志自己绝不能抛，故意静默 */ }
}

/** 今天静默了几条、最后一条在哪（体检面板要露一条，不然等于写给人不看）。 */
export function 静默统计() {
  try {
    const 文件 = join(日志目录, '静默.log')
    if (!existsSync(文件)) return { 条数: 0, 位置: '' }
    const 前 = 今天() + 'T'
    const 行们 = readFileSync(文件, 'utf8').split('\n').filter((l) => l.trim() !== '' && l.startsWith('[' + 前))
    const 最后 = 行们.length > 0 ? 行们[行们.length - 1] : ''
    const 位 = 最后.replace(/^\[[^\]]*\]\s*/, '').split(' ')[0]
    return { 条数: 行们.length, 位置: 位 ?? '' }
  } catch {
    return { 条数: 0, 位置: '' }
  }
}

/** 开机记一条：版本、根目录、家在哪。崩溃后第一眼就看这条。 */
export function 启动记(信息 = {}) {
  return 记('info', '开机', {
    进程: process.pid,
    node: process.version,
    目录: process.cwd(),
    ...信息,
  })
}

/** 把没接住的异常也记下来，记完再让它死。 */
export function 兜住崩溃(名字 = '未捕获') {
  process.on('uncaughtException', (e) => {
    crash(`${名字}：${e?.message ?? e}`, { 栈: String(e?.stack ?? '').split('\n').slice(0, 6).join('\n') })
    // 给它一点时间落盘，然后照常退出（看门进程会拉起来）
    setTimeout(() => process.exit(1), 100)
  })
  process.on('unhandledRejection', (e) => {
    crash(`${名字}（Promise）：${e?.message ?? e}`, { 栈: String(e?.stack ?? '').split('\n').slice(0, 6).join('\n') })
  })
}

/** 读最近几条，自诊断用。 */
export function 最近(条数 = 20) {
  try {
    if (!existsSync(日志目录)) return []
    const 文件 = readdirSync(日志目录).filter((f) => f.endsWith('.jsonl')).sort()
    const 最后 = 文件.slice(-2)
    const 行们 = []
    for (const f of 最后) {
      const 文 = readFileSync(join(日志目录, f), 'utf8')
      for (const l of 文.split('\n')) { const s = l.trim(); if (s !== '') 行们.push(s) }
    }
    return 行们.slice(-条数).map((s) => {
      try { return JSON.parse(s) } catch { return { 级: '?', 事: s } }
    })
  } catch {
    return []
  }
}

export { 日志目录 }
