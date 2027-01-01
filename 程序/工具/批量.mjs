// 程序 · 工具 · 批量（2027-01-01）
//
// 跑批一件真事：一批任务，串行，一条一个会话、一份运行记录、一个退出码。
//
// 为什么要有：排队.mjs 和 一条龙.mjs 干的是同一件事（跑批、逐条判决），
// 两处各写一份必然漂——所以抽到这里，两边共用。
//
// 几条硬规矩：
//   1. 串行：同一时刻一个工位，本来就是串的。不做并发（并发要另说：多实例还没做）。
//   2. 一条一个会话号：上一条的上下文不会漏进下一条。
//   3. 一条一份判决：这条自己没过（模型没接上、被拒、判据不过），就是它自己不过。
//   4. 判据可以逐条给：一条任务可以带自己的判据；不给就用全批共用的那份。

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { 跑无头 } from './临时实例.mjs'
import { 读判据, 找判据, 跑判据 } from '../核心/判据.js'
import { 造结果 } from '../核心/输出.js'

/**
 * 读一份清单。
 *   文本文件：每行一个任务（空行和 # 开头的行跳过）。
 *   JSON 文件：数组；每项可以是字符串，也可以是 { 任务, 判据 }。
 *   JSON 也接受 { 任务们: [...] } 这种写法。
 * @returns {{任务:string, 判据:string}[]}
 */
export function 读清单(文件) {
  const 全 = resolve(String(文件 ?? ''))
  const 文 = readFileSync(全, 'utf8')
  if (/\.json$/i.test(全)) {
    let 表
    try { 表 = JSON.parse(文.replace(/^\uFEFF/, '')) }
    catch (e) { throw new Error('清单 JSON 坏了：' + 全 + '（' + String(e?.message ?? e) + '）') }
    const 们 = Array.isArray(表) ? 表 : (Array.isArray(表?.任务们) ? 表.任务们 : null)
    if (们 === null) throw new Error('清单 JSON 要是一个数组，或者有「任务们」这一段：' + 全)
    return 们.map((项) => 认一项(项)).filter((项) => 项.任务 !== '')
  }
  return 文.split(/\r?\n/)
    .map((行) => 行.trim())
    .filter((行) => 行 !== '' && !行.startsWith('#'))
    .map((行) => ({ 任务: 行, 判据: '' }))
}

/** 认清单里的一项：字符串就是任务；对象里可以带自己的判据。 */
export function 认一项(项) {
  if (typeof 项 === 'string') return { 任务: 项.trim(), 判据: '' }
  const 表 = (项 && typeof 项 === 'object') ? 项 : {}
  return {
    任务: String(表.任务 ?? 表.task ?? 表.题目 ?? '').trim(),
    判据: String(表.判据 ?? 表.验收 ?? 表.判据文件 ?? '').trim(),
  }
}

/**
 * 一条龙条子（任务）。
 * @param {object} 选项
 *   任务们 [{任务, 判据}]、家目录、钱包根、档、允许、超时毫秒、
 *   判据（全批共用的判据路径）、家根也认、遇错即停、说（stderr 回调）、进度（每条完成后回调）、
 *   流式（要不要事件流）、事件（流式时每条事件的出口，事件已带 序/任务/会话号）
 * @returns {Promise<{总:number, 成:number, 败:number, 任务们:object[], 耗时秒:number}>}
 */
export async function 跑批条({
  任务们 = [], 家目录 = '', 钱包根 = undefined, 档 = '对话', 允许 = false,
  超时毫秒 = 900000, 判据 = '', 家根也认 = false, 遇错即停 = false, 档位 = '', 要过程 = false,
  流式 = false, 事件 = null,
  说 = () => {}, 进度 = () => {}, 时刻 = '',
} = {}) {
  const 戳 = String(时刻 || Date.now().toString(36))
  const 结果们 = []
  const 起 = Date.now()
  let 序 = 0
  for (const 项 of 任务们) {
    const 条 = 认一项(项)
    if (条.任务 === '') continue
    序 += 1
    // 每条任务一个会话：上下文互不相见，账本各写各的。
    const 会话号 = 'q-' + 戳 + '-' + String(序).padStart(2, '0')
    // 判据：这条自己带的 > 全批共用的 > 任务里写的 > 家根的 判据.json
    const 判据源 = 找判据({
      指定: 条.判据 || String(判据 || ''),
      任务: 条.任务,
      家根: 家目录,
      家根也认,
    })
    const 跑出 = await 跑无头({
      家目录,
      任务: 条.任务,
      档,
      允许,
      超时毫秒,
      会话号,
      档位: String(档位 || ''),
      钱包根,
      JSON输出: true,
      // 流式（2027-01-01）：每条任务的事件当场交出去，并标上「第几条、什么任务、哪个会话」。
      流式: 流式 === true,
      事件出口: 流式 === true
        ? (件) => { try { 事件?.({ ...件, 序, 任务: 条.任务, 会话号 }) } catch (e) { /* 推不出去算了 */ } }
        : null,
    })
    let 体 = null
    try { 体 = JSON.parse(String(跑出.标准输出 ?? '').trim()) } catch { /* 不是 JSON 就按退出码算 */ }
    let 码 = 跑出.码 === null ? 2 : Number(跑出.码)
    // 判据：这一条自己成了，才轮到「过没过」。判据不过 → 退出码 1（验收不过）。
    let 验收 = null
    if (判据源 && 码 === 0) {
      try {
        const 表 = 读判据(判据源.路径)
        验收 = await 跑判据(表, { 工作目录: process.cwd() })
        if (!验收.过) {
          码 = 1
          for (const 条目 of (验收.条目们 ?? []).filter((t) => !t.过了)) 说('  ✗ ' + 条目.说明 + '：' + 条目.原因)
        }
      } catch (e) {
        说('判据读不了：' + String(e?.message ?? e))
        码 = 5
      }
    }
    // 固定结构：跟跑一轮的是同一个形状。
    const 记录 = 造结果({
      序,
      工具: '跑一轮',
      任务: 条.任务,
      状态: String(体?.状态 ?? (跑出.码 === null ? '超时' : '内部错')),
      退出码: 码,
      答复: String(体?.答复 ?? ''),
      运行号: String(体?.运行号 ?? ''),
      会话号: String(体?.会话号 ?? 会话号),
      验收,
    })
    结果们.push(记录)
    进度(记录, 序)
    // 过程：默认只在没成的时候摊出来（成了的话那一屏插件日志只是吵）
    if (要过程 === true || 码 !== 0) {
      for (const 行 of String(跑出.标准错误 ?? '').split('\n')) {
        if (行.trim() !== '') 说('[过程 ' + 序 + '] ' + 行)
      }
    }
    if (遇错即停 === true && 码 !== 0) break
  }
  const 成 = 结果们.filter((r) => r.退出码 === 0).length
  return {
    总: 结果们.length,
    成,
    败: 结果们.length - 成,
    任务们: 结果们,
    耗时秒: Math.round((Date.now() - 起) / 100) / 10,
  }
}
