// 程序 · 核心 · 判据（2027-01-01）
//
// 验收判据：一份 JSON，写「怎么算过」——命令 + 期望。
//
// 为什么要有：退出码表里 1「验收不过」一直没有主人——码在、README 在，
// 代码里从来没人产生它。判据给它一个主人：一轮跑完，按判据跑命令，全过才算过。
//
// 三条硬规矩：
//   1. 零模型钱：判据只跑命令，不调模型。同一条判据跑十遍，结论一样（可复现）。
//   2. 判据不是判官：它只说「命令过没过」，不说「这活干得好不好」。
//      主观验收（critic 那一层）仍旧是模型的事，两层别混。
//   3. 判据不许自己骗自己：命令起不来、超时、输出对不上，都算**不过**，
//      不算「无法判定」——判据要的是一句话：过没过。
//
// 判据文件长这样（顶层也可以直接写一个数组）：
//
//   {
//     "名": "长命回归",
//     "工作目录": "E:/长命",
//     "判据": [
//       { "说明": "全套检查过", "命令": "npm run check", "期望退出码": 0, "超时秒": 900 },
//       { "说明": "退出码表有 8", "程序": "node", "参数": ["-e", "process.exit(8)"], "期望退出码": 8 }
//     ]
//   }
//
// 条目两种写法：
//   「命令」——走 shell（pwsh），能写管道、重定向；跨平台差，判据要稳就别用。
//   「程序」+「参数」——直接起进程，不过 shell：可复现，测试里用这个。

import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { basename, isAbsolute, resolve } from 'node:path'

/** 家根下这个文件名 = 这件事的判据（目标档自动带的就是它）。 */
export const 判据文件名 = '判据.json'

/** 输出留多少尾巴给人看（判据失败时要能看出哪儿不对）。 */
const 输出上限 = 4000

/**
 * 读一份判据文件。
 * 读不了、JSON 坏、条目没有命令——都抛错。不装作「没有判据」：
 * 判据写坏了还当没判据，等于把「验收不过」悄悄变成「过」。
 * @param {string} 路径 判据文件
 * @returns {{名:string, 工作目录:string, 判据们:object[]}}
 */
export function 读判据(路径) {
  const 全 = resolve(String(路径 ?? ''))
  if (!existsSync(全)) throw new Error('判据文件不在：' + 全)
  let 表
  try {
    表 = JSON.parse(readFileSync(全, 'utf8').replace(/^\uFEFF/, ''))
  } catch (e) {
    throw new Error('判据文件 JSON 坏了：' + 全 + '（' + String(e?.message ?? e) + '）')
  }
  const 条们 = Array.isArray(表) ? 表 : (Array.isArray(表?.判据) ? 表.判据 : null)
  if (条们 === null) throw new Error('判据文件里没有「判据」这一段（要数组）：' + 全)
  if (条们.length === 0) throw new Error('判据文件里一条判据都没有：' + 全)
  const 判据们 = 条们.map((条, 序) => 认一条(条, 序, 全))
  return {
    名: String((Array.isArray(表) ? '' : (表?.名 ?? '')) || basename(全)),
    工作目录: String((Array.isArray(表) ? '' : (表?.工作目录 ?? '')) || ''),
    判据们,
    路径: 全,
  }
}

