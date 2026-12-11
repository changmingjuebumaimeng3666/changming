// 宿主 · 账本（2026-12-04 从 server.js 抽出来）
//
// 账本是唯一真相：事件全留，表层只是视图。这个模块只管「写进文件 / 从文件回放 / 换会话」，
// 不判断业务，也不碰模型。
import { readFileSync, existsSync, mkdirSync, appendFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { 静默 } from '../../程序/核心/日志.js'

export class 账本库 {
  constructor(目录) {
    this.目录 = 目录
    this.文件 = this.#定会话()
    this.已写 = 0
  }

  /** 开机定会话：优先上次那个，没有就按日期新开。 */
  #定会话() {
    try {
      const 指 = join(this.目录, '_当前.json')
      if (existsSync(指)) {
        const 号 = String(JSON.parse(readFileSync(指, 'utf8').replace(/^\uFEFF/, ''))?.号 ?? '').trim()
        if (号 !== '' && existsSync(join(this.目录, 号 + '.jsonl'))) return join(this.目录, 号 + '.jsonl')
      }
    } catch (e) { 静默(e, '账本') }
    return join(this.目录, `kernel-${日期()}.jsonl`)
  }

  当前文件() {
    return this.文件
  }

  /** 追加没写过的事件。返回这次写了几条。 */
  存(会话) {
    mkdirSync(this.目录, { recursive: true })
    const 全部 = 会话.allEvents()
    if (全部.length <= this.已写) return 0
    const 新 = 全部.slice(this.已写).map((e) => JSON.stringify(e)).join('\n') + '\n'
    appendFileSync(this.文件, 新, 'utf8')
    const 条数 = 全部.length - this.已写
    this.已写 = 全部.length
    return 条数
  }

  /** 从文件回放：每行一条事件，带上当时的表层操作。 */
  灌(会话) {
    if (!existsSync(this.文件)) return 0
    for (const line of readFileSync(this.文件, 'utf8').split('\n')) {
      const s = line.trim()
      if (s === '') continue
      try {
        const e = JSON.parse(s)
        会话.append(e.type, e.data, { time: e.time, surfaceOp: e.surfaceOp })
      } catch {
        // 坏行跳过
      }
    }
    this.已写 = 会话.allEvents().length
    return this.已写
  }

  /** 换到另一个会话文件，并把指针写下去。 */
  换(号) {
    this.文件 = join(this.目录, 号 + '.jsonl')
    this.已写 = 0
    try {
      mkdirSync(this.目录, { recursive: true })
      writeFileSync(join(this.目录, '_当前.json'), JSON.stringify({ 号 }), 'utf8')
    } catch (e) { 静默(e, '账本-换会话') }
  }
}

/** 元信息（标题、归档）单独一份。 */
export function 元文件(目录) {
  return join(目录, '_元.json')
}

export function 读会话元(目录) {
  try {
    const j = JSON.parse(readFileSync(元文件(目录), 'utf8'))
    return j && typeof j === 'object' ? j : {}
  } catch {
    return {}
  }
}

export function 写会话元(目录, 元) {
  try {
    mkdirSync(目录, { recursive: true })
    writeFileSync(元文件(目录), JSON.stringify(元, null, 2), 'utf8')
  } catch (e) { 静默(e, '账本-写元') }
}

function 日期(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`
}
