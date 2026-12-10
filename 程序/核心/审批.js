// 审批（2026-11-30）
//
// 照 DSH 那套的形状做的，但它不依赖 Cordis：核心保持框架无关，宿主包一层挂到根上。
//
// 四样东西跟它对齐：
//   1. 一个根上的服务 —— 谁都能问，不是挂在工具上的钩子。
//   2. 四种结果 —— 允许一次 / 拒绝 / 取消 / 无人应答。后两种分开，绝不默认放行。
//   3. 会话级策略 —— 「问」或「从不」。从不就是不问直接拒。
//   4. 没人应答就失败关闭 —— 不留后门。
//
// 另外：批准只管这一次（allowed-once），策略切换记进账本，可回放，但不进模型看到的对话。

/** 四种结果。 */
export const 结果 = Object.freeze({
  允许一次: '允许一次',
  拒绝: '拒绝',
  取消: '取消',
  无人应答: '无人应答',
})

/** 会话策略。 */
export const 策略 = Object.freeze({
  问: '问',
  从不: '从不',
})

export class 审批服务 {
  /** 当前策略，默认「问」。 */
  #策略 = 策略.问
  /** 应答方：把问题送到人眼前，回一个 Promise<boolean>。没人接就是 null。 */
  #应答方 = null
  /** 记账：把「问过什么、答了什么」写进账本。 */
  #记 = () => {}
  /** 超时：超了算无人应答。 */
  #超时毫秒 = 120000

  设策略(值) {
    this.#策略 = 值 === 策略.从不 ? 策略.从不 : 策略.问
    return this.#策略
  }

  看策略() {
    return this.#策略
  }

  设应答方(方) {
    this.#应答方 = typeof 方 === 'function' ? 方 : null
  }

  有应答方() {
    return this.#应答方 !== null
  }

  设日志(记) {
    if (typeof 记 === 'function') this.#记 = 记
  }

  设超时(毫秒) {
    const n = Number(毫秒)
    if (Number.isFinite(n) && n > 0) this.#超时毫秒 = n
  }

  /**
   * 问一次。
   * @param {object} 请求 { 工具, 路径们, 原因 }
   * @returns {Promise<string>} 结果之一
   */
  async 问(请求) {
    const 工具 = String(请求?.工具 ?? '')
    const 路径们 = Array.isArray(请求?.路径们) ? 请求.路径们 : []
    const 原因 = String(请求?.原因 ?? '')

    // 策略是不问：直接拒，而且不打扰人
    if (this.#策略 === 策略.从不) {
      this.#记('info', '审批：策略是不问，直接拒', { 工具, 原因 })
      return 结果.拒绝
    }
    // 没人应答：失败关闭
    if (this.#应答方 === null) {
      this.#记('warn', '审批：没人应答，按拒绝处理', { 工具, 原因 })
      return 结果.无人应答
    }

    let 答
    let 超时器
    try {
      答 = await Promise.race([
        Promise.resolve(this.#应答方({ 工具, 路径们, 原因, 超时毫秒: this.#超时毫秒 })),
        new Promise((决) => { 超时器 = setTimeout(() => 决('超时'), this.#超时毫秒) }),
      ])
    } catch (e) {
      this.#记('warn', '审批：应答方出错', { 工具, 错误: String(e?.message ?? e) })
      return 结果.无人应答
    } finally {
      if (超时器 !== undefined) clearTimeout(超时器)
    }

    if (答 === '超时') {
      this.#记('warn', '审批：等太久没人点', { 工具, 超时毫秒: this.#超时毫秒 })
      return 结果.取消
    }
    if (答 === true) {
      this.#记('info', '审批：老大点了允许（只管这一次）', { 工具, 路径们 })
      return 结果.允许一次
    }
    if (答 === '无人应答') {
      this.#记('warn', '审批：应答方说没人可问', { 工具 })
      return 结果.无人应答
    }
    if (答 === '取消') {
      this.#记('info', '审批：老大取消了', { 工具 })
      return 结果.取消
    }
    this.#记('info', '审批：老大拒了', { 工具, 路径们 })
    return 结果.拒绝
  }
}

export default 审批服务
