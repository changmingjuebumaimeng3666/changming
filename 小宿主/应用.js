// 小宿主的根（2026-11-29）
// 一个 Cordis 上下文装所有要用的东西：谁用谁从 ctx 上拿，不用知道它在哪个文件。
// 服务名一律英文——中文名挂上去取不到（试过）。
//
// 两种身份：
//   内核服务（session / memory / compaction / hydrate）—— 承重墙，焊死在根上，少一样内核拒绝启动。
//   插件（以后）—— 家具，可挂可卸，坏了搬走就是。

import { Context, Service } from '@deepseek-ai/cordis'
import { readFileSync } from 'node:fs'
import { 原生会话 } from '../程序/核心/会话.js'
import { 查完整性漂移, 代码目录们 } from '../程序/核心/完整性.js'
import { 静默统计, 静默 } from '../程序/核心/日志.js'
import { 压一轮 } from '../程序/核心/压缩.js'
import { 折叠一轮 } from '../程序/核心/折叠.js'
import { readJudgments, appendJudgments } from '../程序/dsh-study/lib/判断库.js'
import { hydratePersona } from '../程序/dsh-study/lib/人格.js'
import { 读画像两份 } from '../程序/核心/画像.js'
import { 设家, 设允许根, 设地盘, 设自留地, 设人格目录, 设后台服务, 设基础额外根, 看允许根们 } from '../程序/核心/工具.js'
import { 设命令行程序, 设沙箱, 设问审批, 设审计路, 设代码根 } from '../程序/核心/工作台.js'
import { 求审计路 } from '../程序/核心/审计.js'
import { ToolService } from '../程序/核心/工具服务.js'
import { 审批服务 } from '../程序/核心/审批.js'
import { 做守门 } from '../程序/核心/守门.js'
import { 设可写根, 设只读 } from '../程序/核心/可写根.js'
import { 环境 } from '../程序/核心/环境.js'
import { 设问答 } from '../程序/核心/问答.js'
import { 读模型配置, 写模型配置, 抹掉钥匙, 测接口 } from '../程序/核心/模型配置.js'
import { searchArchive } from '../程序/dsh-metabolism/recall.js'
import { cleanHits, pickWorth, renderPicked } from '../程序/dsh-metabolism/水合.js'

/** 会话服务：把原生会话包一层，挂成 ctx.session。 */
export class SessionService extends Service {
  constructor(ctx, options = {}) {
    super(ctx, 'session')
    this.原生 = new 原生会话(options.id)
  }
  get id() { return this.原生.id }
  get seq() { return this.原生.seq }
  get surface() { return this.原生.surface }
  append(type, data, opts) { return this.原生.append(type, data, opts) }
  eventAt(seq) { return this.原生.eventAt(seq) }
  requestHeader() { return this.原生.requestHeader() }
  setHeader(h) { return this.原生.setHeader(h) }
  toolHistory() { return this.原生.toolHistory() }
  allEvents() { return this.原生.allEvents() }
  surfaceEvents() { return this.原生.surfaceEvents() }
}

/** 记忆服务：判断库的读写。 */
export class MemoryService extends Service {
  constructor(ctx, options = {}) {
    super(ctx, 'memory')
    this.archiveRoot = options.archiveRoot ?? ''
  }
  读判断(条件 = {}) { return readJudgments(this.archiveRoot, 条件) }
  加判断(条目) { return appendJudgments(this.archiveRoot, 条目) }
}

/** 压缩服务：对话压缩、工具结果掐中段、折叠。 */
export class CompactionService extends Service {
  constructor(ctx, options = {}) {
    super(ctx, 'compaction')
    this.选项 = options
  }
   压对话(session, options, log, callModel, 审稿) { return 压一轮(session, options ?? this.选项, log, callModel, 审稿) }
  折叠(session, options, log, callModel) { return 折叠一轮(session, { ...this.选项, ...(options ?? {}) }, log, callModel) }
}

