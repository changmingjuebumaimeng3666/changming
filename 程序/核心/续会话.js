// 程序 · 核心 · 续会话（2027-01-01）
//
// 「接着上次那本账往下说」的认路部分：号怎么规范、文件在哪儿、在不在。
//
// 为什么要有：无头一次一进程，会话是账本（sessions\<号>.jsonl）留的那本。
// 要续就得拿出一个号，在指给它的那个家里找到那本账。号被脏字符改过、或者找不到文件，
// 必须当场说「续不上」——悄悄开一本新账装作续上了，是最坏的那种错。
//
// 跟宿主同一个口径：小宿主\server.js 认 DSH_SESSION_ID 时也这么洗号
// （[^A-Za-z0-9_-] → '-'，最多 80 个字符）。两处必须一致，不然找的是另一个文件。

import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

/** 号洗成宿主认的样子；空就是空（调用方当「没给」处理）。 */
export function 规范会话号(名) {
  const 字 = String(名 ?? '').trim()
  if (字 === '') return ''
  return 字.replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 80)
}

/**
 * 在某个家里找一个旧会话。
 * @param {string} 家目录
 * @param {string} 名 用户给的号（会被规范）
 * @returns {{号:string, 文件:string, 在:boolean}} 在=false 就是续不上
 */
export function 找旧会话(家目录, 名) {
  const 号 = 规范会话号(名)
  const 家 = resolve(String(家目录 ?? ''))
  const 文件 = join(家, 'sessions', 号 + '.jsonl')
  return { 号, 文件, 在: 号 !== '' && existsSync(文件) }
}

/** 续不上时给人看的一句话。 */
export function 讲续不上(家目录, 名) {
  const { 号, 文件 } = 找旧会话(家目录, 名)
  if (号 === '') return '续不上：没给会话号'
  return '续不上：家目录里没有这个会话（' + 文件 + '）'
}
