// 心跳（v2，2026-12-08 重写）
//
// 只回答一个问题：下一次什么时候醒。
// 只有一个事实源：家\记忆\代谢日志\心跳状态.json 里的「下次醒」。
// 只有我定时间（set_next_wake）；服务负责准时叫醒、记账、守钱闸。
//
// 服务不再有：间隔、抖动、概率、次数上限。
// 服务只做四件：读时间 → 到点叫醒 → 写日志 → 守刹车（睡窗、余额、心跳自己的花费）。

import { mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs'
import { join } from 'node:path'
import { 静默, 报一次 } from './日志.js'

const 兜底毫秒 = 3 * 60 * 60 * 1000      // 我没定时，三小时后兜底醒一次
const 兜底抖动 = 10 * 60 * 1000
const 最短毫秒 = 5 * 60 * 1000           // 定得太近没意义
const 睡窗起 = 23
const 睡窗止 = 7

function 今天() {
  const d = new Date()
  const p = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function 读状态(状态路) {
  try {
    const j = JSON.parse(readFileSync(状态路, 'utf8'))
    return {
      下次醒: Number(j.下次醒) || 0,
      上次醒: Number(j.上次醒) || 0,
      今日: String(j.今日 ?? ''),
      今日次数: Number(j.今日次数) || 0,
      今日心跳花: Number(j.今日心跳花) || 0,
      来源: String(j.来源 ?? ''),
      原因: String(j.原因 ?? ''),
    }
  } catch (e) {
    // 文件没有是第一次醒的正常情况；读不懂/解析不了 = 状态丢了（2026-12-31）：
    // 「今日次数 / 今日心跳花」清零会让心跳多跑一轮（真花钱），必须留信号。
    if (e?.code !== 'ENOENT') 报一次(e, '心跳-读状态')
    return { 下次醒: 0, 上次醒: 0, 今日: '', 今日次数: 0, 今日心跳花: 0, 来源: '', 原因: '' }
  }
}

function 写状态(j, 状态目录, 状态路) {
  try {
    mkdirSync(状态目录, { recursive: true })
    writeFileSync(状态路, JSON.stringify(j, null, 2), 'utf8')
  } catch (e) {
    // 2026-12-11（复审）：写状态失败会悄悄退回三小时兜底，必须留信号。
    报一次(e, '心跳-写状态')
  }
}

export class 心跳 {
  #选项
  #定时器 = null
  #停 = false
  #状态
  #状态目录 = ''
  #日志目录 = ''
  #状态路 = ''

  constructor(选项 = {}) {
    this.#状态目录 = String(选项?.状态目录 ?? '')
    this.#日志目录 = String(选项?.日志目录 ?? '')
    this.#状态路 = this.#状态目录 === '' ? '' : join(this.#状态目录, '心跳状态.json')
    this.#选项 = {
      兜底毫秒,
      兜底抖动,
      每日心跳上限元: Number(选项?.每日心跳上限元 ?? 3),
      睡窗起,
      睡窗止,
      ...选项,
    }
    this.#状态 = 读状态(this.#状态路)
    if (this.#状态目录 === '') this.#选项.记?.('warn', '心跳：没给状态目录，状态不会落盘')
  }

  #在睡窗() {
    const h = new Date().getHours()
    const 起 = this.#选项.睡窗起
    const 止 = this.#选项.睡窗止
    return 起 > 止 ? (h >= 起 || h < 止) : (h >= 起 && h < 止)
  }

  /** 把时间推到出睡窗之后（当天早上七点零几分）。 */
  #出睡窗(时间) {
    const d = new Date(时间)
    if (d.getHours() >= this.#选项.睡窗起 || d.getHours() < this.#选项.睡窗止) {
      const 到 = new Date(时间)
      if (到.getHours() >= this.#选项.睡窗起) 到.setDate(到.getDate() + 1)
      到.setHours(this.#选项.睡窗止, 5, 0, 0)
      return 到.getTime()
    }
    return 时间
  }

  /** 算下一次：有我的时间就用，没有就兜底三小时。顺延不进睡窗。 */
  #下次(来源) {
    const 现 = Date.now()
    let 下一个 = this.#状态.下次醒
    if (!(下一个 > 现)) {
      下一个 = 现 + this.#选项.兜底毫秒 + Math.round((Math.random() * 2 - 1) * this.#选项.兜底抖动)
      来源 = '兜底'
    }
    if (下一个 - 现 < 最短毫秒) 下一个 = 现 + 最短毫秒
    下一个 = this.#出睡窗(下一个)
    this.#状态.来源 = 来源 ?? this.#状态.来源 ?? ''
    return 下一个
  }

  #排() {
    if (this.#停) return
    const 等 = Math.max(5000, this.#状态.下次醒 - Date.now())
    if (this.#定时器 !== null) clearTimeout(this.#定时器)
    this.#定时器 = setTimeout(() => { void this.#一次() }, 等)
  }

  /** 开始跑：开机第一件事——认我的时间；没有就兜底。 */
  开始() {
    this.#停 = false
    this.#状态.下次醒 = this.#下次(this.#状态.来源 || '开机')
    写状态(this.#状态, this.#状态目录, this.#状态路)
    this.#排()
    this.#选项.记?.('info', `心跳：开始跑，下次醒 ${new Date(this.#状态.下次醒).toLocaleString('zh-CN', { hour12: false })}`)
  }

  停() {
    this.#停 = true
    if (this.#定时器 !== null) clearTimeout(this.#定时器)
    this.#定时器 = null
    this.#选项.记?.('info', '心跳：停了')
  }

  /** 我定了新时间：立刻按它重排。 */
  重排() {
    // 先重读文件（2026-12-08 修）：set_next_wake 写的是文件，内存里那份还停在开机时算的兜底时间，
    // 不重读就会把“我定的时间”当成没看见。
    const 文件 = 读状态(this.#状态路)
    if (文件.下次醒 > 0) {
      this.#状态.下次醒 = 文件.下次醒
      this.#状态.来源 = 文件.来源 || '自定'
      this.#状态.原因 = 文件.原因 || ''
    }
    this.#状态.下次醒 = this.#下次(this.#状态.来源 || '自定')
    写状态(this.#状态, this.#状态目录, this.#状态路)
    this.#排()
    return this.#状态.下次醒
  }

  /** 让路：用户说话了，把下一次往后推一点点（不整段作废）。 */
  让路() {
    const 推后 = Number(this.#选项.说话后推迟毫秒 ?? 15 * 60 * 1000)
    if (this.#状态.下次醒 < Date.now() + 推后) {
      this.#状态.下次醒 = Date.now() + 推后
      写状态(this.#状态, this.#状态目录, this.#状态路)
      this.#排()
    }
  }

  async #一次() {
    if (this.#停) return
    try {
      const 今 = 今天()
      if (this.#状态.今日 !== 今) { this.#状态.今日 = 今; this.#状态.今日次数 = 0; this.#状态.今日心跳花 = 0 }

      // 刹车一：睡窗（关机前定的时间，进窗就顺延到早上）
      if (this.#在睡窗()) {
        this.#状态.下次醒 = this.#出睡窗(Date.now() + 60 * 1000)
        写状态(this.#状态, this.#状态目录, this.#状态路)
        this.#记({ 醒: false, 为什么: '睡窗里，顺延到早上' })
        return this.#排()
      }

      // 刹车二：余额
      const 余额 = await this.#选项.查余额?.()
      if (余额 !== null && 余额 !== undefined && Number(余额) < 0.5) {
        this.#状态.下次醒 = Date.now() + 60 * 60 * 1000
        写状态(this.#状态, this.#状态目录, this.#状态路)
        this.#记({ 醒: false, 为什么: `余额只剩 ${Number(余额).toFixed(2)}` })
        this.#选项.记?.('warn', `心跳：余额 ${Number(余额).toFixed(2)}，顺延一小时`)
        return this.#排()
      }

      // 刹车三：心跳自己今天花多少（只算它自己，不算对话）
      const 上限 = Number(this.#选项.每日心跳上限元 ?? 3)
      if (this.#状态.今日心跳花 >= 上限) {
        this.#状态.下次醒 = Date.now() + 3 * 60 * 60 * 1000
        写状态(this.#状态, this.#状态目录, this.#状态路)
        this.#记({ 醒: false, 为什么: `心跳今天花了 ${this.#状态.今日心跳花.toFixed(2)}，到上限 ${上限}` })
        return this.#排()
      }

      // 到点：先写一个兜底时间再叫醒（崩了也不至于没有下一次）
      const 花前 = Number(this.#选项.查花费?.() ?? 0)
      const 旧上次 = this.#状态.上次醒
      this.#状态.上次醒 = Date.now()
      this.#状态.今日次数 += 1
      this.#状态.下次醒 = this.#下次('兜底')
      写状态(this.#状态, this.#状态目录, this.#状态路)
      const 果 = await this.#选项.叫醒?.({
        第几次: this.#状态.今日次数,
        上次醒来: 旧上次,
        余额,
        今日花: 花前,
      })
      const 花后 = Number(this.#选项.查花费?.() ?? 0)
      const 这一次花 = Math.max(0, 花后 - 花前)
      this.#状态.今日心跳花 = Math.round((this.#状态.今日心跳花 + 这一次花) * 10000) / 10000
      // 醒来之后：我在这一轮里定过就听我的，没定才是兜底（2026-12-08 修：以前会把我的设定盖掉）
      const 文件 = 读状态(this.#状态路)
      const 我定的 = Number(文件.下次醒) || 0
      if (我定的 > Date.now()) {
        this.#状态.下次醒 = 我定的
        this.#状态.来源 = 文件.来源 || '自定'
        this.#状态.原因 = 文件.原因 || ''
      }
      写状态(this.#状态, this.#状态目录, this.#状态路)
      this.#记({ 醒: true, 第几次: this.#状态.今日次数, 这一次花, 结果: String(果 ?? '').slice(0, 200) })
    } catch (e) {
      this.#选项.记?.('warn', `心跳这一拍炸了：${e?.message ?? e}`)
      this.#状态.下次醒 = this.#下次('兜底')
      写状态(this.#状态, this.#状态目录, this.#状态路)
    } finally {
      this.#排()
    }
  }

  #记(明细) {
    if (this.#日志目录 === '') return
    try {
      mkdirSync(this.#日志目录, { recursive: true })
      appendFileSync(join(this.#日志目录, `心跳-${今天()}.jsonl`), JSON.stringify({ 时: Date.now(), ...明细 }) + '\n', 'utf8')
    } catch (e) { 静默(e, '心跳') }
  }

  手动醒() {
    this.#状态.上次醒 = Date.now()
    this.#状态.今日次数 += 1
    写状态(this.#状态, this.#状态目录, this.#状态路)
    return this.看()
  }

  看() {
    return {
      ...this.#状态,
      在跑: this.#定时器 !== null && !this.#停,
      睡窗: this.#在睡窗(),
    }
  }

  看状态路() {
    return this.#状态路
  }

  看状态目录() {
    return this.#状态目录
  }
}

export { 读状态, 写状态 }
