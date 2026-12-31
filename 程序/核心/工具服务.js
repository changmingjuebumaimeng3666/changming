// 工具服务（2026-11-30）
//
// 为什么要有这个文件：以前工具是一张模块级的 Map，跟 Cordis 根没有关系，
// 插件注不进来。现在把它做成根上的一个服务——谁都能往同一个地方注册，
// 声明和用法都从这儿出，而且**按名字排序**，装插件重启也只变一次前缀。
//
// 这一层管四件事：注册、声明（排序）、用法（排序）、执行（校验/超时/分类）。
// 注意：这里**不依赖 Cordis**。核心保持框架无关，宿主（小宿主\应用.js）把它包成一个服务挂到根上。

import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { 静默 } from './日志.js'

/** 参数不对：跟执行出错分开，一眼看得出是「我写错了」还是「它跑砸了」。 */
class 参数错 extends Error {
  constructor(说) {
    super(说)
    this.name = '参数错'
  }
}

/** 按工具声明的 parameters 校验一遍。只做最要紧的几样：必填、类型、字符串非空。 */
export function 校验参数(定义, 参数) {
  const 规格 = 定义?.function?.parameters ?? {}
  const 属性 = 规格.properties ?? {}
  const 必填 = Array.isArray(规格.required) ? 规格.required : []
  for (const 名 of 必填) {
    if (参数[名] === undefined || 参数[名] === null) throw new 参数错(`缺参数 ${名}`)
  }
  for (const [名, 值] of Object.entries(参数)) {
    if (值 === undefined || 值 === null) continue
    const 类型 = 属性[名]?.type
    if (类型 === undefined) continue
    if (类型 === 'string') {
      if (typeof 值 !== 'string') throw new 参数错(`参数 ${名} 该是字符串，给的是 ${typeof 值}`)
      if (必填.includes(名) && 值.trim() === '') throw new 参数错(`参数 ${名} 不能是空的`)
    } else if (类型 === 'number') {
      if (typeof 值 !== 'number' || Number.isNaN(值)) throw new 参数错(`参数 ${名} 该是数字，给的是 ${typeof 值}`)
    } else if (类型 === 'boolean') {
      if (typeof 值 !== 'boolean') throw new 参数错(`参数 ${名} 该是 true/false，给的是 ${typeof 值}`)
    }
  }
}

/** 错误分类：被规则拦住的、参数写错的、执行砸了的，分三种说。 */
export function 分类(error) {
  const 话 = String(error?.message ?? error)
  if (error instanceof 参数错) return '参数错了：' + 话
  if (/不在工作区|越界|地盘外|被规则挡|路径不在/.test(话)) return '被拦住了：' + 话
  if (/ENOENT|找不到|不存在/.test(话)) return '找不到：' + 话
  return '执行出错：' + 话
}

export class ToolService {
  /** name → { 定义, 执行, 用法, 超时 } */
  #表 = new Map()
  /** 记录日志用的钩子，建根时接上；没接就吞掉。 */
  #记 = () => {}
  /** 守门钩子：执行前问一句「这次许不许」。没接就一律放行。 */
  #守 = null
  /** 变更监听（2026-12-02，照 DSH 的 tools/change）：装/卸工具时通知一次。 */
  #听 = new Set()
  /** 变更计数：每次装或卸 +1，缓存和面板靠它判断「有没有变」。 */
  #版 = 0
  /**
   * 超长输出的落盘目录（2026-12-02 照 DSH）。
   * DSH 的做法是「截到尾、全文落盘、路径报给模型」，而且只在出口截一次。
   * 没设目录就不截（本地测试时用），生产由宿主设成地盘下的 .工具输出。
   */
  #落盘 = ''
  /** 环境（2026-12-22）：执行工具时跟着上下文交下去，工具各读各的环境。 */
#环境 = null
  // 检查点实例（2026-12-31）：跟环境一个路子——每根可各有一份。
  // 以前检查点是模块级单例，根是建库那一刻的快照；现在根跟当前环境走（见 检查点.js 的 根集合）。
  #检查点 = null
  /** 工具白名单（2026-12-23）：角色型的工具暴露面。null = 全部放行；非 null 时只有名单里的工具可见、可调。 */
  #白名单 = null

  设落盘(目录) {
    this.#落盘 = String(目录 ?? '')
  }

