// 角色管理器（2026-12-23）
// 宿主级单例：角色型子智能体的调度器。
// 跟蜂群（任务型）的区别：角色是长期资产——有角色卡、有落盘的施工记录、可冻结/唤醒。
// 派活时唤醒（没根就建），极简干活，收工后把结果追加进施工记录，派活前读施工尾部给连续性。
// 判断不落角色型：这里只记「活」，不碰主脑的判断/关系/画像。
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { 干活 } from '../../程序/核心/干活.js'
import { 追加施工记录, 读施工尾部, 列施工记录 } from '../../程序/核心/施工记录.js'
import { 读项目简报 } from '../../程序/核心/项目库.js'

let 单例 = null

/** 取角色管理器单例。角色插件 apply 时用它注册工具。 */
export function 取角色管理器() {
  if (单例 === null) 单例 = new 角色管理器()
  return 单例
}

/** 测试用：清掉单例。 */
export function 重置角色管理器() {
  单例 = null
}

/** 角色名归一：去非法文件名字符，留个能当目录名的。 */
function 净名(名) {
  return String(名 ?? '').trim().replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim()
}

class 角色管理器 {
  #依赖 = null
  #角色们 = new Map() // 名 → { 库根, 根, 状态 }
  #深度 = 0

  /** server.js 启动时注入：{ 建角色根, 装插件, 造模型调用, 读配置, 总用量, 选项, 角色根 } */
  设家当(依赖) {
    this.#依赖 = 依赖
  }

  /** 角色插件 apply 时问：这个根该不该注册角色工具。派活中的角色根不注册（防递归）。 */
  该主根() {
    return this.#深度 === 0
  }

