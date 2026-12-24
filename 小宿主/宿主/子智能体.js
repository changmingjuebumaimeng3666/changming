// 子智能体管理器（2026-12-23）
// 宿主级单例：蜂群（任务型子智能体）的调度器。
// 主脑派一件活（spawn_task 工具）→ 建轻量子根 → 装插件 → 干活 → 拿回结果摘要。
// 为什么不放 程序\核心：要建根、装插件、造模型调用，全是宿主的活，核心零依赖。
// 为什么是单例：依赖由 server.js 注入一次，蜂群插件桥只取这一份、只注册一次。
// 社区主流（2026-12-23 查过）：编排器-工人模式，子代理零上下文只回摘要——
//   OpenAI 的 agent.as_tool()、Claude Code 的 Task 工具、ZCode 的 scheduled_graph 都是这个。
import { 干活 } from '../../程序/核心/干活.js'
import { 追加施工记录 } from '../../程序/核心/施工记录.js'
import { 读项目简报 } from '../../程序/核心/项目库.js'
import { 召回技能 } from '../../程序/核心/技能.js'
import { 转发子事件 } from './子事件.js'
import { 放根 } from '../应用.js'
import { join } from 'node:path'

let 单例 = null

/** 取管理器单例。蜂群插件 apply 时用它注册 spawn_task。 */
export function 取蜂群管理器() {
  if (单例 === null) 单例 = new 蜂群管理器()
  return 单例
}

/** 测试用：清掉单例。 */
export function 重置蜂群管理器() {
  单例 = null
}

class 蜂群管理器 {
  #依赖 = null
  #深度 = 0

  /** server.js 启动时注入：{ 建子根, 装插件, 造模型调用, 读配置, 总用量, 选项 } */
  设家当(依赖) {
    this.#依赖 = 依赖
  }

  /** 蜂群插件 apply 时问：这个根该不该注册 spawn_task。派工中的子根不注册（防无限递归）。 */
  该主根() {
    return this.#深度 === 0
  }

  /**
   * 派一件活：建子根 → 装插件 → 干活 → 回结果摘要。
   * @param {object} 参 { task: string }
   * @param {object} [上下文] 工具上下文（含 环境 / 该停）
   * @returns {Promise<string>} 子代理的收工回复
   */
  async 派工(参 = {}, 上下文 = {}) {
    if (this.#依赖 === null) throw new Error('蜂群没接上：server 没注入依赖')
    const 任务 = String(参?.task ?? '').trim()
    if (任务 === '') return '（没给任务，派不了）'
    const 项目名 = String(参?.项目 ?? '').trim()
    // 简报 = 项目状态 + 相关技能 + 任务（2026-12-23 阶段三：召回改造，替换固定窗口）。
    const 前情 = []
    if (项目名 !== '' && this.#依赖.项目根) {
      const 简报 = 读项目简报(this.#依赖.项目根, 项目名)
      if (简报 !== '') 前情.push(简报)
    }
    const 技能段 = 召回技能(this.#依赖.archiveRoot ?? '', 任务, 2)
    if (技能段 !== '') 前情.push('（书架上有这些相关技能，先读照着做）：\n' + 技能段)
    const 说 = 前情.length > 0 ? 前情.join('\n\n') + '\n\n任务：' + 任务 : 任务
    this.#深度 += 1
    let 子根 = null
    try {
      // 一、建轻量子根：继承主脑环境，只挂 session/tools/models/approval
      子根 = await this.#依赖.建子根(上下文?.环境 ?? null)
      // 二、装插件：适配器（调模型要）+ 工具插件。蜂群 apply 因深度>0 不注册 spawn_task。
      await this.#依赖.装插件(子根)
      // 三、造子根自己的模型调用（取根=子根，钥匙共享主脑）
      const 模 = this.#依赖.造模型调用({ 读配置: this.#依赖.读配置, 取根: () => 子根, 用量: this.#依赖.总用量 })
      const 调模型 = (msgs, tools) => 模.调模型稳(msgs, tools, 4000, () => {})
      const 调模型静 = (msgs, tools) => 模.调模型稳(msgs, tools, 8000, () => {})
      // 四、跑干活（任务闭环 + critic + 改文件必验证）；子代理极简装配、不水合、不天摘要
      const 选项 = { ...this.#依赖.选项, 极简: true, 天摘要: false, 子目标: true }
      const 果 = await 干活(子根, {
        你说: 说,
        附件们: [],
        调模型,
        调模型静,
        判模型: 模.判模型,
        选项,
        log: (级, 文) => console.log('[蜂群] ' + (级 === 'info' ? '' : '[' + 级 + '] ') + 文),
        // 子代理的过程往页面推（2026-12-24）：只推工具事件和步骤，正文不推。
        通知: (e) => 转发子事件(e, 上下文, '蜂群', '子代理'),
        该停: typeof 上下文?.该停 === 'function' ? 上下文.该停 : () => false,
      })
      const 回复 = 果?.回复 ?? '（子代理没回话）'
      // 收工自报候选（2026-12-23 阶段三）：问一句有没有值得写技能的步骤，有就附在回报里给主脑审。
      let 候选附 = ''
      try {
        const 候选 = await 模.判模型(
          '这活刚干完，判断一下：里面有没有值得沉淀成「技能」的步骤？有就回一行「技能名：一句怎么复现」，没有就回「无」。',
          '活：' + 任务 + '\n结果：' + String(回复).slice(0, 500),
        )
        const 净 = String(候选 ?? '').trim()
        if (净 !== '' && 净 !== '无' && !净.startsWith('无')) 候选附 = '\n\n（技能候选：' + 净 + '）'
      } catch { /* 问不上不堵活 */ }
      // 五、收工后记项目施工（原材，不动项目卡状态——那是主脑的活）
      if (项目名 !== '' && this.#依赖.项目根) {
        try { 追加施工记录(join(this.#依赖.项目根, 项目名), { 任务, 结果: 回复 }) } catch { /* 记不上不堵 */ }
      }
      return 回复 + 候选附
    } finally {
      this.#深度 -= 1
      // 用完就放（2026-12-24）：子根是临时工，干完就该收。
      // 以前只把引用丢掉，根上的插件和定时器还活着——派十次活就攒十套常驻。
      try { await 放根(子根) } catch (e) { console.log('[蜂群] 子根没收干净：' + (e?.message ?? e)) }
    }
  }
}