/** 认一条判据。命令/程序至少有一个，两个都有就以「命令」为准。 */
function 认一条(条, 序, 出处) {
  const 表 = (条 && typeof 条 === 'object') ? 条 : {}
  const 命令 = String(表.命令 ?? '').trim()
  const 程序 = String(表.程序 ?? '').trim()
  if (命令 === '' && 程序 === '') throw new Error('判据第 ' + (序 + 1) + ' 条没有「命令」也没有「程序」：' + 出处)
  const 期望 = 表.期望退出码 === undefined || 表.期望退出码 === null ? 0 : Number(表.期望退出码)
  if (!Number.isInteger(期望)) throw new Error('判据第 ' + (序 + 1) + ' 条的「期望退出码」不是整数：' + 出处)
  return {
    说明: String(表.说明 ?? ('第 ' + (序 + 1) + ' 条')),
    命令,
    程序,
    参数: Array.isArray(表.参数) ? 表.参数.map((x) => String(x)) : [],
    期望退出码: 期望,
    期望输出: 表.期望输出 === undefined || 表.期望输出 === null ? '' : String(表.期望输出),
    超时秒: Math.max(1, Number(表.超时秒 ?? 600) || 600),
    工作目录: String(表.工作目录 ?? ''),
  }
}

/**
 * 找判据。三处，按这个顺序（前面的盖后面的）：
 *   1. 指定——命令行 --验收 <路径>
 *   2. 任务里写的——任务文本里有一行「判据：<路径>」
 *   3. 家根下的 判据.json——目标档自动带的就是它
 * @returns {{路径:string, 来源:string}|null}
 */