/** 人格服务（2026-12-05）：宪法、画像、人格水合，都从这儿出。 */
export class PersonaService extends Service {
  constructor(ctx, options = {}) {
    super(ctx, 'persona')
    this.archiveRoot = options.archiveRoot ?? ''
    // 角色型（2026-12-23）：有角色卡就只读角色卡，不读主脑的宪法/画像。
    this.角色卡 = typeof options.角色卡 === 'string' ? options.角色卡 : ''
  }
  /** 读宪法与画像（带封顶）。服务没建好时调用方自己兜底。 */
  读画像(log) {
    if (this.角色卡 !== '') {
      try {
        const 文 = readFileSync(this.角色卡, 'utf8').trim()
        return { 宪法: '', 其余: 文 }
      } catch (e) {
        静默(e, '应用-角色卡')
        return { 宪法: '', 其余: '（角色卡读不到：' + this.角色卡 + '）' }
      }
    }
    return 读画像两份(this.archiveRoot, log)
  }
  /** 人格水合：从判断库里挑这轮相关的。 */
  水合(session, options, log, judge) {
    return hydratePersona(session, { archiveRoot: this.archiveRoot, personaHydrate: true, ...(options ?? {}) }, log, judge)
  }
}

/** 水合服务：人格水合 + 原文水合。 */
export class HydrateService extends Service {
  constructor(ctx, options = {}) {
    super(ctx, 'hydrate')
    this.archiveRoot = options.archiveRoot ?? ''
  }
  人格(session, options, log, judge) {
    return hydratePersona(session, { archiveRoot: this.archiveRoot, personaHydrate: true, ...(options ?? {}) }, log, judge)
  }
  async 原文(你说, judge, log) {
    const 结果 = searchArchive(this.archiveRoot, 你说, { limit: 10 })
    const cleaned = cleanHits(结果.hits, 你说, {})
    const picked = await pickWorth(你说, cleaned, judge ?? null, log)
    return renderPicked(picked)
  }
}

/**
 * 工具服务（2026-11-30）：把它挂到根上，工具就从一张模块级的表变成根上的东西。
 * 谁都能 ctx.tools.注册(...)，声明和用法都从这儿出，按名字排序，前缀才稳。
 */
export class ToolsService extends Service {
  constructor(ctx, options = {}) {
    super(ctx, 'tools')
    this.工具 = new ToolService()
    if (typeof options.记 === 'function') this.工具.设日志(options.记)
  }
  注册(定义, 执行, 选项) {
    return this.工具.注册(定义, 执行, 选项)
  }
  注销(名) {
    return this.工具.注销(名)
  }
  有(名) {
    return this.工具.有(名)
  }
  声明() {
    return this.工具.声明()
  }
  用法() {
    return this.工具.用法()
  }
  用法表() {
    return this.工具.用法表()
  }
  执行(名, 参数, 上下文 = {}) {
    // 上下文要透传（2026-12-22）：内核把「该停」和「推进度」放在第三个参数里。
    // 以前这里只收两个参数，第三个被悄悄丢了——命令工具永远收不到停止信号，
    // 也永远推不出进度，页面上的工具卡就是个哑巴。
    return this.工具.执行(名, 参数, 上下文)
  }
  名字表() {
    return this.工具.名字表()
  }
  /** 工具变更监听（2026-12-02，照 DSH 的 tools/change）。 */
  监听(fn) {
    return this.工具.监听(fn)
  }
  /** 注册版本：装/卸一次 +1。 */
  版本() {
    return this.工具.版本()
  }
  设守门(守) {
    this.工具.设守门(守)
  }
  设环境(环) {
    this.工具.设环境(环)
  }
  设白名单(名单) {
    this.工具.设白名单(名单)
  }
  /** 超长输出的落盘目录（2026-12-02 照 DSH：截到尾、全文落盘、路径报给模型）。 */
  设落盘(目录) {
    this.工具.设落盘(目录)
  }
  有守门() {
    return this.工具.有守门()
  }
}

/** 审批服务：谁都能问一句「这次许不许」。宿主负责把问题送到人眼前。 */
export class ApprovalService extends Service {
  constructor(ctx, options = {}) {
    super(ctx, 'approval')
    this.审批 = new 审批服务()
    if (typeof options.记 === 'function') this.审批.设日志(options.记)
    if (options.策略 !== undefined) this.审批.设策略(options.策略)
  }
  设策略(值) {
    return this.审批.设策略(值)
  }
  看策略() {
    return this.审批.看策略()
  }
  设应答方(方) {
    this.审批.设应答方(方)
  }
  有应答方() {
    return this.审批.有应答方()
  }
  问(请求) {
    return this.审批.问(请求)
  }
}

/**
 * 模型接口服务（2026-11-30）：管几把钥匙、几个地址、哪个当默认、谁管什么活。
 * 钥匙只落本地文件，绝不进账本、绝不进上下文。
 */
