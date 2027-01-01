// 审计（2026-12-11）
// 只干一件事：把一行留痕写进审计文件，失败也别抛。
//
// 为什么单独抽出来：以前审计路径写死在两个地方（核心一处写 D 盘、通行证一处写 E 盘），
// 本机那个 D 盘目录根本不存在，所以「越界发生的时候恰好没有记录」。
// 现在路径只从家根推导，写哪儿由调用方传进来，代码里不再出现盘符。

import { appendFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { 当前轮 } from './请求.js'

/**
 * 记一行审计。
 * @param {string} 文件 审计文件的完整路径（调用方从家根推导）
 * @param {object} 行 要记的内容，自动补一个 时
 * @returns {boolean} 写成了没有。返回 false 说明这次没留痕，调用方该留个别的信号。
 */
export function 记审计(文件, 行) {
  try {
    if (typeof 文件 !== 'string' || 文件 === '') return false
    mkdirSync(dirname(文件), { recursive: true })
    // 「轮」（2027-01-01）：一次运行一个轮号，审计靠它归到那次运行名下。
    const 轮 = 当前轮()
    appendFileSync(文件, JSON.stringify({ 时: new Date().toISOString(), ...(轮 !== null ? { 轮 } : {}), ...行 }) + '\n', 'utf8')
    return true
  } catch {
    return false
  }
}

/** 审计目录：家根（记忆那一层）下面的 审计。 */
export function 求审计目录(家根) {
  return join(String(家根 ?? ''), '审计')
}

/** 审计文件：家根下 审计/文件名。 */
export function 求审计路(家根, 文件名) {
  return join(求审计目录(家根), String(文件名 ?? '审计.jsonl'))
}