  /** 从角色卡正文抠「默认模型：xxx」。没有就空（用主脑默认）。 */
  #读默认模型(库根) {
    try {
      const 文 = readFileSync(join(库根, '角色卡.md'), 'utf8')
      const m = 文.match(/默认模型\s*[:：]\s*([^\s\n]+)/)
      return m ? m[1].trim() : ''
    } catch {
      return ''
    }
  }

  /** 读配置 + 默认模型覆盖：角色卡指定了模型就换 model，钥匙/地址不动。 */
  #造读配置(库根) {
    return () => {
      const 配 = this.#依赖.读配置()
      const 默认模型 = this.#读默认模型(库根)
      if (默认模型 !== '' && 配 && typeof 配 === 'object') return { ...配, model: 默认模型 }
      return 配
    }
  }

  async 建角色(参 = {}) {
    if (this.#依赖 === null) throw new Error('角色管理器没接上：server 没注入依赖')
    const 名 = 净名(参?.名)
    if (名 === '') return '（没给角色名）'
    if (this.#角色们.has(名)) return '（已经有这个角色：「' + 名 + '」）'
    const 库根 = join(this.#依赖.角色根, 名)
    mkdirSync(库根, { recursive: true })
    const 卡文 = String(参?.角色卡 ?? '').trim() || `# ${名}\n职责：${名}\n边界：只干主脑派的活，越界先问。\n汇报：先结论后过程。`
    writeFileSync(join(库根, '角色卡.md'), 卡文 + '\n', 'utf8')
    this.#角色们.set(名, {
      库根,
      根: null,
      状态: '冻结',
      工具白名单: Array.isArray(参?.工具白名单) && 参.工具白名单.length > 0 ? 参.工具白名单.map(String) : null,
      允许根: Array.isArray(参?.允许根) && 参.允许根.length > 0 ? 参.允许根.map(String) : null,
    })
    return '建好角色「' + 名 + '」（状态：冻结，派活时自动唤醒）。角色卡：' + join(库根, '角色卡.md')
  }

  列角色() {
    if (this.#角色们.size === 0) return '（还没有角色。用 建角色 建一个。）'
    const 行 = []
    for (const [名, r] of this.#角色们) {
      const 记 = 列施工记录(r.库根).length
      行.push(`${名}（${r.状态}，施工记录 ${记} 页）`)
    }
    return 行.join('\n')
  }

  /**
   * 派一件活给角色：唤醒（没根就建根+装插件）→ 极简干活 → 追加施工记录。
   * @returns {Promise<string>} 「角色名」回报 + 回复
   */
  async 派角色(参 = {}, 上下文 = {}) {
    if (this.#依赖 === null) throw new Error('角色管理器没接上：server 没注入依赖')
    const 名 = 净名(参?.名)
    const 任务 = String(参?.任务 ?? '').trim()
    if (名 === '') return '（没给角色名）'
    if (任务 === '') return '（没给任务）'
    const 项目名 = String(参?.项目 ?? '').trim()
    const 条 = this.#角色们.get(名)
    if (!条) return '（没有这个角色：「' + 名 + '」。先用 建角色）'
    // 项目上下文（2026-12-23）：派活挂了项目名，就把项目卡抠成一句话塞进任务。
    let 项目上下文 = ''
    if (项目名 !== '' && this.#依赖.项目根) {
      项目上下文 = 读项目简报(this.#依赖.项目根, 项目名)
    }
    this.#深度 += 1
    try {
      // 唤醒：冻结（根空）就建根 + 装插件
      if (条.根 === null) {
        条.根 = await this.#依赖.建角色根(上下文?.环境 ?? null, {
          archiveRoot: join(条.库根, '茅房'),
          角色卡: join(条.库根, '角色卡.md'),
          工具白名单: 条.工具白名单,
          允许根: 条.允许根,
        })
        await this.#依赖.装插件(条.根)
      }
      条.状态 = '启用'
      // 施工尾部给连续性（只取最近 2 页的前 800 字，别把整本账塞进上下文）
      const 尾部 = 读施工尾部(条.库根, 2, 800)
      const 简报 = (项目上下文 !== '' ? 项目上下文 + '\n\n' : '') + (尾部 === '' ? 任务 : `${任务}\n\n（你之前干过这些，接上）：\n${尾部}`)
      // 模型调用：默认模型覆盖由 读配置 这层做
      const 模 = this.#依赖.造模型调用({ 读配置: this.#造读配置(条.库根), 取根: () => 条.根, 用量: this.#依赖.总用量 })
      const 调模型 = (msgs, tools) => 模.调模型稳(msgs, tools, 4000, () => {})
      const 调模型静 = (msgs, tools) => 模.调模型稳(msgs, tools, 8000, () => {})
      const 选项 = { ...this.#依赖.选项, 极简: true, 天摘要: false, 子目标: true, archiveRoot: join(条.库根, '茅房') }
      const 果 = await 干活(条.根, {
        你说: 简报,
        附件们: [],
        调模型,
        调模型静,
        判模型: 模.判模型,
        选项,
        log: (级, 文) => console.log('[角色·' + 名 + '] ' + (级 === 'info' ? '' : '[' + 级 + '] ') + 文),
        通知: null,
        该停: typeof 上下文?.该停 === 'function' ? 上下文.该停 : () => false,
      })
      const 回复 = 果?.回复 ?? '（角色没回话）'
      // 收工后追加施工记录：结果落盘（记不上不堵活）
      try {
        追加施工记录(条.库根, { 任务, 结果: 回复 })
      } catch (e) {
        console.log('[角色] 施工记录没记上：' + (e?.message ?? e))
      }
      // 挂项目：把这次活也记进项目施工（原材，不动项目卡状态——那是主脑的活）
      if (项目名 !== '' && this.#依赖.项目根) {
        try { 追加施工记录(join(this.#依赖.项目根, 项目名), { 任务: '「' + 名 + '」' + 任务, 结果: 回复 }) } catch { /* 记不上不堵 */ }
      }
      return `「${名}」回报：${回复}`
    } finally {
      this.#深度 -= 1
    }
  }

   async 删角色(参 = {}) {
    const 名 = 净名(参?.名)
    const 条 = this.#角色们.get(名)
    if (!条) return '（没有这个角色：「' + 名 + '」）'
    // 删角色是动长期资产：主脑生杀予夺，但要用户点头（2026-12-23）。
    if (typeof this.#依赖.问批准 === 'function') {
      const 答 = await this.#依赖.问批准('删角色「' + 名 + '」？目录会留档（不物理删），施工记录都在。', ['删', '不删'])
      if (答 !== '删') return '（没删「' + 名 + '」）'
    }
    // 冻结 + 移除：目录留档（不物理删），账本和施工记录都在。
    try { 条.根?.heartbeat?.停?.() } catch { /* 没心跳就算了 */ }
    条.根 = null
    this.#角色们.delete(名)
    return '删掉角色「' + 名 + '」（目录留档没物理删；再用同名 建角色 会接着老施工记录干）。'
  }

  /** 冻结：释放根（丢表层），施工记录落盘都在。下次派活/复活重建根。 */
  冻结(参 = {}) {
    const 名 = 净名(参?.名)
    const 条 = this.#角色们.get(名)
    if (!条) return '（没有这个角色：「' + 名 + '」）'
    if (条.状态 === '冻结' && 条.根 === null) return '（「' + 名 + '」本来就是冻结的）'
    try { 条.根?.heartbeat?.停?.() } catch { /* 没心跳就算了 */ }
    条.根 = null
    条.状态 = '冻结'
    return '冻结角色「' + 名 + '」（根释放，施工记录都在；复活或派活会重建）。'
  }

  /** 复活：标记启用。根仍是空，派活时建根 + 读施工尾部接上下文。 */
  复活(参 = {}) {
    const 名 = 净名(参?.名)
    const 条 = this.#角色们.get(名)
    if (!条) return '（没有这个角色：「' + 名 + '」）'
    条.状态 = '启用'
    return '复活角色「' + 名 + '」（派活时重建根，施工尾部会接上）。'
  }

  /** 授权：改角色暴露面（工具白名单）+ 允许根。白名单实时生效，允许根下次派活生效。 */
  授权(参 = {}) {
    const 名 = 净名(参?.名)
    const 条 = this.#角色们.get(名)
    if (!条) return '（没有这个角色：「' + 名 + '」）'
    if (参?.工具白名单 !== undefined) {
      条.工具白名单 = Array.isArray(参.工具白名单) && 参.工具白名单.length > 0 ? 参.工具白名单.map(String) : null
      if (条.根) 条.根.tools.设白名单(条.工具白名单)
    }
    if (参?.允许根 !== undefined) {
      条.允许根 = Array.isArray(参.允许根) && 参.允许根.length > 0 ? 参.允许根.map(String) : null
    }
    return '改了「' + 名 + '」的权限（白名单实时生效；允许根下次派活生效）。'
  }
}