  /** 超长：落盘 + 只留尾巴 + 把路径带回去。口径照 DSH：按字节算，64 KB 一超就落盘。 */
  #收口(名, 文本) {
    const 上限字节 = 64 * 1024          // DSH: maxOutputBytes 默认 64000 字节
    const 落盘上限 = 64 * 1024 * 1024   // DSH: maxSpillBytes 默认 64 MB
    if (this.#落盘 === '' || Buffer.byteLength(文本, 'utf8') <= 上限字节) return 文本
    try {
      mkdirSync(this.#落盘, { recursive: true })
      const 秒 = new Date().toISOString().replace(/[:.]/g, '-')
      const 文件 = join(this.#落盘, `${秒}-${名}.txt`)
      // 全文写盘；超过落盘上限就只留尾巴那一截，别把盘写爆
      const 要写 = Buffer.byteLength(文本, 'utf8') > 落盘上限 ? 文本.slice(-Math.floor(落盘上限 / 3)) : 文本
      writeFileSync(文件, 要写, 'utf8')
      // 内存里只留尾巴（按字符折算，约等于 8 KB 的样子）
      return 文本.slice(-8000) + `\n[只给了末尾八千字；全文在：${文件}]`
    } catch (e) {
      return 文本 // 落盘失败就原样给，宁可长也别丢
    }
  }

  设日志(记) {
    if (typeof 记 === 'function') this.#记 = 记
  }

  /**
   * 接一个守门函数 (工具名, 参数) => true | 字符串（字符串就是拒绝理由）。
   * 宿主用它做「越界要点头」（2026-11-30）。
   */
  设守门(守) {
    this.#守 = typeof 守 === 'function' ? 守 : null
  }

设环境(环) {
    this.#环境 = 环
  }
  /** 设检查点实例（2026-12-31）：每根一份时，工具从上下文里拿自己那一份。 */
  设检查点(实例) {
    this.#检查点 = 实例
  }

  /** 设工具白名单：只影响「暴露面」（声明/用法/名字表/执行），注册照旧，运行时改白名单不用重装插件。 */
  设白名单(名单) {
    this.#白名单 = Array.isArray(名单) ? new Set(名单.map(String)) : null
  }

  /** 这个工具在不在当前暴露面里。 */
  #见(名) {
    return this.#白名单 === null || this.#白名单.has(String(名))
  }

  有守门() {
    return this.#守 !== null
  }

  /**
   * 注册一个工具。
   * @param {object} 定义 { name, description, parameters } —— 进请求的 tools 字段
   * @param {function} 执行 (参数) => string | Promise<string>
   * @param {object} [选项] { 用法, 超时 }
   * @returns {function} 撤销函数
   */
  注册(定义, 执行, 选项 = {}) {
    const 名 = String(定义?.name ?? '')
    if (名 === '') throw new Error('工具必须有 name')
    if (typeof 执行 !== 'function') throw new Error('工具必须有执行函数')
    if (this.#表.has(名)) throw new Error(`工具重名了：${名}`)
    const 项 = {
      定义: { type: 'function', function: 定义 },
      执行,
      用法: String(选项.用法 ?? ''),
      超时: Math.max(1000, Number(选项.超时) || 15000),
    }
    this.#表.set(名, 项)
    this.#通知('装', 名)
    return () => this.注销(名)
  }

  注销(名) {
    const 删了 = this.#表.delete(String(名))
    if (删了) this.#通知('卸', String(名))
    return 删了
  }

  /** 接一个变更监听：装/卸工具时回调 (动作, 名字, 版本)。返回撤销函数。 */
  监听(fn) {
    if (typeof fn !== 'function') return () => {}
    this.#听.add(fn)
    return () => this.#听.delete(fn)
  }

  /** 当前版本号：装/卸一次 +1。 */
  版本() {
    return this.#版
  }

  #通知(动作, 名) {
    this.#版 += 1
    for (const f of this.#听) {
      try { f(动作, 名, this.#版) } catch (e) { 静默(e, '工具服务') }
    }
  }

  有(名) {
    return this.#表.has(String(名)) && this.#见(名)
  }

  名字表() {
    return [...this.#表.keys()].filter((名) => this.#见(名))
  }

  /** 给模型看的工具声明。**按名字排序**，谁先注册都一样，前缀才稳。 */
  声明() {
    return [...this.#表.keys()]
      .filter((名) => this.#见(名))
      .sort()
      .map((名) => this.#表.get(名).定义)
  }

  /** 用法表：名字 → 一句用法，给界面显示用。 */
  用法表() {
    const 出 = {}
    for (const 名 of this.#表.keys()) {
      if (!this.#见(名)) continue
      const 用 = this.#表.get(名).用法
      if (用 !== '') 出[名] = 用
    }
    return 出
  }

  /** 工具用法：一条一句「用哪个、别用什么」，同样按名字排序。 */
  用法() {
    const 行 = ['【工具用法】']
    for (const 名 of [...this.#表.keys()].sort()) {
      if (!this.#见(名)) continue
      const 用法 = this.#表.get(名).用法
      if (用法 !== '') 行.push('· ' + 用法)
    }
    return 行.join('\n')
  }

  /**
   * 执行一次工具调用。异步；出错也返回文本，不抛。
   * @param {object} [上下文] { 已批准, 该停, 进度 }
   *   该停：() => boolean，用户按了停止。长命令的工具靠它提前收手（2026-12-22）。
   *   进度：(事件) => void，长命令的工具靠它往页面推进度。
   */
  async 执行(名字, 参数, 上下文 = {}) {
    const 名 = String(名字)
    const 项 = this.#表.get(名)
    if (项 === undefined) return `没有这个工具：${名字}（可用的有：${this.名字表().sort().join('、')}）`
    if (!this.#见(名)) return `这个工具不在白名单里：${名字}（白名单：${[...(this.#白名单 ?? [])].sort().join('、')}）`

    let 参数对象
    try {
      参数对象 = typeof 参数 === 'string' ? JSON.parse(参数 || '{}') : (参数 ?? {})
    } catch {
      return '参数错了：参数不是合法的 JSON'
    }
    try {
      校验参数(项.定义, 参数对象)
    } catch (error) {
      this.#记('warn', '工具参数错', { 工具: 名, 错误: error.message })
      return 分类(error)
    }

    // 守门：越界要点头。拒了就当场退，不进工具实现。
    // 2026-12-13：批准之后守门会交回「已批准哪几条路径」；这份凭据跟着这次调用走进工具，
    // 免得下层（工作台）不知道刚批过、又拦一次、再问一遍。
    let 已批准 = []
    if (this.#守 !== null) {
      let 判
      try {
        判 = await this.#守(名, 参数对象)
      } catch (e) {
        return '守门出错了：' + String(e?.message ?? e)
      }
      if (判 !== true) {
        if (判 !== null && typeof 判 === 'object' && 判.放行 === true) {
          已批准 = Array.isArray(判.已批准) ? 判.已批准.filter((项) => typeof 项 === 'string' && 项 !== '') : []
        } else {
          this.#记('warn', '工具被拦', { 工具: 名, 理由: String(判).slice(0, 120) })
          return String(判)
        }
      }
    }

    try {
      this.#记('info', '工具调用', { 工具: 名, 参数: JSON.stringify(参数对象).slice(0, 120) })
      // 超时：对异步工具真能杀；同步工具阻塞时计时器跑不了，靠它们自带的上限兜着。
      // 定时器用完就撤（2026-12-13）：以前撒手不管，run_command 的超时是 620 秒——
      // 每调一次工具就留一个挂十分钟的定时器，进程退不出去（回归测试会挂住）。
      let 闹钟 = null
      const 限时 = new Promise((_, 拒) => { 闹钟 = setTimeout(() => 拒(new Error('超时')), 项.超时) })
      限时.catch(() => {})
      try {
        const 原始 = await Promise.race([项.执行(参数对象, { ...上下文, 已批准, 环境: this.#环境 ?? 上下文?.环境, 检查点: this.#检查点 ?? 上下文?.检查点 }), 限时])
        // 结构化结果（2026-12-24）：MCP 截图这类工具回 { 文本, 图们 }。
        // 文本照旧返回；图们走上下文.收图 交给内核记账/推界面，没接就退回文本标记。
        let 果 = ''
        let 图们 = []
        if (原始 !== null && typeof 原始 === 'object' && typeof 原始.文本 === 'string') {
          果 = 原始.文本
          图们 = Array.isArray(原始.图们) ? 原始.图们.filter((g) => g && g.type === 'image' && typeof g.path === 'string') : []
        } else {
          果 = String(原始)
        }
        if (图们.length > 0) {
          const 收图 = 上下文?.收图
          if (typeof 收图 === 'function') {
            try { 收图(图们) } catch (e) { 静默(e, '工具服务') }
          } else {
            果 = (果 === '' ? '' : 果 + '\n') + 图们.map((g) => '[图片：' + g.path + ']').join('\n')
          }
        }
        return this.#收口(名, 果)
      } finally {
        if (闹钟 !== null) clearTimeout(闹钟)
      }
    } catch (error) {
      if (String(error?.message) === '超时') {
        this.#记('warn', '工具超时', { 工具: 名, 毫秒: 项.超时 })
        return `超时了：这个工具超过 ${Math.round(项.超时 / 1000)} 秒还没回话，已经放下。换个快点的法子，或者把范围缩小。`
      }
      this.#记('warn', '工具出错', { 工具: 名, 错误: error?.message ?? String(error) })
      return 分类(error)
    }
  }
}

export default ToolService
