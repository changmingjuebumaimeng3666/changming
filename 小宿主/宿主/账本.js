// 宿主 · 账本（2026-12-04 从 server.js 抽出来）
//
// 账本是唯一真相：事件全留，表层只是视图。这个模块只管「写进文件 / 从文件回放 / 换会话」，
// 不判断业务，也不碰模型。
import { readFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { 静默, 报一次 } from '../../程序/核心/日志.js'
import { 原子写, 追加并落盘 } from '../../程序/核心/落盘.js'

export class 账本库 {
  /**
   * @param {string} 目录 会话目录
   * @param {string} [会话号] 指定会话（2027-01-01）。
   *   不给就按老规矩：接着上次那个，没有就 kernel-<日期>。
   *   给了就用它那份——批处理里每条任务一本账，上下文互不相见。
   */
  constructor(目录, 会话号 = '') {
    this.目录 = 目录
    const 号 = String(会话号 ?? '').trim()
    this.文件 = 号 !== '' ? join(目录, 号 + '.jsonl') : this.#定会话()
    this.已写 = 0
    // 回放时看见的毛病（2026-12-12）：以前坏行直接跳过、一句不吭，
    // 后面每一条的编号就整体错位，压缩的 replace 找不到目标，那个会话再也压不动。
    // 现在数出来、喊一声，体检面板和日志里都看得见。
    this.坏行 = 0
    this.错位 = 0
    this.#上锁()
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

  /**
   * 单实例锁（2026-12-12）：两个进程往同一本账本追加，写出来的行会互相踩。
   * 只提醒、不拦人——本机单人用，多半是看门进程拉起时旧进程还没退干净。
   */
  #上锁() {
    const 锁 = join(this.目录, '_锁.json')
    try {
      mkdirSync(this.目录, { recursive: true })
      let 旧 = null
      try { 旧 = JSON.parse(readFileSync(锁, 'utf8')) } catch (e) { 旧 = null }
      const 旧pid = Number(旧?.pid ?? 0)
      if (旧pid > 0 && 旧pid !== process.pid) {
        let 活着 = false
        try { process.kill(旧pid, 0); 活着 = true } catch (e) { 活着 = false }
        if (活着) {
          报一次(new Error(`账本目录正被另一个进程（pid ${旧pid}）占用，两个进程同时写会互相踩`), '账本-单实例锁')
          return
        }
      }
      原子写(锁, JSON.stringify({ pid: process.pid, 起: new Date().toISOString(), 接管: 旧pid > 0 }))
      this.锁 = 锁
    } catch (e) { 静默(e, '账本-单实例锁') }
  }

  当前文件() {
    return this.文件
  }

  /** 追加没写过的事件。返回这次写了几条。写不进去照旧抛错，不闷声吞。 */
  存(会话) {
    mkdirSync(this.目录, { recursive: true })
    const 全部 = 会话.allEvents()
    if (全部.length <= this.已写) return 0
    const 新 = 全部.slice(this.已写).map((e) => JSON.stringify(e)).join('\n') + '\n'
    // 追加 + fsync（2026-12-12）：写完真的落到盘上再往下走，
    // 断电/崩溃之后不会丢掉「已经记过账」的那几条。
    追加并落盘(this.文件, 新)
    const 条数 = 全部.length - this.已写
    this.已写 = 全部.length
    return 条数
  }

  /** 从文件回放：每行一条事件，带上当时的表层操作。 */
  灌(会话) {
    if (!existsSync(this.文件)) return 0
    let 行号 = 0
    for (const line of readFileSync(this.文件, 'utf8').split('\n')) {
      行号 += 1
      const s = line.trim()
      if (s === '') continue
      let e = null
      try {
        e = JSON.parse(s)
      } catch (err) {
        // 坏行不再闷声跳（2026-12-12）：数一条、喊一声，文件里第几行也写清楚。
        this.坏行 += 1
        报一次(new Error(`${this.文件} 第 ${行号} 行读不懂，已跳过`), '账本-坏行')
        continue
      }
      // 按账本里原来的编号落（2026-12-12）：账本缺了行（坏行、或者被手动剪掉一段），
      // 不按原编号落的话后面每一条都会整体错位，压缩的 replace 就再也找不到目标。
      try {
        会话.append(e.type, e.data, { time: e.time, surfaceOp: e.surfaceOp, seq: Number(e.seq) })
      } catch (err) {
        // 表层操作对不上（区间已经被剪掉、或者编号撞了）：事件不能丢，
        // 退一步只追加、不改表层，并且记一笔让人看得见。
        this.错位 += 1
        报一次(err, '账本-表层错位')
        try {
          会话.append(e.type, e.data, { time: e.time, seq: Number(e.seq) })
        } catch (err2) {
          this.坏行 += 1
          报一次(err2, '账本-回放失败')
        }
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
      原子写(join(this.目录, '_当前.json'), JSON.stringify({ 号 }))
    } catch (e) { 静默(e, '账本-换会话') }
  }
}

/**
 * 挑开机用哪个会话号（2027-01-01 修）。
 *
 * 以前默认是 kernel-<今天>：宿主每次重启都新开一本空账，老会话冷落在旁边。
 * 毛病是看得见的——侧栏的「对话/记忆」数的是当前会话，当前会话是空的，
 * 于是永远是 0，而记忆页里老会话的账本几千条摆在那儿，两边对不上。
 * 现在：指定了就用指定的（批处理、演练），没指定就回到上次那个。
 *
 * @param {{指定?: string, 上次?: string|null, 上次有账本?: boolean, 今天?: string}} 选
 * @returns {string} 会话号
 */
export function 挑会话号({ 指定 = '', 上次 = null, 上次有账本 = false, 今天 = '' } = {}) {
  const 定 = String(指定 ?? '').trim()
  if (定 !== '') return 定.replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 80)
  const 上 = String(上次 ?? '').trim()
  if (上 !== '' && 上次有账本 === true) return 上
  return `kernel-${今天}`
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
    原子写(元文件(目录), JSON.stringify(元, null, 2))
  } catch (e) { 静默(e, '账本-写元') }
}

function 日期(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`
}
