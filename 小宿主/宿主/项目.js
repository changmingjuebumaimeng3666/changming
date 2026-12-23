// 项目管理器（2026-12-23）
// 宿主级单例：项目库的调度器。项目插件 apply 时用它注册工具。
// 项目卡是主脑写的单一真值，角色只读——所以项目工具只挂在主根（该主根()），子根不注册。
import { 项目根 as 推项目根, 建项目 as 建, 列项目 as 列, 读项目卡 as 读卡, 记进度 as 记, 读项目简报 as 简报 } from '../../程序/核心/项目库.js'

let 单例 = null

/** 取项目管理器单例。项目插件 apply 时用它注册工具。 */
export function 取项目管理器() {
  if (单例 === null) 单例 = new 项目管理器()
  return 单例
}

/** 测试用：清掉单例。 */
export function 重置项目管理器() {
  单例 = null
}

class 项目管理器 {
  #依赖 = null
  #深度 = 0

  /** server.js 启动时注入：{ 项目根 } */
  设家当(依赖) {
    this.#依赖 = 依赖
  }

  /** 派活中的子根不注册项目工具（项目卡是主脑写的）。 */
  该主根() {
    return this.#深度 === 0
  }

  #根() {
    if (this.#依赖 === null) throw new Error('项目管理器没接上：server 没注入依赖')
    return this.#依赖.项目根
  }

  建项目(参 = {}) {
    const r = 建(this.#根(), 参)
    return r.错 ?? r.好
  }

  列项目() {
    const r = 列(this.#根())
    return r.错 ?? r.好
  }

  读项目卡(参 = {}) {
    const r = 读卡(this.#根(), 参?.名)
    return r.错 ?? r.好
  }

  记进度(参 = {}) {
    const r = 记(this.#根(), 参)
    return r.错 ?? r.好
  }

  /** 派活挂项目名：把项目卡抠成一句话，给角色/蜂群当上下文。 */
  项目简报(名) {
    return 简报(this.#根(), 名)
  }
}
