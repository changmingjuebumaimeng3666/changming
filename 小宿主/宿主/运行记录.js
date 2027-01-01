// 宿主 · 运行记录（2027-01-01）
//
// 一次运行 = 一个运行号 + 一份记录 + 一个退出码。
// 记录里既有这次运行的判决，也有散在各处的指针——「这次运行到底发生了什么」从此一次拼得回来。
//
// 散在哪儿（2027-01-01 实测）：
//   账本      小宿主\sessions\<会话号>.jsonl    ← 事件真源
//   宿主日志  日志\<日期>.jsonl                ← 每行带「轮」，按轮筛
//   花费账    家\自留地\日志\花费-<日期>.jsonl   ← 每行带「轮」
//   任务输出  工作篮\.临时\任务\job-*.out/.err ← 文件名带轮号
//   审计      家\记忆\审计\*.jsonl            ← 每行带「轮」
// 「轮」编号（程序\核心\请求.js 的 ALS）是贯穿这些落点的钥匙。

import { mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { 认 } from '../../程序/核心/退出码.js'
import { 当前轮 } from '../../程序/核心/请求.js'
import { 日志文件 } from '../../程序/核心/日志.js'

let 序号 = 0
/** 正在跑的那次运行（宿主就一个工位，够了）。 */
let 当前 = null
/** 最近一次运行（跑着的或收过尾的）。 */
let 最近 = null

function 今天() {
  const d = new Date()
  const p = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/**
 * 运行号：run-日期-时间-毫秒-序号。人和程序都认得。
 *
 * 毫秒是 2027-01-01 加的：以前只有「日期-时分秒-序号」，而序号在每个宿主进程里都从 01 开始。
 * 一批任务每条一个宿主（排队的规矩：一条一个会话、一份运行记录），两个宿主在同一秒里收工，
 * 就写出同一个文件名——后写的把前写的盖掉，三条任务的记录只剩两份。
 * CI 上跑得快，真撞上过（0022fbe 那次 CI 就红在这条断言上）。
 *
 * @param {{时刻?: Date|number|string, 序号?: number}} 选
 * @returns {string} 运行号
 */
export function 造运行号({ 时刻 = new Date(), 序号 = 1 } = {}) {
  const d = 时刻 instanceof Date ? 时刻 : new Date(时刻)
  const p = (v) => String(v).padStart(2, '0')
  const 毫 = String(d.getMilliseconds()).padStart(3, '0')
  return `run-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${毫}-${p(序号)}`
}

/** 造号：进程内序号自增。 */
function 造号() {
  序号 += 1
  return 造运行号({ 时刻: new Date(), 序号 })
}

/**
 * 起一次运行。
 * @param {object} 选
 * @param {string} 选.家根 家根（花费账、心跳日志在它下面）
 * @param {string} 选.地盘 工作篮（任务输出在它下面）
 * @param {string} 选.会话目录 sessions 目录（账本在这儿）
 * @param {string} 选.会话号 当前会话号
 * @param {string} 选.来源 对话 / 心跳
 * @param {string} 选.档 对话 / 干活 / 目标
 * @param {object} 选.会话 当前会话对象（记账本事件区间）
 */
export function 起运行({ 家根, 地盘, 会话目录, 会话号, 来源, 档, 会话 = null } = {}) {
  const 记 = {
    运行号: 造号(),
    轮: 当前轮(),
    会话号: String(会话号 ?? ''),
    来源: String(来源 ?? '对话'),
    档: String(档 ?? '对话'),
    起: new Date().toISOString(),
    止: null,
    耗时秒: 0,
    状态: '跑着',
    退出码: null,
    失败原因: null,
    轮数: 0,
    工具调用: 0,
    审批: { 请求: 0, 拒绝: 0 },
    产物: [],
    花费: { 本次: 0, 今日: 0 },
    用量: { 提示: 0, 完成: 0, 命中: 0 },
    账本: { 文件: '', 起: 0, 止: 0 },
    指针: {
      宿主日志: { 文件: 日志文件(), 按: '轮', 轮: null },
      花费账: { 文件: join(String(家根 ?? ''), '自留地', '日志', `花费-${今天()}.jsonl`), 按: '轮', 轮: null },
      任务输出: { 目录: join(String(地盘 ?? ''), '.临时', '任务'), 按: '文件名含轮号', 轮: null },
      审计: { 目录们: [join(String(家根 ?? ''), '记忆', '审计'), join(String(家根 ?? ''), '审计')], 按: '轮', 轮: null },
    },
    家根: String(家根 ?? ''),
    地盘: String(地盘 ?? ''),
  }
  if (会话号) 记.账本.文件 = join(String(会话目录 ?? ''), String(会话号) + '.jsonl')
  try { 记.账本.起 = 会话?.allEvents?.().length ?? 0 } catch { /* 记不上就当 0 */ }
  当前 = 记
  最近 = 记
  return 记
}

/** 记一次工具调用。 */
export function 记工具() { if (当前) 当前.工具调用 += 1 }

/** 记一次审批请求（推了卡出去）。 */
export function 记审批请求() { if (当前) 当前.审批.请求 += 1 }

/** 记一次审批结果（拒绝计数）。 */
export function 记审批结果(允许) { if (当前 && 允许 !== true) 当前.审批.拒绝 += 1 }

/**
 * 收工：填判决、落盘。
 * @param {object} 记录 起运行给的（或不传，用当前那次）
 * @param {object} 判决 { 状态, 退出码, 失败原因, 补充 }
 */
export function 收运行(记录, 判决 = {}, 会话 = null) {
  const 记 = 记录 ?? 当前
  if (!记) return null
  // 账本区间（2027-01-01）：起在开轮前，止在收尾后——这一段就是这次运行写下的事件。
  try {
    const 止 = 会话?.allEvents?.().length ?? 0
    记.账本.止 = 止 > 记.账本.起 ? 止 : 记.账本.起
  } catch { /* 记不上就留着起 */ }
  记.止 = new Date().toISOString()
  记.耗时秒 = Math.max(0, Math.round((Date.now() - new Date(记.起).getTime()) / 1000))
  记.状态 = String(判决.状态 ?? '完成')
  记.退出码 = 判决.退出码 === undefined || 判决.退出码 === null ? 认(记.状态) : Number(判决.退出码)
  记.失败原因 = 判决.失败原因 ?? null
  for (const [键, 值] of Object.entries(判决.补充 ?? {})) 记[键] = 值
  for (const 指 of Object.values(记.指针 ?? {})) {
    if (指 && typeof 指 === 'object') 指.轮 = 记.轮
  }
  写运行记录(记)
  if (当前 === 记) 当前 = null
  return 记
}

/**
 * 落盘：家\自留地\日志\运行\run-<号>.json
 *
 * 撞名不覆盖（2027-01-01）：同一个运行号只能有一份记录——
 * 撞上了就给文件加个后缀，运行号也跟着改（这样按号还能查得到）。
 * 记录是判决，判决不许被盖掉。
 *
 * @param {object} 记 运行记录
 * @returns {boolean} 写成了没有
 */
export function 写运行记录(记) {
  try {
    const 目 = join(记.家根, '自留地', '日志', '运行')
    mkdirSync(目, { recursive: true })
    const 号 = String(记.运行号 ?? '')
    let 名 = 号 + '.json'
    let 份 = 1
    while (existsSync(join(目, 名))) {
      份 += 1
      名 = 号 + '-' + 份 + '.json'
    }
    if (份 > 1) 记.运行号 = 号 + '-' + 份
    writeFileSync(join(目, 名), JSON.stringify(记, null, 2) + '\n', 'utf8')
    return true
  } catch { return false }
}

/** 最近一次运行（跑着的或收过尾的）。 */
export function 最近运行() { return 最近 }

/** 读一份运行记录。 */
export function 取运行(号, 家根) {
  try {
    const 目 = join(String(家根 ?? ''), '自留地', '日志', '运行')
    const 文件 = join(目, String(号 ?? '') + '.json')
    if (!existsSync(文件)) return null
    return JSON.parse(readFileSync(文件, 'utf8'))
  } catch { return null }
}

/** 列最近的运行记录（新的在前）。 */
export function 列运行(家根, 几个 = 20) {
  try {
    const 目 = join(String(家根 ?? ''), '自留地', '日志', '运行')
    if (!existsSync(目)) return []
    const 名们 = readdirSync(目).filter((n) => n.endsWith('.json'))
    return 名们.sort().reverse().slice(0, Number(几个) || 20)
      .map((n) => { try { return JSON.parse(readFileSync(join(目, n), 'utf8')) } catch { return null } })
      .filter(Boolean)
  } catch { return [] }
}
