// 宿主 · 路由表（2026-12-04）
//
// 网关只做一件事：拿到路径，去表里找处理函数，找到就交给它。
// 每个域自己往表里登记，域与域之间不互相调用。
// 支持前缀：登记('/ui-plugin', 处理, { 前缀: true }) 能接住 /ui-plugin/清单.json。
export class 路由表 {
  #表 = new Map()
  #前缀 = []

  登记(路径, 处理, 选项 = {}) {
    if (typeof 路径 !== 'string' || 路径 === '') throw new Error('路由要有路径')
    if (typeof 处理 !== 'function') throw new Error(`路由 ${路径} 要有处理函数`)
    if (选项?.前缀 === true) {
      if (this.#前缀.some((x) => x.路径 === 路径)) throw new Error(`前缀重复登记：${路径}`)
      this.#前缀.push({ 路径, 处理 })
      this.#前缀.sort((a, b) => b.路径.length - a.路径.length)
      return () => {
        const i = this.#前缀.findIndex((x) => x.路径 === 路径)
        if (i >= 0) this.#前缀.splice(i, 1)
      }
    }
    if (this.#表.has(路径)) throw new Error(`路由重复登记：${路径}`)
    this.#表.set(路径, 处理)
    return () => this.#表.delete(路径)
  }

  /** 精确命中优先；没有就找最长的前缀。 */
  找(路径) {
    const 准 = this.#表.get(路径)
    if (准 !== undefined) return 准
    for (const x of this.#前缀) {
      if (路径 === x.路径 || 路径.startsWith(x.路径 + '/')) return x.处理
    }
    return null
  }

  路径们() {
    return [...this.#表.keys(), ...this.#前缀.map((x) => x.路径 + '/*')].sort()
  }
}
