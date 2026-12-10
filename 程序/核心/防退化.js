// 防退化（2026-11-29）
// 起因：11-14 那次「let me let me let me」，思考被翻成中文又喂回去，转了一整天。
// 现在没有翻译插件，那条根上治了；这条是兜底——真转起来，当场掐断。
//
// 判据（照方案）：
//   滑窗内同一整行出现够次数就判；短行多要一次；不靠白名单；只在复读的那一路掐。

/** 一条流上的复读闸。喂进入参，触发就返回真。 */
export class 复读闸 {
  constructor({ 整行阈值 = 3, 窗口 = 9 } = {}) {
    this.整行阈值 = 整行阈值
    this.窗口 = Math.max(窗口, 整行阈值 * 3)
    this.未完成 = ''
    this.行们 = []
    this.触发 = false
    this.触发在第几行 = -1
  }

  /** 喂一段文字，返回是否已经该掐。 */
  喂(片段) {
    if (this.触发) return true
    this.未完成 += String(片段 ?? '')
    const 切 = this.未完成.split('\n')
    this.未完成 = 切.pop() ?? ''
    for (const 行 of 切) this.收一行(行)
    return this.触发
  }

  /** 收尾时把最后那半行也算上（避免最后一行没换行就漏掉）。 */
  收尾() {
    if (this.未完成 !== '' && !this.触发) {
      this.收一行(this.未完成)
      this.未完成 = ''
    }
    return this.触发
  }

  收一行(行) {
    if (this.触发) return
    const 干净 = String(行 ?? '').trim()
    this.行们.push(干净)
    if (this.行们.length > this.窗口 * 2) this.行们.shift()
    if (干净.length === 0) return

    // 短行门槛：四个字以内，要多出现一次才拦
    const 要求 = 干净.length <= 4 ? this.整行阈值 + 1 : this.整行阈值
    const 窗 = this.行们.slice(-this.窗口)
    const 次数 = 窗.filter((x) => x === 干净).length
    if (次数 >= 要求) {
      this.触发 = true
      this.触发在第几行 = this.行们.length - 1
    }
  }

  /** 掐断时该留到哪：把这一行之前的原文还回去（不含复读的那几遍）。 */
  截断(全文) {
    if (!this.触发) return 全文
    const 行们 = String(全文 ?? '').split('\n')
    const 目标 = 行们[this.触发在第几行]
    if (目标 === undefined) return 全文
    // 找到第一次出现的位置，从那里截
    const 第一次 = 行们.findIndex((x) => x.trim() === String(目标).trim())
    if (第一次 < 0) return 全文
    return 行们.slice(0, 第一次).join('\n')
  }
}


/**
 * 思考退化闸（2026-12-03）：按「短片段连续重复」判，不看换行。
 * 判据：尾巴上同一段（2～16 字）连续出现 6 次以上，就认定转起来了。
 */
export class 思考退化闸 {
  constructor({ 重复阈 = 6, 留尾 = 240 } = {}) {
    this.重复阈 = 重复阈
    this.留尾 = 留尾
    this.尾 = ''
    this.触发 = false
  }

  喂(片段) {
    if (this.触发) return true
    this.尾 += String(片段 ?? '')
    if (this.尾.length > this.留尾) this.尾 = this.尾.slice(-this.留尾)
    // 从短到长试：找尾巴以「同一段重复 k 次」收尾
    for (let 长 = 2; 长 <= 16; 长 += 1) {
      const 段 = this.尾.slice(-长)
      if (段.trim() === '') continue
      let 次 = 1
      for (let i = 1; i < this.重复阈; i += 1) {
        const 前 = this.尾.slice(-长 * (i + 1), -长 * i)
        if (前 === 段) 次 += 1
        else break
      }
      if (次 >= this.重复阈) { this.触发 = true; return true }
    }
    return false
  }

  收尾() { return this.触发 }
}
