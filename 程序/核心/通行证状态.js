// 通行证状态（2026-12-12）
//
// 干什么：记住「现在有没有一张通行证在用」。守门和工具的安全检查都问这里。
// 为什么单独一个文件：通行证是可选插件——开源出去不带它，这个文件永远是「没有」，
// 守门照旧弹卡、工具照旧拦，跟今天一模一样。带上它，才多出「通行证期间不弹卡」这一条。
//
// 规矩：通行证期间越界不弹卡、不拦，但每一笔都留痕。放行不等于没记录。
// 宪法是另一道硬闸（挡宪法），通行证管不着它。

import { 静默 } from './日志.js'

let 当前 = null

/** 留痕的钩子们：谁关心谁挂（通行证插件把写审计挂进来）。 */
const 留痕们 = []

/** 挂一个留痕函数。返回撤销函数。 */
export function 挂通行证留痕(fn) {
  if (typeof fn !== 'function') return () => {}
  留痕们.push(fn)
  return () => {
    const i = 留痕们.indexOf(fn)
    if (i >= 0) 留痕们.splice(i, 1)
  }
}

/** 留一行痕。任何一个钩子抛了都不许连累放行。返回有几个钩子写成了。 */
export function 通行证留痕(行) {
  const 整行 = { 时: new Date().toISOString(), ...(行 ?? {}) }
  let 写成了 = 0
  for (const fn of 留痕们) {
    try { fn(整行); 写成了 += 1 } catch (e) { 静默(e, '通行证-留痕') }
  }
  return 写成了
}

/**
 * 开通行证。
 * @param {object} 信息 { 分钟, 原因 }。分钟不是正数就按 5 分钟算——宁可早关，不许无限期。
 * @param {function} [记一行] 顺手记一条（可省）
 */
export function 开通行证(信息 = {}, 记一行) {
  const 要 = Number(信息?.分钟)
  const 分钟 = Number.isFinite(要) && 要 > 0 ? 要 : 5
  当前 = {
    原因: String(信息?.原因 ?? ''),
    分钟,
    开于: Date.now(),
    到: Date.now() + 分钟 * 60000,
  }
  if (typeof 记一行 === 'function') {
    try { 记一行({ 动作: '开通行证', 原因: 当前.原因, 分钟 }) } catch (e) { 静默(e, '通行证-开') }
  }
  return { ...当前 }
}

/** 关通行证。返回关掉的那张（本来就没有就是 null）。 */
export function 关通行证(记一行) {
  const 旧 = 当前
  当前 = null
  if (旧 !== null && typeof 记一行 === 'function') {
    try {
      记一行({ 动作: '关通行证', 原因: 旧.原因, 挂了多久分钟: Math.round((Date.now() - 旧.开于) / 60000) })
    } catch (e) { 静默(e, '通行证-关') }
  }
  return 旧 === null ? null : { ...旧 }
}

/** 现在有没有通行证。到点自动失效（插件那边另有定时器，这里是第二道）。 */
export function 有通行证() {
  if (当前 === null) return false
  if (Date.now() > 当前.到) { 当前 = null; return false }
  return true
}

/** 看一眼当前这张（没有就是 null）。 */
export function 看通行证() {
  if (当前 === null) return null
  return { ...当前, 还剩分钟: Math.max(0, Math.round((当前.到 - Date.now()) / 60000)) }
}

/** 清空（测试用）。 */
export function 清通行证() {
  当前 = null
  留痕们.length = 0
}
