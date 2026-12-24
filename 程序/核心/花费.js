// 花费记账（2026-11-30）
//
// 用户给自留地定的唯一限制：一天不超过八块钱。
// 所以每一轮花了多少，得记下来，攒到当天，过了线就不再动模型。
//
// 单价是估的，写在配置里能改；算出来的是估算，不是账单——这点要说清。

import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { 当前轮 } from './请求.js'
import { 静默 } from './日志.js'

/** 默认单价：元 / 百万 token。估的，可以改。 */
export const 默认单价 = Object.freeze({
  缓存命中: 0.1,
  输入: 1.0,
  输出: 2.0,
})

/**
 * 单价表（2026-12-24 加）：按模型名匹配，认不出来就用默认那档。
 * 为什么要有：换一家服务商，单价差好几倍——M3.1-Flash 的输出比 deepseek-flash 贵一倍多，
 * M4 更贵。用一份固定单价算，「今天花了」就是错的，那个八块钱的闸也就没意义了。
 * 数字按官方价折成人民币（美元价乘 7.1），是估的；要改改这儿。
 * 顺序要紧：先长后短（minimax-m3.1-flash 得排在 minimax-m3 前面）。
 */
export const 单价表 = Object.freeze([
  { 匹配: 'minimax-m3.1-flash', 单价: { 缓存命中: 0.1, 输入: 1.1, 输出: 4.3 } },
  { 匹配: 'minimax-m3', 单价: { 缓存命中: 0.4, 输入: 2.1, 输出: 8.5 } },
  { 匹配: 'minimax-m4', 单价: { 缓存命中: 0.4, 输入: 5.7, 输出: 22.0 } },
  { 匹配: 'deepseek', 单价: { 缓存命中: 0.1, 输入: 1.0, 输出: 2.0 } },
])

/** 这个模型用哪档单价。认不出来就用默认那档。 */
export function 查单价(模型名) {
  const 名 = String(模型名 ?? '').toLowerCase()
  for (const 行 of 单价表) {
    if (名.includes(行.匹配)) return { ...行.单价 }
  }
  return { ...默认单价 }
}

function 今天() {
  const d = new Date()
  const p = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/**
 * 一轮花多少钱。
 * @param {object} 用量 { 提示, 完成, 缓存命中率 } —— 提示是总输入，缓存命中率是百分比
 * @param {object} 单价
 */
export function 算这一轮(用量, 单价 = 默认单价) {
  const 提示 = Number(用量?.提示) || 0
  const 完成 = Number(用量?.完成) || 0
  const 率 = Math.max(0, Math.min(100, Number(用量?.缓存命中率) || 0))
  const 命中 = Math.round((提示 * 率) / 100)
  const 未命中 = Math.max(0, 提示 - 命中)
  const 元 = (命中 * 单价.缓存命中 + 未命中 * 单价.输入 + 完成 * 单价.输出) / 1_000_000
  return { 元, 命中, 未命中, 完成 }
}

/** 当天已经花了多少：读账本累加。 */
export function 今天花了(家根) {
  const f = join(家根, '自留地', '日志', `花费-${今天()}.jsonl`)
  if (!existsSync(f)) return 0
  let 和 = 0
  try {
    for (const 行 of readFileSync(f, 'utf8').split('\n')) {
      const s = 行.trim()
      if (s === '') continue
      try { 和 += Number(JSON.parse(s)?.元) || 0 } catch (e) { 静默(e, '花费') }
    }
  } catch (e) { 静默(e, '花费') }
  return 和
}

/** 记一笔。 */
export function 记一笔(家根, 明细) {
  try {
    const 目 = join(家根, '自留地', '日志')
    mkdirSync(目, { recursive: true })
    const f = join(目, `花费-${今天()}.jsonl`)
    const 轮 = 当前轮()
    appendFileSync(f, JSON.stringify({ 时: Date.now(), ...(轮 !== null ? { 轮 } : {}), ...明细 }) + '\n', 'utf8')
    return true
  } catch {
    return false
  }
}

/**
 * 还能不能动：今天花了多少、上限多少。
 * @returns {{能用:boolean, 已花:number, 上限:number, 剩:number}}
 */
export function 看预算(家根, 上限 = 8) {
  const 已花 = 今天花了(家根)
  const 剩 = Math.max(0, 上限 - 已花)
  return { 能用: 已花 < 上限, 已花, 上限, 剩 }
}