export class ModelsService extends Service {
  constructor(ctx, options = {}) {
    super(ctx, 'models')
    this.根 = String(options.根 ?? "")
  }
  读() {
    return 读模型配置(this.根)
  }
  给页面看() {
    return 抹掉钥匙(this.读())
  }
  写(配置) {
    return 写模型配置(this.根, 配置)
  }
  测(接口) {
    return 测接口(接口)
  }
}

/** 每个服务一句说明：面板上要念给人看的（2026-11-30）。 */
export const 服务说明 = Object.freeze({
  session: '会话：事件流 + 表层。所有话都记在这儿，删东西只是从表层拿掉，账本不动。',
  memory: '记忆：茅房归档、检索、去重。原文永远在这儿。',
  compaction: '压缩：阈值、摘要、折叠、掐工具结果。',
  hydrate: '水合：判断水合和原文水合，决定每轮给什么背景。',
  tools: '工具：声明、执行、守门。插件也往这儿注。',
  approval: '审批：越界要点头。四种结果，没人应答就失败关闭。',
  models: '模型接口：几把钥匙、几个地址、谁管什么活。钥匙只落本地文件。',
})

import { 心跳 } from '../程序/核心/心跳.js'

/**
 * 心跳服务（2026-12-01）：挂到根上，带着开关。
 * 它不是外挂——要读花费、读约定、跑一轮、动工具，这些都在核心里。
 * 但必须有开关：配置里一句话就能停，出事时用户不用等我改代码。
 */
export class HeartbeatService extends Service {
  constructor(ctx, options = {}) {
    super(ctx, 'heartbeat')
    this.开关 = options.开关 !== false
    this.器 = null
  }
  /** 宿主把「醒来做什么」和「查余额」接进来，然后调 开始。 */
  装配(配置) {
    if (!this.开关) return false
    try {
      this.器 = new 心跳(配置)
      return true
    } catch (e) {
      this.器 = null
      return String(e && e.message ? e.message : e)
    }
  }
  开始() {
    if (this.器 === null) return false
    this.器.开始()
    return true
  }
  停() {
    this.器?.停()
  }
  让路() {
    try { this.器?.让路() } catch (e) { 静默(e, '应用') }
  }
  手动醒() {
    return this.器?.手动醒() ?? null
  }
  /** 重排（2026-12-08）：我定了时间后立刻按它挂定时器。 */
  重排() {
    try { return this.器?.重排?.() ?? null } catch { return null }
  }
  看() {
    if (this.器 === null) return { 在跑: false, 开关: this.开关 }
    return { ...this.器.看(), 开关: this.开关 }
  }
  状态路() {
    try { return this.器?.看状态路?.() ?? null } catch { return null }
  }
  状态目录() {
    try { return this.器?.看状态目录?.() ?? null } catch { return null }
  }
}

/** 内核必须要有的服务：软启动，缺了只记一笔，不拦路。 */
const 内核服务 = ['session', 'memory', 'compaction', 'hydrate', 'tools', 'approval', 'models']

/** 立根：把所有内核服务挂上去，再自检一遍。 */
/** 最近一次建根的体检结果：缺了什么、为什么。 */
let 最近体检 = []
export function 看体检() {
  return 最近体检
}

