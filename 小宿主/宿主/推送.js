import { 静默 } from '../../程序/核心/日志.js'
// 宿主 · 推送（2026-12-04 从 server.js 抽出来）
//
// 所有「往页面推东西」只从这儿走：普通消息、审批卡、提问卡。
// 不在这儿判断业务，只管一件事——页面上有没有人在看。
let 当前推送 = null
/** 这一把推送槽属于谁（2027-01-01）：令牌。断的时候凭它认人。 */
let 推送令牌 = null

/** 接上/断开这一轮往页面推东西的函数。断的时候传 null。 */
export function 设推送(fn, 令牌 = null) {
  当前推送 = typeof fn === 'function' ? fn : null
  推送令牌 = 当前推送 === null ? null : 令牌
}

/**
 * 断推送（2027-01-01）：带令牌来断——只有我这一把的推送槽才断，别人的不动。
 * 为什么：旧轮收尾时会把新轮的推送槽清掉，新轮从此收不到任何事件（按停止也停不掉）。
 */
export function 断推送(令牌) {
  if (令牌 !== null && 推送令牌 !== 令牌) return false
  当前推送 = null
  推送令牌 = null
  return true
}

/** 页面上现在有没有人连着（检查点要用：没人连就别假装在等确认）。 */
export function 有听众() {
  return 当前推送 !== null
}

/** 往页面发一条（没人在线就丢掉，别报错）。 */
export function 发出去(obj) {
  try { 当前推送?.(obj) } catch (e) { 静默(e, '推送') }
}

const 待批表 = new Map()
let 待批号 = 0

/** 把一条待批送到页面，等用户点。没人可推就回「无人应答」。 */
export function 问页面(请求) {
  if (当前推送 === null) return Promise.resolve('无人应答')
  待批号 += 1
  const id = 'a' + 待批号
  return new Promise((决) => {
    待批表.set(id, { 决 })
    当前推送({
      kind: 'approval',
      id,
      工具: 请求.工具,
      路径: 请求.路径们 ?? [],
      原因: 请求.原因 ?? '',
    })
    setTimeout(() => {
      if (待批表.has(id)) {
        待批表.delete(id)
        决('取消')
      }
    }, Number(请求.超时毫秒) || 120000)
  })
}

/** 页面上点了允许/拒绝。返回 false 表示这张卡已经过期。 */
export function 答审批(id, 允许) {
  const 项 = 待批表.get(String(id))
  if (项 === undefined) return false
  待批表.delete(String(id))
  项.决(允许 === true)
  return true
}

const 问答表 = new Map()
let 问答号 = 0

/** 把一个问题送到页面，等用户答。没人可推就回 null。 */
export function 问页面一句(请求) {
  if (当前推送 === null) return Promise.resolve(null)
  问答号 += 1
  const id = 'q' + 问答号
  return new Promise((决) => {
    问答表.set(id, { 决 })
    当前推送({
      kind: 'ask',
      id,
      问题: 请求.问题,
      选项们: 请求.选项们 ?? [],
    })
    setTimeout(() => {
      if (问答表.has(id)) {
        问答表.delete(id)
        决(null)
      }
    }, 120000)
  })
}

/** 页面上答了那个问题。返回 false 表示这题已经答过或过期。 */
export function 答问题(id, 答案) {
  const 项 = 问答表.get(String(id))
  if (项 === undefined) return false
  问答表.delete(String(id))
  项.决(String(答案 ?? ''))
  return true
}
