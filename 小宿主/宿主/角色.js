// 角色管理器（2026-12-23）
// 宿主级单例：角色型子智能体的调度器。
// 跟蜂群（任务型）的区别：角色是长期资产——有角色卡、有落盘的施工记录、可冻结/唤醒。
// 派活时唤醒（没根就建），极简干活，收工后把结果追加进施工记录，派活前读施工尾部给连续性。
// 判断不落角色型：这里只记「活」，不碰主脑的判断/关系/画像。
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { 干活 } from '../../程序/核心/干活.js'
import { 追加施工记录, 读施工尾部, 列施工记录 } from '../../程序/核心/施工记录.js'
import { 读项目简报 } from '../../程序/核心/项目库.js'
import { 召回技能 } from '../../程序/核心/技能.js'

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

/**
 * 删角色的留档标记（2026-12-24）。
 * 为什么要有它：删角色只从内存 Map 里摘掉、目录留着（施工记录是长期资产），
 * 而扫盘恢复认的是「有角色卡的目录」——于是删掉的角色重启后又活了，等于没删。
 * 标记写在库根里；同名重建时擦掉，重建的那个才认得回来。
 */
const 已删标记 = '已删.md'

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

  /**
   * 权限落盘（2026-12-24）。
   * 为什么必须落盘：白名单和允许根以前只活在内存 Map 里——主脑刚把一个角色
   * 收窄成「只能读文件」，宿主一重启，扫盘恢复把它恢复成 null（= 不限制），
   * 收窄悄悄变放宽，而且没人知道。
   * @returns {string} 写不进去时的提醒（给用户看），写成了回空串
   */
  #写权限(条) {
    try {
      writeFileSync(
        join(条.库根, '权限.json'),
        JSON.stringify({ 工具白名单: 条.工具白名单 ?? null, 允许根: 条.允许根 ?? null }, null, 2) + '\n',
        'utf8',
      )
      return ''
    } catch (e) {
      const 提醒 = '（权限没写进盘：' + String(e?.message ?? e) + '；重启后这个角色会恢复成不限制）'
      console.log('[角色] ' + 提醒)
      return 提醒
    }
  }

  /**
   * 读回权限（2026-12-24）：扫盘恢复时用。
   * 没这个文件（老角色）按「不限制」——那是它本来就没被收窄过。
   * 有文件但读不懂也按「不限制」，但必须出声：不能让人以为收窄还在。
   */
  #读权限(库根) {
    const 空 = { 工具白名单: null, 允许根: null }
    const 文件 = join(库根, '权限.json')
    if (!existsSync(文件)) return 空
    try {
      const 配 = JSON.parse(readFileSync(文件, 'utf8'))
      const 整 = (v) => (Array.isArray(v) && v.length > 0 ? v.map(String) : null)
      return { 工具白名单: 整(配?.工具白名单), 允许根: 整(配?.允许根) }
    } catch (e) {
      console.log('[角色] 权限文件读不出来，按「不限制」处理：' + 文件 + '（' + String(e?.message ?? e) + '）')
      return 空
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
    // 同名重建（2026-12-24）：把上一回删角色留的标记擦掉，不然扫盘恢复会跳过它
    try {
      if (existsSync(join(库根, 已删标记))) unlinkSync(join(库根, 已删标记))
    } catch (e) {
      console.log('[角色] 已删标记没擦掉（扫盘恢复可能不认这个角色）：' + (e?.message ?? e))
    }
    const 条 = {
      库根,
      根: null,
      状态: '冻结',
      工具白名单: Array.isArray(参?.工具白名单) && 参.工具白名单.length > 0 ? 参.工具白名单.map(String) : null,
      允许根: Array.isArray(参?.允许根) && 参.允许根.length > 0 ? 参.允许根.map(String) : null,
    }
    this.#角色们.set(名, 条)
    const 提醒 = this.#写权限(条)
    return '建好角色「' + 名 + '」（状态：冻结，派活时自动唤醒）。角色卡：' + join(库根, '角色卡.md') + 提醒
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
   * 扫盘恢复（2026-12-24）：重启后角色还在盘上，但内存 Map 是空的。
   * 为什么必须扫：角色是长期资产（角色卡 + 施工记录落盘），进程一重启就"忘了"它，
   * 那等于角色的积累白费——面板也列不出角色。
   * 为什么只恢复不建根：根（会话 + 插件 + 模型调用）重建代价大，而且派活时本来就会建。
   * 恢复出来的一律是「冻结」状态，等派活或显式复活再起来——别在启动时偷偷把一堆角色跑起来。
   */
  扫盘恢复() {
    if (this.#依赖 === null) return { 恢复: 0, 已有: 0 }
    const 根 = this.#依赖.角色根
    if (!根) return { 恢复: 0, 已有: 0 }
    let 名们 = []
    try {
      名们 = readdirSync(根, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
    } catch { 名们 = [] }
    let 恢复 = 0
    for (const 名 of 名们) {
      if (this.#角色们.has(名)) continue
      const 库根 = join(根, 名)
      // 没有角色卡的目录不算角色（可能是半截的活儿，别认领）
      if (!existsSync(join(库根, '角色卡.md'))) continue
      // 删过的角色不认领（2026-12-24）：目录留档是给人翻的，不是让它自己活回来
      if (existsSync(join(库根, 已删标记))) continue
      // 权限从盘上读回（2026-12-24）：不能再一律置 null——那等于重启就把收窄悄悄放宽
      const 权 = this.#读权限(库根)
      this.#角色们.set(名, {
        库根,
        根: null,
        状态: '冻结',
        工具白名单: 权.工具白名单,
        允许根: 权.允许根,
      })
      恢复 += 1
    }
    if (恢复 > 0) console.log('[角色] 扫盘恢复 ' + 恢复 + ' 个角色')
    return { 恢复, 已有: this.#角色们.size }
  }

  /**
   * 列角色的结构化数据（2026-12-24）：给前端子智能体面板用。
   * 为什么另开一个方法而不是改 列角色()：列角色() 返回的是给模型看的文本（模型读文字），
   * 面板要的是字段（前端读 JSON）。两种消费者两种形状，不互相迁就。
   * 状态只有两个值：冻结 / 启用。启用且根在跑 = 正在干活。
   */
  列角色数据() {
    const 角色们 = []
    for (const [名, r] of this.#角色们) {
      let 页数 = 0
      try { 页数 = 列施工记录(r.库根).length } catch { /* 读不到就当没有 */ }
      角色们.push({
        名,
        状态: String(r.状态 ?? '冻结'),
        施工记录页数: 页数,
        工具白名单: Array.isArray(r.工具白名单) ? [...r.工具白名单] : [],
        允许根: Array.isArray(r.允许根) ? [...r.允许根] : [],
        有角色卡: (() => { try { return existsSync(join(r.库根, '角色卡.md')) } catch { return false } })(),
        库根: r.库根,
      })
    }
    return 角色们
  }

  /**
   * 读某个角色的施工记录页（2026-12-24）：给面板的「施工记录」入口用。
   * @returns {{错:string}|{记录们:Array<{名:string,文件:string,内容:string}>}}
   * 为什么带页码上限：记录是只追加不压缩的（角色要长期积累），一次全读会撑爆响应。
   */
  读角色施工(名, 页数 = 20) {
    const 名净 = 净名(名)
    if (名净 === '') return { 错: '没给角色名' }
    const 条 = this.#角色们.get(名净)
    if (!条) return { 错: '没有这个角色：「' + 名净 + '」' }
    const 上限 = Math.max(1, Math.min(100, Number(页数) || 20))
    const 记录们 = []
    for (const 记 of 列施工记录(条.库根).slice(0, 上限)) {
      let 内容 = ''
      try { 内容 = readFileSync(记.文件, 'utf8') } catch { 内容 = '（读不出来）' }
      记录们.push({ 名: 记.名, 文件: 记.文件, 内容 })
    }
    return { 记录们 }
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
      // 召回技能（2026-12-23 阶段三）：按任务关键词从共享书架捞相关手册，宁缺毋滥。
      const 技能段 = 召回技能(this.#依赖.archiveRoot ?? 条.库根, 任务, 2)
      const 前情 = []
      if (项目上下文 !== '') 前情.push(项目上下文)
      if (技能段 !== '') 前情.push('（书架上有这些相关技能，先读照着做）：\n' + 技能段)
      if (尾部 !== '') 前情.push('（你之前干过这些，接上）：\n' + 尾部)
      const 简报 = 前情.length > 0 ? 前情.join('\n\n') + '\n\n任务：' + 任务 : 任务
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
      // 收工自报候选（2026-12-23 阶段三）：问一句有没有值得写技能的步骤，有就附一行候选落施工记录（原材，主脑审后落库）。
      try {
        const 候选 = await 模.判模型(
          '这活刚干完，判断一下：里面有没有值得沉淀成「技能」的步骤？有就回一行「技能名：一句怎么复现」，没有就回「无」。',
          '活：' + 任务 + '\n结果：' + String(回复).slice(0, 500),
        )
        const 净 = String(候选 ?? '').trim()
        if (净 !== '' && 净 !== '无' && !净.startsWith('无')) 追加施工记录(条.库根, { 任务: '【技能候选】' + 任务, 结果: 净 })
      } catch { /* 问不上不堵活 */ }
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
    // 留「已删」标记（2026-12-24）：不然扫盘恢复会把带角色卡的目录全认回来
    try {
      writeFileSync(
        join(条.库根, 已删标记),
        '> 删于 ' + new Date().toISOString() + '\n\n这个角色被删了，目录留档（施工记录都在）。\n扫盘恢复不会认领它；同名重建会擦掉这个标记。\n',
        'utf8',
      )
    } catch (e) {
      console.log('[角色] 已删标记没写上（重启后它可能被认回来）：' + (e?.message ?? e))
    }
    return '删掉角色「' + 名 + '」（目录留档没物理删，重启也不会自己活回来；再用同名 建角色 会接着老施工记录干）。'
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
    // 改了就得落盘（2026-12-24）：不然这次收窄只活到下次重启
    const 提醒 = this.#写权限(条)
    return '改了「' + 名 + '」的权限（白名单实时生效；允许根下次派活生效）。' + 提醒
  }
}