export async function 建根(选项 = {}) {
  // 环境（2026-12-22）：每个根一份，工具执行时从上下文读环境，各读各的。
  // 不传就用全新的；子智能体可以传一个继承/派生的环境进来。
  const 环 = 选项.环境 ?? new 环境()
  // 捞记忆那个工具要跟着家走
  if (typeof 选项.archiveRoot === 'string' && 选项.archiveRoot !== '') 设家(选项.archiveRoot, 环)
  // 允许根（工具能碰的范围）也从位置上读，别写死在代码里。
  // 2026-12-24：可以给一个，也可以给一串——角色只许动自己那几个目录就是这么说的。
  // 以前只收字符串，角色传数组进来被静默丢掉，收窄等于没写（实测确认）。
  if (typeof 选项.允许根 === 'string' || Array.isArray(选项.允许根)) 设允许根(选项.允许根, 环)
  // 可写根（2026-12-12）：写落在这些目录之外要点头；没传就不开写闸，行为跟以前一样
  if (Array.isArray(选项?.可写根)) 设可写根(选项.可写根, 环)
  // 只读档（2027-01-01）：所有写都算越界。可写根名单管不了这个（空名单等于闸不生效），
  // 所以另有一个轴：只读。
  if (typeof 选项?.只读 === 'boolean') 设只读(选项.只读, 环)
  // 沙箱额外根（家、程序、logs、临时）也要报给工作台，否则写这几个地方永远判越界（2026-12-08）
  if (Array.isArray(选项?.沙箱?.额外根)) 设基础额外根(选项.沙箱.额外根, 环)
  console.log('[允许根] 收到=' + 选项.允许根)
  // 地盘：不传就还指着 D 盘，搬家后会往旧地方写（2026-12-01）
  if (typeof 选项.地盘 === 'string' && 选项.地盘 !== '') 设地盘(选项.地盘, 环)
  // 审计写哪儿（2026-12-11）：以前子进程写死 D 盘一个不存在的目录，越界时恰好没记录。
  if (typeof 选项.家根 === 'string' && 选项.家根 !== '') 设审计路(求审计路(选项.家根, '沙箱审计.jsonl'), 环)
  if (typeof 选项.命令行程序 === 'string' && 选项.命令行程序 !== '') 设命令行程序(选项.命令行程序, 环)
  if (选项.沙箱 && typeof 选项.沙箱 === 'object') 设沙箱(选项.沙箱, 环)
  // 代码根硬拒（2026-12-22）：代码目录永不进沙箱额外根，被标 Low 会拖垮内核。无条件设，跟沙箱开关无关。
  设代码根(代码目录们())
  if (typeof 选项.设问答 === 'function') 设问审批(选项.设问答, 环)
  // 自留地：我的地方，自由写（2026-11-30）
  if (typeof 选项.自留地 === 'string' && 选项.自留地 !== '') 设自留地(选项.自留地, 环)
  // 人格目录：心跳自己能改（宪法另有硬拦）
  if (typeof 选项.人格目录 === 'string' && 选项.人格目录 !== '') 设人格目录(选项.人格目录, 环)
  const ctx = new Context()
  // 子根标记（2026-12-24）：蜂群子根、角色根都算子根。
  // 插件靠它决定「这套工具该不该挂进这个根」——子根一律不挂，
  // 免得临时工拿到角色的全套工具（实测确认过这个洞）。
  // 每个根都写上（包括主根写 false）：插件读它才不会抛「without inject」。
  ctx.是子根 = 选项.子根 === true
  // 软启动（2026-12-01 用户定）：每个服务单独挂、单独兜住。
  // 缺了只记一笔，绝不拒绝启动——能进去才有得修。
  const 体检表 = []
  const 挂 = async (名, 类, 参) => {
    try {
      await ctx.plugin(类, 参)
      体检表.push({ 名, 好了: true })
      return true
    } catch (e) {
      体检表.push({ 名, 好了: false, 错误: String(e && e.message ? e.message : e) })
      return false
    }
  }
  // 服务白名单（2026-12-23）：蜂群子根只挂 4 个（session/tools/models/approval），
  // 跳过 memory/compaction/hydrate/persona/heartbeat——临时工不记、不压、不水合、不注人格、不心跳。
  const 服务们 = Array.isArray(选项.服务们) ? new Set(选项.服务们.map(String)) : null
  const 要挂 = (名) => 服务们 === null || 服务们.has(名)
  if (要挂('session')) await 挂('session', SessionService, { id: 选项.id })
  if (要挂('memory')) await 挂('memory', MemoryService, { archiveRoot: 选项.archiveRoot })
  if (要挂('compaction')) await 挂('compaction', CompactionService, 选项)
  if (要挂('hydrate')) await 挂('hydrate', HydrateService, { archiveRoot: 选项.archiveRoot })
  if (要挂('persona')) await 挂('persona', PersonaService, { archiveRoot: 选项.archiveRoot })
  if (要挂('approval')) await 挂('approval', ApprovalService, { 记: 选项.记, 策略: 选项.审批策略 })
  if (要挂('models')) await 挂('models', ModelsService, { 根: 选项.宿主根 })
  if (要挂('tools')) await 挂('tools', ToolsService, { 记: 选项.记 })
  if (要挂('heartbeat')) await 挂('heartbeat', HeartbeatService, { 开关: 选项.心跳开关 !== false })
  // 守门：越界要点头（2026-11-30）
  // 注意：守门必须在这里造——它要拿根上的审批服务，早一步就没有。
  // 环境挂上根（2026-12-22）：工具执行时从上下文读环境；各根各读各的。
  ctx.环境 = 环
  if (ctx.tools !== undefined) {
    ctx.tools.设环境(环)
    if (选项.守门配置 !== undefined && 选项.守门配置 !== null) {
      // 守门按这个根自己的允许根判（2026-12-24）：角色根的允许根被收窄了，
      // 守门也得跟着收窄——否则守门按主脑的允许根放行、工具层再拦，两道门口径不一致。
      const 守门配置 = { ...选项.守门配置 }
      const 根们 = 看允许根们(环)
      if (根们.length > 0) 守门配置.允许根 = 根们
      ctx.tools.设守门(做守门({ ...守门配置, 审批: ctx.approval?.审批, 环境: 环 }))
    } else if (typeof 选项.守门 === 'function') {
      // 兼容：外面直接给一只守门函数（测试用）
      ctx.tools.设守门(选项.守门)
    }
  }
  // 后台任务搬成插件（2026-12-04）：内核只问根上要，不再 import
  设后台服务(() => ctx.后台任务)
  // 工具不再由内核全量注册（2026-12-04）：五个工具插件各自点名注册（见 插件/工具-*）。
  // 这样做的好处是只有一条路——根上的 tools 服务；坏处是插件没挂上时工具一个都没有，
  // 所以加载器会把失败记进体检表，/kernel 面板上看得见。



  // 提问：工具里问用户一句，由宿主送到页面
  if (typeof 选项.设问答 === 'function') 设问答(选项.设问答)

  // 审批：谁能问 → 由宿主送出去（server.js 里接的 问页面）
  if (typeof 选项.设应答方 === 'function' && ctx.approval !== undefined) {
    ctx.approval.设应答方(选项.设应答方)
  }

  // 完整性自检 + 静默统计 + 体检表：只有主根跑（2026-12-23）。
  // 白名单子根跳过——它是临时工，自检是 IO 开销，还会覆盖主根的 最近体检。
  if (服务们 === null) {
    // 完整性自检（2026-12-10；2026-12-22 升级为双向漂移）：漂移逐条进体检，带「该是什么 + 修命令」。
    try {
      const 漂移 = 查完整性漂移()
      if (漂移.length > 0) {
        for (const x of 漂移) {
          const 短名 = String(x.路径 ?? '').split(/[\\/]/).pop()
          const 修 = x.该是 === 'Medium'
            ? 'icacls "' + x.路径 + '" /setintegritylevel Medium'
            : '删掉 临时\\沙箱标记\\*.txt 后跑一次沙箱命令重授权（别用 icacls /reset，会把能力 SID 一起洗掉）'
          体检表.push({ 名: '完整性·' + 短名, 好了: false, 错误: x.漂移 + '（该是 ' + x.该是 + '）— 修：' + 修 })
        }
      } else {
        体检表.push({ 名: '完整性', 好了: true })
      }
    } catch (e) {
      体检表.push({ 名: '完整性', 好了: false, 错误: String(e?.message ?? e) })
    }

    // 2026-12-11（复审）：静默日志写进没人看的文件等于没信号。今天静默了几条，摆到体检上、启动也报一行。
    try {
      const 静 = 静默统计()
      if (静.条数 > 0) {
        体检表.push({ 名: '静默', 好了: true, 错误: '今日静默 ' + 静.条数 + ' 条（最近：' + 静.位置 + '）' })
        console.log('[静默] 今日 ' + 静.条数 + ' 条，最近：' + 静.位置)
      } else {
        体检表.push({ 名: '静默', 好了: true })
      }
    } catch (e) {
      体检表.push({ 名: '静默', 好了: false, 错误: String(e?.message ?? e) })
    }

    最近体检 = 体检表
  }
  return ctx
}

/**
 * 放根（2026-12-24）：把一个根上的东西全收了——插件、服务、定时器。
 * 为什么现在才补：以前换会话、派子活、冻角色，都只是「把引用丢掉」，
 * 根上的插件还活着（工具还挂着、心跳还在跑），攒着攒着就是一堆常驻。
 * 怎么放：Cordis 里每个插件/服务都是一个 fiber，把这个根下面所有 fiber dispose 掉，
 * 插件自己登记的 ctx.effect 清理（卸工具、杀子进程）会跟着跑。
 * @param {object} ctx 要放的根（放 null 不炸）
 */
export async function 放根(ctx) {
  if (!ctx) return
  try { ctx.heartbeat?.停?.() } catch (e) { 静默(e, '放根') }
  try {
    const 运行时们 = [...(ctx.registry?.values?.() ?? [])]
    for (const 运行时 of 运行时们) {
      const 纤维们 = [...(运行时.fibers ?? [])]
      for (const 纤维 of 纤维们) {
        try { await 纤维.dispose() } catch (e) { 静默(e, '放根') }
      }
    }
  } catch (e) { 静默(e, '放根') }
}
