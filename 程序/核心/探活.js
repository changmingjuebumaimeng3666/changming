// 探活（2026-12-11）
//
// 只回答一个问题：现在能不能干活。
// 三条线：家写得进去吗、盘还剩多少、模型通不通。
//
// 为什么不写成一个大的健康检查：模型那条要走网络，慢且贵；家那条是本地即时。
// 所以本地三条随时能问，模型那条由后台定时探一次、把结果缓存着问。
//
// 这文件不碰任何全局状态，路径和探测函数都从外面传进来，好在测试里拿假零件跑。

import { writeFileSync, readFileSync, unlinkSync, statfsSync } from 'node:fs'
import { join } from 'node:path'
import { 取原因 } from './日志.js'

/**
 * 家写得进去吗：真写一个临时文件、读回来、删掉。
 * 别用 accessSync 那种「看起来能写」，写一次才算数。
 */
export function 查家(家根) {
  const 标 = join(String(家根 ?? ''), '.探活')
  try {
    writeFileSync(标, 'ok', 'utf8')
    const 回 = readFileSync(标, 'utf8')
    unlinkSync(标)
    if (回 !== 'ok') return { 名: '家', 好: false, 说明: '写进去读不回' }
    return { 名: '家', 好: true, 说明: '写得进去' }
  } catch (e) {
    const 因 = 取原因(e)
    return { 名: '家', 好: false, 说明: '写不进：' + (因 !== '' ? 因 : String(e?.message ?? e)) }
  }
}

/** 盘还剩多少。低于 500MB 就不好——账本只追加，盘满了是静默坏掉的一种。 */
export function 查盘(目录, 下限兆 = 500) {
  try {
    const 数 = statfsSync(String(目录 ?? '.'))
    const 剩兆 = Math.round((Number(数.bavail) * Number(数.bsize)) / (1024 * 1024))
    return { 名: '盘', 好: 剩兆 >= 下限兆, 说明: '还剩 ' + 剩兆 + ' MB' }
  } catch (e) {
    const 因 = 取原因(e)
    return { 名: '盘', 好: false, 说明: '查不到：' + (因 !== '' ? 因 : String(e?.message ?? e)) }
  }
}

/**
 * 模型通不通：只打一下模型清单，不花 token。
 * @param {object} 参数 {地址, 钥匙, 取?} —— 取 是 fetch，测试时换成假的
 * @param {number} 超时 毫秒
 */
export async function 查模型({ 地址 = '', 钥匙 = '', 取 = fetch } = {}, 超时 = 8000) {
  if (String(钥匙) === '') return { 名: '模型', 好: false, 说明: '没有钥匙' }
  const 基 = String(地址 || 'https://api.deepseek.com/v1').replace(/\/+$/, '')
  try {
    const r = await 取(基 + '/models', { headers: { authorization: 'Bearer ' + 钥匙 }, signal: AbortSignal.timeout(超时) })
    if (r?.ok !== true) return { 名: '模型', 好: false, 说明: '接口回了 ' + r?.status }
    return { 名: '模型', 好: true, 说明: '通' }
  } catch (e) {
    const 因 = 取原因(e)
    return { 名: '模型', 好: false, 说明: '连不上：' + (因 !== '' ? 因 : String(e?.message ?? e)) }
  }
}

/**
 * 把几项拼成一句话。
 * @param {Array} 项们 每项 {名, 好, 说明}
 * @returns {{好:boolean, 项们:Array, 说明:string}}
 */
export function 汇总(项们 = []) {
  const 好 = 项们.every((x) => x?.好 === true)
  const 坏 = 项们.filter((x) => x?.好 !== true)
  return {
    好,
    项们,
    说明: 好 ? '能干活' : '有问题：' + 坏.map((x) => x.名 + '（' + x.说明 + '）').join('、'),
  }
}

/** 模型那条缓存着问：后台每十分钟探一次，这里只读。 */
let 上次模型 = null
export function 记模型结果(果) {
  上次模型 = 果 === null ? null : { ...果, 探过: new Date().toISOString() }
  return 上次模型
}
export function 看模型结果() {
  return 上次模型
}