export function 找判据({ 指定 = '', 任务 = '', 家根 = '', 家根也认 = true } = {}) {
  const 指 = String(指定 ?? '').trim()
  if (指 !== '') return { 路径: resolve(指), 来源: '命令行指定' }
  const 文中 = String(任务 ?? '')
  const 配 = /判据[：:]\s*([^\s"']+)/.exec(文中)
  if (配) return { 路径: resolve(配[1]), 来源: '任务里写的' }
  if (家根也认 === true) {
    const 根 = String(家根 ?? '').trim()
    if (根 !== '') {
      const 候选 = resolve(根, 判据文件名)
      if (existsSync(候选)) return { 路径: 候选, 来源: '家根的 ' + 判据文件名 }
    }
  }
  return null
}

/** 起一条命令，等它跑完。 */
function 跑命令(命令行, { 工作目录 = '', 壳 = 'pwsh', 超时毫秒 = 600000 } = {}) {
  return new Promise((了) => {
    let 子 = null
    let 输出 = ''
    let 完了 = false
    const 收 = (值) => { if (完了) return; 完了 = true; 了({ ...值, 输出: 尾部(输出) }) }
    const 钟 = setTimeout(() => {
      try { 子?.kill() } catch { /* 杀不掉就留着 */ }
      收({ 码: null, 错: '超时（' + Math.round(超时毫秒 / 1000) + ' 秒没回话）' })
    }, Math.max(1000, Number(超时毫秒) || 600000))
    try {
      const 是cmd = /(^|[\\/])cmd(\.exe)?$/i.test(壳)
      const 参数 = 是cmd ? ['/d', '/s', '/c', 命令行] : ['-NoProfile', '-NonInteractive', '-Command', 命令行]
      子 = spawn(壳, 参数, {
        cwd: 工作目录 || undefined,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    } catch (e) {
      clearTimeout(钟)
      收({ 码: null, 错: String(e?.message ?? e) })
      return
    }
    子.stdout?.on('data', (d) => { 输出 += String(d) })
    子.stderr?.on('data', (d) => { 输出 += String(d) })
    子.on('error', (e) => { clearTimeout(钟); 收({ 码: null, 错: String(e?.message ?? e) }) })
    子.on('exit', (码, 信号) => {
      clearTimeout(钟)
      收({ 码: 码 === null ? null : Number(码), 错: 码 === null ? ('被信号 ' + String(信号) + ' 掉了') : '' })
    })
  })
}

/** 起一个程序（不过 shell），等它跑完。 */
function 跑程序(程序, 参数们, { 工作目录 = '', 超时毫秒 = 600000 } = {}) {
  return new Promise((了) => {
    let 子 = null
    let 输出 = ''
    let 完了 = false
    const 收 = (值) => { if (完了) return; 完了 = true; 了({ ...值, 输出: 尾部(输出) }) }
    const 钟 = setTimeout(() => {
      try { 子?.kill() } catch { /* 杀不掉就留着 */ }
      收({ 码: null, 错: '超时（' + Math.round(超时毫秒 / 1000) + ' 秒没回话）' })
    }, Math.max(1000, Number(超时毫秒) || 600000))
    try {
      子 = spawn(程序, 参数们, {
        cwd: 工作目录 || undefined,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    } catch (e) {
      clearTimeout(钟)
      收({ 码: null, 错: String(e?.message ?? e) })
      return
    }
    子.stdout?.on('data', (d) => { 输出 += String(d) })
    子.stderr?.on('data', (d) => { 输出 += String(d) })
    子.on('error', (e) => { clearTimeout(钟); 收({ 码: null, 错: String(e?.message ?? e) }) })
    子.on('exit', (码, 信号) => {
      clearTimeout(钟)
      收({ 码: 码 === null ? null : Number(码), 错: 码 === null ? ('被信号 ' + String(信号) + ' 掉了') : '' })
    })
  })
}

/** 只留输出尾巴（前面的多是噪音；判据失败时要能看出哪儿不对）。 */
function 尾部(文) {
  const s = String(文 ?? '')
  return s.length <= 输出上限 ? s : ('…（前面 ' + (s.length - 输出上限) + ' 字省了）\n' + s.slice(-输出上限))
}

/**
 * 跑一份判据。
 * @param {object} 判据 读判据() 的结果
 * @param {object} 选项 {工作目录, 命令行程序}
 * @returns {Promise<{过:boolean, 总:number, 过数:number, 条目们:object[]}>}
 */
export async function 跑判据(判据, { 工作目录 = '', 命令行程序 = 'pwsh' } = {}) {
  const 条目们 = []
  const 底工作目录 = resolve(工作目录 || (判据?.工作目录 || process.cwd()))
  for (const 条 of (判据?.判据们 ?? [])) {
    const 目录 = 条.工作目录 !== '' ? resolve(条.工作目录) : 底工作目录
    const 壳 = 条.命令 !== '' ? String(命令行程序 || 'pwsh') : ''
    const 结果 = 条.命令 !== ''
      ? await 跑命令(条.命令, { 工作目录: 目录, 壳, 超时毫秒: 条.超时秒 * 1000 })
      : await 跑程序(条.程序, 条.参数, { 工作目录: 目录, 超时毫秒: 条.超时秒 * 1000 })
    let 过了 = false
    let 原因 = ''
    if (结果.码 === null) {
      原因 = 结果.错 || '命令没跑起来'
    } else if (结果.码 !== 条.期望退出码) {
      原因 = '退出码是 ' + 结果.码 + '，期望 ' + 条.期望退出码
    } else if (条.期望输出 !== '' && !String(结果.输出 ?? '').includes(条.期望输出)) {
      原因 = '输出里没有「' + 条.期望输出 + '」'
    } else {
      过了 = true
    }
    条目们.push({
      说明: 条.说明,
      命令: 条.命令 !== '' ? 条.命令 : ([条.程序, ...条.参数].join(' ')),
      期望退出码: 条.期望退出码,
      实际退出码: 结果.码,
      过了,
      原因,
      输出尾: String(结果.输出 ?? ''),
    })
  }
  const 过数 = 条目们.filter((t) => t.过了).length
  return {
    名: String(判据?.名 ?? ''),
    路径: String(判据?.路径 ?? ''),
    过: 过数 === 条目们.length,
    总: 条目们.length,
    过数,
    条目们,
  }
}

/** 判据结果讲人话（一行）。 */
export function 讲判据(结果) {
  if (!结果) return '（没有判据）'
  if (结果.过) return '验收：' + 结果.过数 + '/' + 结果.总 + ' 条全过'
  const 不过 = (结果.条目们 ?? []).filter((t) => !t.过了).map((t) => t.说明 + '（' + t.原因 + '）')
  return '验收不过：' + 不过.join('；')
}
