// 长命的小宿主 · 阶段一：流式 + 思考可见
// 会话用原生会话（账本 + 表层），每轮走「两个水合 → 尾巴 → 模型 → 存 → 压缩判断」。
// 模型走真流式：思考单独推一路，正文单独推一路。

import { createServer } from 'node:http'
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync, statSync, readdirSync, unlinkSync, createWriteStream, watch } from 'node:fs'
import { join, resolve, sep, dirname } from 'node:path'
import { ROOT, 配置根, 读位置 } from './宿主/位置.js'
import { 路由表 } from './宿主/路由表.js'
import { 注册全部 } from './装配.js'
import { readBody } from './宿主/请求.js'
import { 查门禁, 挂安全头 } from './宿主/门禁.js'
import { 账本库, 读会话元, 写会话元, 挑会话号 } from './宿主/账本.js'
import { 设推送, 断推送, 发出去, 问页面, 问页面一句, 答审批, 答问题, 有听众 } from './宿主/推送.js'
import { 占轮锁, 放轮锁, 强制放轮锁, 叫停当前, 取轮锁状态, 轮被叫停 } from './宿主/轮锁.js'
import { 起运行, 收运行, 最近运行 } from './宿主/运行记录.js'
import { 跑一轮无头 } from './宿主/无头.js'
import { 建根, 服务说明, 看体检, 放根 } from './应用.js'
import { 跑一轮 } from '../程序/核心/一轮.js'
import { 干活 } from '../程序/核心/干活.js'
import { 补这一圈的悬空, 清配对 } from '../程序/核心/配平.js'
import { 读模型配置, 写模型配置 } from '../程序/核心/模型配置.js'
import { 复读闸, 思考退化闸 } from '../程序/核心/防退化.js'
import { Service } from '@deepseek-ai/cordis'
import { 装插件们 } from '../程序/插件/加载.js'
import { 压一轮, 计量 } from '../程序/核心/压缩.js'
import { 启动记, 兜住崩溃, info, warn, 静默, error as 日志错, 最近, 日志目录 } from '../程序/核心/日志.js'
import { 查模型, 记模型结果 } from '../程序/核心/探活.js'
import { 算这一轮, 记一笔, 看预算, 默认单价, 查单价, 今天花了 } from '../程序/核心/花费.js'
import { 守闸, 是超预算 } from '../程序/核心/预算闸.js'
import { 展开档 } from '../程序/核心/授权档.js'
import { 做守门 } from '../程序/核心/守门.js'
import { 看全部 as 看能力们, 拨 as 拨能力 } from '../程序/核心/插件表.js'
import { 设问答 } from '../程序/核心/问答.js'
import { 开一轮, 关一轮 } from '../程序/核心/请求.js'
import { 造模型调用 } from '../程序/核心/模型调用.js'
import { 造配置 } from '../程序/核心/配置.js'
import { 首启整家 } from './宿主/首启.js'
import { 迁移配置 } from '../程序/核心/配置迁移.js'
import { 取蜂群管理器 } from './宿主/子智能体.js'
import { 取角色管理器 } from './宿主/角色.js'
import { 取项目管理器 } from './宿主/项目.js'
import { 取mcp管理器 } from './宿主/mcp.js'
import { 在根内 } from '../程序/核心/路径范围.js'
import { 设检查点依赖, 清旧 as 清旧检查点 } from '../程序/核心/检查点.js'
import { 设管理端口 } from '../程序/核心/管理口.js'


/** 叫停：用户按停，这一轮就松手（2026-12-01）。一次一轮，进来就复位。 */
// 装宿主侧插件（2026-12-03）：每个插件一个目录，加载失败只跳过，不拦启动
let 插件们 = null
// 插件授权（2026-12-05）：外来插件第一次要挂，先问用户；批准结果写进配置，之后不再问。
// 配置合一（2026-12-13，M3）：四份配置收成两份。
// 必须在 readEnv 之前跑：迁移会把旧清单里的钥匙搬进 .env，晚一步这轮就拿不到它。
// 隔离实例（2027-01-01，DSH_HOST_ROOT）：不跑配置迁移——迁移要写生产那份 配置.json，
// 隔离实例的手只该碰自己那份。
const 迁移 = 配置根 !== ROOT ? { 迁移了: false, 说明: '隔离实例：不跑配置迁移' } : 迁移配置({ 根: ROOT })
if (迁移.迁移了) console.log('[配置] ' + 迁移.说明)

const { 读配置, 写配置, readConfig, writeConfig, readEnv, 挂配置审计, 看模型们, 看默认模型, 设默认模型 } = 造配置(ROOT, 配置根)
readEnv()

async function 装插件(目标根 = 根) {
  try {
    插件们 = await 装插件们(目标根, join(位置.搬家根, '插件'), (级, 文) => console.log('[' + 级 + '] ' + 文), {
      Service,
      // 地盘（2026-12-24）：插件的落盘位置跟着它走。
      // 以前不传，后台任务的落盘表就钉死在插件目录相对路径上——
      // 隔离实例（DSH_WORK_ROOT 指到临时目录）也会读写真地盘的表，隔离等于没做。
      地盘: 工作篮,
      受限令牌: true,
      // 退档链（2026-12-13，2026-12-31 更正）：自动链只有 容器→受限令牌；放行档要人工显式指定，两档都不行就失败关闭。
      档位: String(位置?.插件档位 ?? '链'),
      审批: true,
      已授权: (名) => (读配置().插件授权 ?? {})[名]?.批准 === true,
      问批准: async (名, 能力) => {
        const 清单 = (能力 ?? []).length > 0 ? 能力.join('、') : '无'
        const 答 = await 问页面一句({
          问题: '外来插件「' + 名 + '」要挂上来。它声明的能力：' + 清单 + '。批不批？',
          选项们: ['允许', '拒绝'],
        })
        if (答 !== '允许') return false
        const 配置 = 读配置()
        配置.插件授权 = { ...(配置.插件授权 ?? {}), [名]: { 批准: true, 时间: new Date().toISOString(), 能力 } }
        写配置(配置)
        return true
      },
    })
  } catch (e) {
    console.log('[插件] 装载器挂了：' + (e && e.message ? e.message : e))
  }
}

// 单轮锁（2027-01-01）：状态搬进 宿主/轮锁.js。
// 老锁是一个布尔量，谁都能把它置回 false——十分钟兜底、旧轮收尾、心跳收尾，三处都能把别人的锁放了。
// 现在锁带令牌：占锁领号，放锁凭号，对不上就什么都不做。
/** 上一轮接口报的提示量（真上下文大小），压缩水位用它。 */
let 上次提示 = 0
/** 上一次装配出来的提示清单（段落/注入/历史），给「上下文占用」气泡拆账用 */
let 上次清单 = []
/** 最近一轮把什么注进去了：面板要看（2026-11-30）。 */
let 最近注入 = []

let 位置 = 读位置()
const PORT = Number(process.env.PORT || 位置.端口)
// 工具跑的命令不许打这个口（2026-12-31）：判据在 核心/管理口.js，端口跟配置走，不写死 8123。
设管理端口(PORT)
// 配置.json 存在却读不懂：拒绝启动（2026-12-31，失败关闭）。
// 默认档是「沙箱关、允许根放宽到整个项目根」，悄悄按它跑等于悄悄把安全档降了。
// 首启（文件根本不存在）不算坏，照旧按默认起。
if (位置.__配置坏了) {
  console.error('[起不来] 配置.json 读不懂（' + 位置.__配置坏了 + '）。' +
    '按失败关闭处理，宿主不启动：配置读不懂时默认档是「沙箱关、允许根放宽到整个项目根」，' +
    '悄悄按它跑等于悄悄把安全档降了。先修好 小宿主/配置.json，或者把它删掉让首启重建，再启动。')
  process.exit(1)
}
const SESSIONS = process.env.DSH_SESSIONS || join(ROOT, 'sessions')   // 2026-12-12：测试可以把它指到临时目录

// 无头模式（2027-01-01）：DSH_HEADLESS=任务 → 不监听端口，进程内跑一轮，跑完就退。
// 常驻形态是为「人在旁边」设计的；无头要的是另一头：一条命令进去，一次任务出来。
const 无头任务 = String(process.env.DSH_HEADLESS ?? '').trim()
const 无头档 = String(process.env.DSH_HEADLESS_档 ?? '对话').trim()
const 无头允许 = String(process.env.DSH_HEADLESS_允许 ?? '') === '1'
const 无头超时毫秒 = Math.max(5, Number(process.env.DSH_HEADLESS_超时 ?? 900)) * 1000
// 流式（2027-01-01）：DSH_HEADLESS_流式=1 → 事件一行一行吐到 stdout（NDJSON），最后一行才是结果体。
const 无头流式 = String(process.env.DSH_HEADLESS_流式 ?? '') === '1'
// 会话号（2027-01-01）：默认回到上次那个会话。
// DSH_SESSION_ID 指一个别的号，就能起一个自己的会话——批处理里每条任务一本账，
// 上下文互不相见。
// 2027-01-01 修：以前默认开 kernel-<日期>，宿主每次重启都新开一本空账，
// 老会话冷落在旁边——侧栏的「对话/记忆」数的是当前会话，当前会话是空的，
// 于是永远是 0（而老会话的账本几千条摆在那儿）。现在读 _当前.json 回到上次那个。
const 会话号 = (() => {
  const 定的 = String(process.env.DSH_SESSION_ID ?? '').trim()
  const 上次 = 回到上次会话()
  const 有账本 = 上次 !== null && 上次 !== '' && existsSync(join(SESSIONS, 上次 + '.jsonl'))
  if (定的 === '') return 挑会话号({ 上次, 上次有账本: 有账本, 今天: dayStr() })
  return 挑会话号({ 指定: 定的, 今天: dayStr() })
})()
if (无头任务 !== '') {
  // 无头模式：stdout 只放答案（这是市面上的无头入口都在守的约定），
  // 别的全走 stderr——宿主启动那一路的日志别混进答案里。
  console.log = (...args) => console.error(...args)
}

// 首启自举（2026-12-13）：把该有的目录建出来；配置里的根没了（搬盘/换机器）就按当前目录重设。
// 放在最前面：后面所有路径都从 位置 推，位置得先对。
const 首启 = 首启整家({
  位置,
  程序根: resolve(ROOT, '..'),
  会话目录: SESSIONS,
  环境覆盖: Array.isArray(位置.__环境覆盖) ? 位置.__环境覆盖 : [],
})
if (首启.报告.搬家) {
  try {
    const 原 = 读配置()
    写配置({
      ...原,
      ...首启.位置,
      _旧位置: { 记忆根: 原.记忆根, 地盘: 原.地盘, 允许根: 原.允许根, 可写根: 原.可写根, 沙箱额外根: 原.沙箱额外根 },
    })
    console.log('[首启] ' + 首启.报告.提示)
    // 写回后整份重读：首启.位置 只带根路径，沙箱开关、模型、心跳这些都在配置里（2026-12-24）
    位置 = 读位置()
  } catch (e) { 静默(e, '首启') }
}
if (首启.报告.建了.length > 0) console.log('[首启] 建了 ' + 首启.报告.建了.length + ' 个目录')
// 配置审计（2026-12-24）：挪到头一次写配置之后再挂——新包首启时 配置.json 是上面刚写出来的，
// 挂早了 watch 会报 ENOENT，第一回就挂不上。
挂配置审计()

// 命令行档位（2026-12-13，M4）：起服务后探一次，界面立刻看得见沙箱在哪一档。
// 延后一会儿探，不挡宿主起来——自检第一次要起一次执行器，会慢几秒。
// 2027-01-03：这一趟同时是「预热」——自检没出结论之前命令是不放的（失败关闭），
// 所以早点开始，窗口短一点。
setTimeout(async () => {
  try {
    const { 探命令行档 } = await import('../程序/核心/工作台.js')
    const 沙 = { 开: (位置.沙箱开 === true), 执行器: (位置.沙箱执行器 || join(位置.搬家根, '插件', '启动器-沙箱.exe')) }
    if (沙.开 === true) console.log('[沙箱] 自检预热中……第一次要起一次执行器，一两秒后出结论；这之前跑命令会被拒（不放行）。')
    const 档 = await 探命令行档({ 沙 })
    console.log('[沙箱] 当前档位：' + 档.档 + '（' + 档.原因 + '）')
  } catch (e) { 静默(e, '沙箱档位') }
}, 300)
const 工作篮 = 位置.地盘

// 家：配置里写了就用它，没写退回测试家
// 家：记忆根下面就是 茅房/人格/技能/代谢日志
const 假家根 = 位置.记忆根
const archiveRoot = (typeof 位置.茅房 === 'string' && 位置.茅房 !== '') ? resolve(位置.茅房) : join(假家根, '茅房')
// 真家根：记忆的上一层。自留地、花费账本都在这下面（2026-11-30）
const 真家根 = resolve(假家根, '..')
// 钱包（2027-01-01）：花费账记在哪儿。默认真家根。
// 隔离实例用 DSH_WALLET_ROOT 指到同一个钱包——钱是同一个钱包的：家分开、钱不分家。
// 不然两个实例各花一份、当日上限形同虚设（8 块能花成 16 块）。
const 钱包根 = process.env.DSH_WALLET_ROOT && String(process.env.DSH_WALLET_ROOT) !== ''
  ? resolve(String(process.env.DSH_WALLET_ROOT))
  : 真家根
// 花费行的来源：隔离实例记「无头」，生产实例记「对话」——同一本账里分得清谁花的。
const 费用来源 = 配置根 !== ROOT ? '无头' : '对话'
// 长命根：代码根（小宿主 的上一层）。2026-12-11 清硬编码路径时从家推的——
// 隔离实例的家在别处，从家推会推出外头的目录，所以改成从代码根推（2027-01-01）。
const 长命根 = resolve(ROOT, '..')
// 可写根（2026-12-12）：写落在这些目录之外要点头。配置里写了就用它，没写按默认这套。
const 默认可写根们 = (Array.isArray(位置.可写根) && 位置.可写根.length > 0)
  ? 位置.可写根
  : [工作篮, 假家根, resolve(真家根, '自留地'), join(假家根, '人格')]
// 授权档（2027-01-01）：三档落在「可写根 + 审批策略 + 沙箱开关」这三个输入上。
// 配置里没有「授权档」节点时按工作区档算——跟以前一个样。
const 授权档 = 展开档(位置.授权档, {
  可写根们: 默认可写根们,
  审批策略: String(位置.审批策略 ?? '问'),
  沙箱开: 位置.沙箱开 === true,
  家根: 真家根,
})
const 可写根们 = 授权档.可写根们

function dayStr(date = new Date()) {
  const p = (v) => String(v).padStart(2, '0')
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`
}

const 账 = new 账本库(SESSIONS, 会话号)

/** 把新事件落盘（账本）。写失败要报错、要推给页面——原文永存，不能闷声丢。 */
function 存账本(会话) {
  try {
    账.存(会话)
  } catch (e) {
    日志错('账本写入失败：' + (e?.message ?? e))
    try { 发出去({ kind: 'error', delta: '账本写不进去：' + (e?.message ?? e) }) } catch (e) { 静默(e, 'server') }
  }
}

/** 从文件回放；载入后先把悬空调用补平。 */
function 灌账本(会话) {
  const 条数 = 账.灌(会话)
  try { 补这一圈的悬空(会话, () => {}) } catch (e) { 静默(e, 'server') }
  try {
    console.log('[账本] 文件=' + 账.当前文件() + ' 事件=' + 会话.allEvents().length + ' 表层=' + 会话.surfaceEvents().length)
  } catch (e) { 静默(e, 'server') }
  return 条数
}

/** 累计用量：每轮快照一次差值，就当这一轮花了多少。 */
const 总用量 = { 提示: 0, 完成: 0, 命中: 0, 未中: 0, 调用: 0 }

const { 调模型, 调模型稳, 判模型, 查余额 } = 造模型调用({ 读配置: readConfig, 取根: () => 根, 用量: 总用量 })

const 选项 = {
  archiveRoot,
  personaHydrate: true,
  summaryBlock: true,
  // 2026-11-30 照 DSH 的开关核过一遍，同一个口径：
  // 软线 60 万提醒、硬线 65 万才压、压完留 56 万（一次清 9 万，落在 8–12 万之间）；
  // 对话至少留 8 万、一次最多切 12 万、时间闸不开；挤爆线 85 万、挤爆一次 10 万。
  softTokens: 500000, // 用户定：软线五十万提醒（2026-12-22 随硬线下调一起挪）
  nudgeStep: 20000,
  thresholdTokens: 550000, // 硬线：55 万自动收（2026-12-22 用户定，原 65 万）
  retainTokens: 450000, // 压完留 45 万：55 - 45 = 一次清 10 万，落在 8–12 万之间
  minKeepTokens: 80000,
  keepRecentHours: 0, // 用户定：时间闸暂时不开（2026-12-02）
  minKeepRecentHours: 1, // 时间闸不开时只留这个底线
  maxSingleCutTokens: 120000,
  // 掐工具结果中段：照 DSH 的 pruneThresholdChars 12000（默认 8192 掐得太早）
  thresholdChars: 12000,
  headChars: 4096,
  tailChars: 1024,
  minManualCutTokens: 80000, // 手动收至少 8 万，太碎不收
  overflowThresholdTokens: 850000,
  overflowCutTokens: 120000, // 照 DSH
  foldEnabled: true,
  summaryBudgetTokens: 120000,
  summarySampleChars: 6000, // 照 DSH：摘要取样六千字
  // 天摘要（2026-12-13）：把 L1 事件摘要按天合成一天一条天摘要，写进时间线。
  // 跟折叠链解耦——折叠管窗口里的摘要总量，天摘要管记忆页今天那条记什么。
  // 不开就只剩手工写的那 22 条。
  天摘要: true,
  // 越界要点头：碰地盘和允许根之外的东西，得页面上批一次（2026-11-30）
  // 越界要点头：碰地盘和允许根之外的东西，得页面上批一次（2026-11-30）
  // 这里只给配置；守门本身在建根时造（它要根上的审批服务）。
  守门配置: { 地盘: 工作篮, 允许根: 位置.允许根 },
  // 自留地：我的地方，自由写、自由跑（2026-11-30 用户给的）
  // 自留地跟「记忆」平级（家根\自留地），不是记忆里面
  自留地: resolve(假家根, "..", "自留地"),
  // 人格目录：心跳能自己改 我/相处/签名
  人格目录: join(假家根, "人格"),
  // 一天能花多少（用户定的八块）
  每日上限: Number(位置.每日上限 ?? 8),
  // 给「地盘与许可」那段用：路径和审批策略
  地盘: 工作篮,
  家根: 假家根,
  // 临时根（2027-01-01）：跟着地盘走，不跟着代码根走——隔离实例的临时产物该在它自己家里。
  临时根: join(resolve(位置.地盘, '..'), '临时'),
  审批策略: 授权档.审批策略,
  // 写闸（2026-12-12）：允许根管读，可写根管写
  可写根: 可写根们,
  // 只读档（2027-01-01）：所有写都算越界——跟可写根名单是两条轴。
  只读: 授权档.只读,
  // 水位真数要动态读：心跳和对话一样，后置挂账认的是这一轮主调用刚回来的数，
  // 不是上一轮的旧数（否则压缩完那一轮会拿旧水位立刻再挂一笔）。
  get 实测提示() {
    const 这轮真 = Number(总用量.末次提示) || 0
    return 这轮真 > 0 ? 这轮真 : Number(上次提示) || 0
  },
}

// 检查点（2026-12-27）：只接文件工具的自动前像 + 手动/退回。
// 配置的「检查点」节点缺省按默认值跑；它就算失败也只敢在内存里报错，不拦宿主起。
const 检查点实例 = 设检查点依赖({
  工作篮,
  允许根: 位置.允许根,
  允许根们: Array.isArray(位置.允许根) ? 位置.允许根 : (typeof 位置.允许根 === 'string' ? [位置.允许根] : []),
  可写根们,
  配置: () => {
    try { const c = 读配置(); return (c && typeof c === 'object' && c.检查点 && typeof c.检查点 === 'object') ? c.检查点 : {} } catch (e) { return {} }
  },
  // 改关键文件清单（2026-12-31）：配置.json 在宿主手里，只有这儿能写。
  // 写的是整个「检查点」节点，别的键一个不碰（writeConfig 只落模型/思考，不够用）。
  改配置: (补丁) => {
    const c = 读配置()
    const 旧 = (c && typeof c.检查点 === 'object' && c.检查点 !== null) ? c.检查点 : {}
    const 新 = { ...旧, ...补丁 }
    写配置({ ...c, 检查点: 新 })
    return 新
  },
  日志: { info, warn, error: 日志错 },
  发事件: (obj) => { try { 发出去(obj) } catch (e) { 静默(e, '检查点') } },
  有听众,
})
try { void 清旧检查点().catch((e) => 静默(e, '检查点')) } catch (e) { 静默(e, '检查点') }

// 先把崩溃兜住：从这一行往后，任何没接住的异常都会留栈
兜住崩溃('小宿主')

// 会话可以有好几个：每个一个根、一个账本文件（2026-11-30）
let 根 = await 建根({ id: 会话号, archiveRoot, 允许根: 位置.允许根, 设应答方: 问页面, 设问答: 问页面一句, 宿主根: ROOT, 命令行程序: (位置.命令行程序 ?? 'pwsh'), 沙箱: { 开: 授权档.沙箱开, 执行器: (位置.沙箱执行器 || join(位置.搬家根, '插件', '启动器-沙箱.exe')), 模式: (位置.沙箱模式 ?? 'workspace-write'), 额外根: (Array.isArray(位置.沙箱额外根) ? 位置.沙箱额外根 : []), 环境键们: (Array.isArray(位置.命令环境键) ? 位置.命令环境键 : []) }, ...选项 })
// 检查点实例挂到根上（2026-12-31）：跟环境一个路子——每根可各有一份。
// 工具服务会把它合进每次工具调用的上下文，工具就拿自己那一份；
// 没挂的根（角色根等）自动回落到宿主那一份，行为不变。
try { 根.tools?.设检查点?.(检查点实例) } catch (e) { 静默(e, 'server') }
try { 根.检查点 = 检查点实例 } catch (e) { 静默(e, 'server') }
// 预热向量模型（2026-12-05）：第一次加载要几秒，谁先撞上谁等。启动时先把它焐热。
// 无头模式（2027-01-01）不预热——省下这几秒，真要用到时它自己会懒加载。
if (无头任务 === '') try {
  const { loadModel } = await import('../程序/dsh-metabolism/向量.js')
  void loadModel(dirname(位置.记忆根), (m) => console.log('[预热] ' + m)).catch((e) => console.log('[预热] 失败：' + (e?.message ?? e)))
  // 单元表也一起读进缓存：冷读一次三四秒，别让第一句问话去撞（2026-12-05）
  const { 预热索引 } = await import('../程序/dsh-metabolism/recall.js')
  const 果 = 预热索引(archiveRoot, join(dirname(archiveRoot), '茅房索引'))
  console.log('[预热] 索引 ' + 果.条数 + ' 条，用时 ' + 果.毫秒 + 'ms')
} catch (e) {
  console.log('[预热] 装不上：' + (e?.message ?? e))
}
// 工具出口的落盘目录（2026-12-02 照 DSH）：超长结果截尾、全文落盘、路径带回去
const 接上工具落盘 = () => {
  try { 根?.tools?.设落盘?.(join(位置.地盘, '.工具输出')) } catch (e) { 静默(e, 'server') }
}
接上工具落盘()
try {
  根?.tools?.监听?.((动作, 名, 版) => {
    try { info(`[工具] ${动作}：${名}（第 ${版} 次变更）`) } catch (e) { 静默(e, 'server') }
    发出去({ kind: 'tools', 动作, 名, 版 })
  })
} catch (e) { 静默(e, 'server') }
let 会话 = 根.session
let 当前号 = 会话号
灌账本(会话)
// 心跳：根上的服务，带开关（2026-12-01）
// 装配抽成函数：启动和开会话后都要调——开会话重建根，心跳服务是新的，不重装配就会漏醒（2026-12-10 修）。
function 装心跳() {
  try {
    const 装好了 = 根?.heartbeat?.装配({
      叫醒: 心跳醒来,
      查余额: 查余额,
      查花费: () => 今天花了(钱包根),
      每日心跳上限元: Number(位置.心跳上限 ?? 6),
      睡窗起: Number(位置.心跳睡窗起 ?? 23),
      睡窗止: Number(位置.心跳睡窗止 ?? 7),
      状态目录: join(假家根, '代谢日志'),
      日志目录: join(真家根, '自留地', '日志'),
      记: (lv, m) => console.log("[心跳] " + m),
    })
    // 开关真的要看配置（2026-12-02 修）：以前这里无条件「开始」，改配置等于摆设。
    const 心跳开 = 位置.心跳开关 !== false
    if (装好了 === true && 心跳开) {
      根.heartbeat.开始()
    } else if (装好了 === true && !心跳开) {
      console.log('[心跳] 开关是关的，这次不跑')
    } else {
      console.log("[心跳] 没起来：" + String(装好了))
    }
  } catch (e) {
    console.log("[心跳] 起不来：" + (e && e.message ? e.message : e))
  }
}
装心跳()
// 探活（2026-12-11）：开机先问一次「模型通不通」，之后每十分钟一次。
// 只探模型那一条——它要走网络、会慢；家可写和盘剩余是本地即时判断，/health 里现算。
async function 探一次(时机) {
  开一轮('自检')
  try {
    const 配 = 根?.models?.读?.() ?? { 接口们: [] }
    const 名 = 配?.默认 ?? ''
    const 条 = (配?.接口们 ?? []).find((x) => x.名 === 名) ?? (配?.接口们 ?? [])[0]
    const 果 = await 查模型({ 地址: 条?.地址 ?? process.env.DEEPSEEK_BASE_URL, 钥匙: 条?.钥匙 ?? process.env.DEEPSEEK_API_KEY })
    记模型结果(果)
    if (果.好 !== true) warn('探活（' + 时机 + '）：模型不通——' + 果.说明)
    else info('探活（' + 时机 + '）：模型通')
  } catch (e) {
    warn('探活（' + 时机 + '）自己出错：' + (e?.message ?? e))
  } finally {
    关一轮()
  }
}
void 探一次('开机')
try {
  const 探活定时 = setInterval(() => { void 探一次('定时') }, 10 * 60 * 1000)
  探活定时.unref?.()
} catch (e) { 静默(e, 'server') }
// 起完做个自检：缺了哪个服务，写日志、面板能看（软启动，不拦路）
try {
  const 体检 = 看体检()
  const 缺 = 体检.filter((x) => x.好了 !== true)
  if (缺.length > 0) {
    for (const x of 缺) console.log("[体检] " + x.名 + " 没起来：" + (x.错误 ?? ""))
  } else {
    console.log("[体检] 八个服务都起来了")
  }
} catch (e) { 静默(e, 'server') }
// 开机应用能力开关（2026-12-01）
try {
  const 表 = 位置.能力开关 ?? {}
  for (const [名, 开] of Object.entries(表)) 拨能力(String(名), 开 === true)
} catch (e) { 静默(e, 'server') }
await 装插件()
// 蜂群（任务型子智能体）接上（2026-12-23）：把宿主的建根/装插件/模型调用注入给管理器。
// 建子根 = 跟主根同参数的轻量根，只挂 session/tools/models/approval，环境继承主脑的。
取蜂群管理器().设家当({
  建子根: async (环) => 建根({
    id: 'sub-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    archiveRoot,
    允许根: 位置.允许根,
    设应答方: 问页面,
    设问答: 问页面一句,
    宿主根: ROOT,
    命令行程序: (位置.命令行程序 ?? 'pwsh'),
    沙箱: { 开: 授权档.沙箱开, 执行器: (位置.沙箱执行器 || join(位置.搬家根, '插件', '启动器-沙箱.exe')), 模式: (位置.沙箱模式 ?? 'workspace-write'), 额外根: (Array.isArray(位置.沙箱额外根) ? 位置.沙箱额外根 : []), 环境键们: (Array.isArray(位置.命令环境键) ? 位置.命令环境键 : []) },
    服务们: ['session', 'tools', 'models', 'approval'],
    子根: true,
    // 蜂群子根也拿一份派生环境（2026-12-31）：放行簿不跟主脑共用——
    // 主脑刚批过的路径，不该让子根 60 秒内免批。权限本身一点不变。
    环境: 环?.派生 ? 环.派生() : 环,
    ...选项,
  }),
  装插件,
  造模型调用,
  读配置: readConfig,
  总用量,
  选项,
  项目根: resolve(dirname(archiveRoot), '项目'),
})
// 角色型（长期下属）接上（2026-12-23）：跟蜂群同一个建根/装插件/模型调用，多挂 persona 读角色卡。
// 角色根 = 家目录\角色型\<名>，archiveRoot 指它自己的茅房（技能目录推导自动对）。
取角色管理器().设家当({
  建角色根: async (环, { archiveRoot: 角色茅房, 角色卡, 工具白名单, 允许根 }) => {
    // 角色允许根（2026-12-24）：角色只许动自己那几个目录，而且必须在主脑允许根之内
    // （角色权限 ⊆ 主脑权限）。角色要了主脑给不了的目录就当没要——不能靠角色放宽主脑。
    const 主根们 = 环?.允许根们?.length ? [...环.允许根们] : [位置.允许根]
    const 要的 = Array.isArray(允许根) && 允许根.length > 0 ? 允许根.map(String) : null
    const 角色根们 = 要的 === null
      ? [...主根们]
      : 要的.filter((p) => 主根们.some((m) => 在根内(p, m)))
    if (要的 !== null && 角色根们.length === 0) {
      throw new Error('角色要的目录不在主脑允许根之内，收窄过头了——它什么也干不了')
    }
    // 角色根要自己的环境（2026-12-24）：以前跟主脑共用同一个环境对象，
    // 角色卡上的收窄被主脑那份盖掉，等于没写（实测确认）。
    const 角色环 = 环?.派生 ? 环.派生({ 允许根: 角色根们[0] ?? null, 允许根们: 角色根们 }) : null
    const 角色根 = await 建根({
      id: 'role-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      archiveRoot: 角色茅房,
      允许根: 角色根们,
      设应答方: 问页面,
      设问答: 问页面一句,
      宿主根: ROOT,
      命令行程序: (位置.命令行程序 ?? 'pwsh'),
      沙箱: { 开: 授权档.沙箱开, 执行器: (位置.沙箱执行器 || join(位置.搬家根, '插件', '启动器-沙箱.exe')), 模式: (位置.沙箱模式 ?? 'workspace-write'), 额外根: (Array.isArray(位置.沙箱额外根) ? 位置.沙箱额外根 : []), 环境键们: (Array.isArray(位置.命令环境键) ? 位置.命令环境键 : []) },
      服务们: ['session', 'tools', 'models', 'approval', 'persona'],
      角色卡,
      子根: true,
      环境: 角色环,
      ...选项,
    })
    // 工具白名单（2026-12-23）：角色型暴露面收窄——白名单外工具对模型不可见、调用被拒。
    if (Array.isArray(工具白名单) && 工具白名单.length > 0) 角色根.tools.设白名单(工具白名单)
    return 角色根
  },
  装插件,
  造模型调用,
  读配置: readConfig,
  总用量,
  选项,
  archiveRoot,
  // 角色卡里写「接口：xxx」时，让那个角色走另一把钥匙/另一个地址（2026-12-24）。
  取接口: (名) => (读模型配置(ROOT).接口们 ?? []).find((x) => String(x?.名 ?? '') === String(名 ?? '')) ?? null,
  角色根: resolve(dirname(archiveRoot), '角色型'),
  项目根: resolve(dirname(archiveRoot), '项目'),
  问批准: async (问题, 选项们) => await 问页面一句({ 问题, 选项们 }),
})
// 项目库接上（2026-12-23）：项目卡是主脑写的单一真值，项目根跟角色型平级（家目录\项目）。
取项目管理器().设家当({
  项目根: resolve(dirname(archiveRoot), '项目'),
})
// 角色扫盘恢复（2026-12-24）：角色是长期资产，重启不能忘了它。
// 不这么做的后果：盘上明明有角色、面板却列不出来；派活也会说「没有这个角色」。
// 恢复出来的一律是「冻结」——别在启动时偷偷把一堆角色跑起来。
取角色管理器().扫盘恢复()
启动记({ 家: archiveRoot, 表层: 会话.surface.nodes.length, 账本: 会话.allEvents().length })

/**
 * 开一个会话：新根、读它自己的账本。记忆和画像照旧（那是家，不是会话）。
 * @param {string} 号 会话号
 */
async function 开会话(号) {
  // 换会话前先把旧根的定时器停掉；否则旧心跳还在往旧根上跑。
  const 旧根 = 根
  try { 旧根?.heartbeat?.停?.() } catch (e) { 静默(e, 'server') }
  根 = await 建根({ id: 号, archiveRoot, 允许根: 位置.允许根, 设应答方: 问页面, 设问答: 问页面一句, 宿主根: ROOT, 命令行程序: (位置.命令行程序 ?? 'pwsh'), 沙箱: { 开: 授权档.沙箱开, 执行器: (位置.沙箱执行器 || join(位置.搬家根, '插件', '启动器-沙箱.exe')), 模式: (位置.沙箱模式 ?? 'workspace-write'), 额外根: (Array.isArray(位置.沙箱额外根) ? 位置.沙箱额外根 : []), 环境键们: (Array.isArray(位置.命令环境键) ? 位置.命令环境键 : []) }, ...选项 })
// 开会话会重建根：新根也要挂上检查点实例（见上面建根处那句注释）。
try { 根.tools?.设检查点?.(检查点实例) } catch (e) { 静默(e, 'server') }
try { 根.检查点 = 检查点实例 } catch (e) { 静默(e, 'server') }
  // 重建根之后必须重挂插件（2026-12-05 修）：新根上没有适配器，调模型会报「根上没有 适配器.取」。
  await 装插件(根)
  接上工具落盘()
  会话 = 根.session
  当前号 = 号
  记会话文件(号)
  灌账本(会话)
  装心跳()
  // 旧根收掉（2026-12-24）：以前只是把引用丢掉，旧根上的插件和定时器还活着，
  // 切几次会话就攒几套常驻。顺序：先把新的装好（插件、心跳都在新根上），再收旧的。
  try { await 放根(旧根) } catch (e) { 静默(e, 'server') }
  return 号
}

/** 记下当前是哪个会话，重启后能回到它。 */
function 记会话文件(号) {
  账.换(号)
}

/** 开机时回到上次那个会话。 */
function 回到上次会话() {
  try {
    if (!existsSync(join(SESSIONS, '_当前.json'))) return null
    const j = JSON.parse(readFileSync(join(SESSIONS, '_当前.json'), 'utf8'))
    if (typeof j?.号 === 'string' && j.号 !== '') return j.号
  } catch (e) { 静默(e, 'server') }
  return null
}

/**
 * 心跳醒来：在**当前会话**里追加一条「不是用户说的」提示，跑一轮。
 * 不新开会话——上下文环境是人味的一部分。
 */
async function 心跳醒来(info) {
  // 单轮锁（2026-12-12）：心跳不插队。上一轮还在跑，这一拍先不醒，等下一拍。
  // 以前不查锁：用户正在说话时心跳照样起一轮，两个回合抢同一个会话和账本。
  // 2027-01-01 改成带令牌：占锁领号，收尾凭号放——以前这里是直接置 true/false，
  // 心跳收尾时会把新轮的锁一起放掉。
  const 锁 = 占轮锁()
  if (锁 === null) {
    const 态 = 取轮锁状态()
    const 跑了 = 态.开始于 > 0 ? Math.round((Date.now() - 态.开始于) / 1000) + ' 秒' : '不知道多久'
    console.log('[心跳] 这一轮还在跑（' + 跑了 + '），这一拍先不醒')
    return '（这一轮还在跑，这一拍先不醒）'
  }
  let 成 = false
  let 记录 = null
  try {
    // 预算闸（2027-01-01）：当天花超了，这一拍不醒——心跳也是花钱的。
    // 心跳自己那道闸（每日心跳上限元）只算它自己；这一道算当天全部。
    try {
      守闸(钱包根, Number(选项.每日上限 ?? 8))
    } catch (闸错) {
      if (!是超预算(闸错)) throw 闸错
      console.log('[心跳] ' + String(闸错?.message ?? 闸错) + '，这一拍不醒')
      return '（今天花超了，这一拍不醒）'
    }
    const 时 = new Date()
    const 时分 = String(时.getHours()).padStart(2, "0") + ":" + String(时.getMinutes()).padStart(2, "0")
    // 先把卡片推出去，让人一眼看见「这轮是它自己醒的」
    发出去({ kind: "heartbeat", 时: Date.now(), 第几次: info?.第几次 ?? 0, 余额: info?.余额 ?? null, 今日花: info?.今日花 ?? 0 })

    const 上次 = Number(info?.上次醒来 ?? 0)
    const 距上次 = 上次 > 0 ? Math.round((Date.now() - 上次) / 60000) + " 分钟前" : "还没醒过"
    const 提示 = [
      `现在是 ${时分}。你自己到点了，醒一下。`,
      `今天这是第 ${info?.第几次 ?? 0} 次醒。上次醒来是 ${距上次}。`,
      `余额 ${info?.余额 === null || info?.余额 === undefined ? "查不到" : Number(info.余额).toFixed(2) + " 块"}。`,
      "要做点什么就做，不想做就写一行今天不干。自留地在家旁边，跟记忆平级。",
      "人格链就是那三个文件：我.md、相处.md、签名.txt，目录在「我在哪」那一段里写着。哪句话不像自己了，你可以用 write_file 改（写绝对路径），改不改你定。宪法不许动，那是硬闸。",
    ].join("\n")

    // 心跳这一轮也要记账：之前没记，余额掉了、已花不动
    开一轮('心跳')
    // 运行记录（2027-01-01）：心跳自己花钱，也得有判决和账。
    记录 = 起运行({ 家根: 真家根, 地盘: 工作篮, 会话目录: SESSIONS, 会话号: 当前号, 来源: '心跳', 档: '对话', 会话 })
    const 用量前 = { ...总用量 }
    try { 总用量.末次提示 = 0 } catch (e) { 静默(e, 'server') }
    const 结果 = await 跑一轮(根, {
      你说: 提示,
      来源: "心跳",
      调模型: (msgs, tools) => 调模型稳(msgs, tools, 4000, (kind, delta) => 发出去({ kind, delta }), null, { 记末次: true }),
      // 静默通道：心跳里压缩时主脑自己写摘要走这条，不往页面推流。
      调模型静: (msgs, tools) => 调模型稳(msgs, tools, 8000, () => {}),
      判模型,
        选项,
      log: (lv, m) => { console.log("[心跳] " + m) },
      通知: 发出去,
    })
    存账本(会话)
    // 心跳这一轮记账
    try {
      const 提示数 = 总用量.提示 - 用量前.提示
      const 完成数 = 总用量.完成 - 用量前.完成
      const 命中数 = 总用量.命中 - 用量前.命中
      const 率 = 提示数 === 0 ? 0 : Math.round((命中数 / 提示数) * 100)
      if (提示数 > 0) {
        const 这轮 = 算这一轮({ 提示: 提示数, 完成: 完成数, 缓存命中率: 率 }, 查单价(readConfig().model))
        记一笔(钱包根, { 元: 这轮.元, 来源: "心跳", 命中率: 率 })
      }
    } catch (e) { 静默(e, 'server') }
    关一轮()
    return String(结果?.回复 ?? "").slice(0, 160)
  } catch (e) {
    关一轮()
    console.log("[心跳] 醒来这轮炸了：" + (e?.message ?? e))
    try {
      const 目 = join(假家根, "自留地", "日志")
      mkdirSync(目, { recursive: true })
      writeFileSync(join(目, "心跳错误.log"), String(e?.stack ?? e?.message ?? e) + "\n", "utf8")
    } catch (e) { 静默(e, 'server') }
    return "炸了：" + (e?.message ?? e)
  } finally {
    // 心跳自己占的锁自己放（2027-01-01）：凭令牌放——令牌对不上说明锁已经不是我的了，一个字都不动。
    放轮锁(锁.令牌)
    // 运行记录（2027-01-01）：心跳这一轮也有判决——醒了没干成，得写清楚。
    try { 收运行(记录, { 状态: 成 ? '完成' : '内部错' }, 会话) } catch (e) { 静默(e, 'server') }
  }
}

const 路由 = new 路由表()
// 2026-12-11：接线搬到 装配.js，入口只递状态。好处是测试能用桩状态跑同一段接线，缺键当场抛。
注册全部(路由, {
  取会话: () => 会话, dayStr,
  取根: () => 根,
  取上次清单: () => 上次清单,
  取上次提示: () => 上次提示,
  判模型, readBody,
  UI错误日志: join(日志目录, 'ui-error.log'),
  服务说明, 取选项: () => 选项, 位置,
  取最近注入: () => 最近注入, 取假家根: () => 假家根,
  看预算, 看体检, archiveRoot, 读日志最近: 最近,
  // 授权档（2027-01-01）：面板上要看得见自己在哪一档。
  取授权档: () => 授权档,
  看首启: () => 首启.报告,
  工作篮, readConfig, writeConfig, ROOT,
  读模型配置, 写模型配置,
  看模型们, 看默认模型, 设默认模型,
  看能力们, 拨能力,
  SESSIONS, 取当前号: () => 当前号, 读会话元, 写会话元, 开会话, 存账本,
  // 单轮锁（2027-01-01）：状态在 宿主/轮锁.js，这里只递接口。
  取轮状态: () => 取轮锁状态(),
  占轮锁, 放轮锁, 强制放轮锁, 叫停当前, 断推送, 轮被叫停,
  答问题, 答审批, 设推送, 跑一轮, 干活, 调模型稳, 清配对,
  取用量: () => 总用量,
  设上次提示: (v) => { 上次提示 = v; return v },
  设最近注入: (v) => { 最近注入 = v },
  设上次清单: (v) => { 上次清单 = v },
  // 算这一轮包一层（2026-12-24）：不传单价就按「当前这个模型」的单价算——
  // 换一家服务商，单价差好几倍，用一份固定单价算出来的账是错的。
  算这一轮: (用量, 单价) => 算这一轮(用量, 单价 ?? 查单价(readConfig().model)),
  记一笔, 默认单价, 取真家根: () => 真家根,
  // 钱包（2027-01-01）：花费账跟家分开——家各自一份，钱记同一个钱包。
  取钱包根: () => 钱包根, 费用来源,
  warn, info, 日志错,
  今天花了, 查余额, 心跳醒来, 计量, 发出去, 压一轮,
  插件目录: join(位置.搬家根, '插件', '界面'),
})

// 2026-12-10 启动自检：路由依赖写的是箭头函数，里面引用了不存在的变量不会当场炸，
// 要等用户点到那个接口才报（当晚 MODELS 就是这么漏到设置页的）。启动时先点一遍最要紧的。
try {
  看模型们()
  看默认模型()
} catch (e) {
  console.log('[自检] 路由依赖有坏引用：' + (e?.message ?? e))
}

// 无头模式（2027-01-01）：不起 HTTP 服务，在进程内跑一轮，跑完就退。
// 不复制 /chat 的逻辑——直接调它那条路由，假 req/res 喂进去，记账、判决、运行记录全走原路。
if (无头任务 !== '') {
  const 处理聊天 = 路由.找('/chat')
  if (typeof 处理聊天 !== 'function') {
    console.error('[无头] 找不到 /chat 的处理函数，起不来')
    process.exit(5)
  }
  let 结果 = null
  try {
    结果 = await 跑一轮无头(处理聊天, {
      任务: 无头任务,
      档: 无头档,
      允许: 无头允许,
      超时毫秒: 无头超时毫秒,
      叫停: () => { try { 叫停当前() } catch (e) { 静默(e, 'server') } },
      取判决: () => 最近运行(),
      流式: 无头流式 ? (件) => { try { process.stdout.write(JSON.stringify(件) + '\n') } catch (e) { 静默(e, 'server') } } : null,
    })
  } catch (e) {
    console.error('[无头] 这一轮炸了：' + String(e?.message ?? e))
    try { await 放根(根) } catch (e2) { /* 收不干净就算了 */ }
    process.exit(6)
  }
  // stdout 是答案，stderr 是过程——跟市面上的无头入口一个口径。
  const 要JSON = String(process.env.DSH_HEADLESS_JSON ?? '') === '1'
  const 过程类 = ['tool', 'tool结果', 'reason', 'error', 'approval']
  for (const 件 of 结果.事件) {
    if (!过程类.includes(件.kind)) continue
    const 内容 = String(件.delta ?? 件.出 ?? '')
    const 行 = [件.kind, String(件.名 ?? ''), 内容].filter((x) => x !== '').join(' ')
    process.stderr.write('[过程] ' + 行.slice(0, 400) + '\n')
  }
  if (要JSON) {
    const 记 = 最近运行()
    process.stdout.write(JSON.stringify({
      状态: 结果.状态,
      退出码: 结果.退出码,
      答复: 结果.答复,
      失败原因: 记?.失败原因 ?? null,
      产物: 记?.产物 ?? [],
      轮数: 记?.轮数 ?? 0,
      工具调用: 记?.工具调用 ?? 0,
      审批: 记?.审批 ?? { 请求: 0, 拒绝: 0 },
      花费: 记?.花费 ?? { 本次: 0, 今日: 0 },
      用量: 记?.用量 ?? { 提示: 0, 完成: 0, 命中: 0 },
      耗时秒: 记?.耗时秒 ?? 0,
      记录: 记?.账本?.文件 ?? '',
      指针: 记?.指针 ?? {},
      运行号: String(记?.运行号 ?? ''),
      会话号: String(记?.会话号 ?? ''),
    }, null, 无头流式 ? 0 : 2) + '\n')
  } else {
    process.stdout.write(结果.答复 + '\n')
  }
  try { await 放根(根) } catch (e) { /* 收不干净就算了 */ }
  process.exit(Number(结果.退出码) || 0)
}

const server = createServer(async (req, res) => {
  // 门禁（2026-12-11）：只认本机名和本机页面。DNS 重绑定和别的网页顺手打过来，都拦在这儿。
  挂安全头(res)
  const 挡 = 查门禁(req, PORT)
  if (挡 !== null) {
    res.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ error: 挡 }))
    return
  }
  // 网关：表里有的交给域处理，表里没有的往下走老路由（逐域迁移中）
  const 网关url = new URL(req.url ?? '/', 'http://127.0.0.1')
  try {
    const 吐处理 = 路由.找(网关url.pathname)
    if (吐处理 !== null) { await 吐处理(req, res, 网关url); return }
  } catch (e) {
    日志错('路由处理出错：' + (e?.message ?? e))
    if (!res.headersSent) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ error: '内部错误：' + (e?.message ?? e) }))
    } else {
      res.end()
    }
    return
  }
  const url = new URL(req.url ?? '/', 'http://127.0.0.1')









































































  // 静态文件：public 底下的 js、css、图，都从这儿出（之前只吐了 index.html，白屏就是这个）
  if (req.method === 'GET' && url.pathname !== '/') {
    const 相对 = decodeURIComponent(url.pathname).replace(/^\//, '')
    if (相对 !== '' && !相对.includes('..')) {
      const 全 = join(ROOT, 'public', 相对)
      try {
        if (existsSync(全) && !statSync(全).isDirectory()) {
          const 尾 = 全.split('.').pop().toLowerCase()
          const 型 = { js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', html: 'text/html; charset=utf-8', png: 'image/png', svg: 'image/svg+xml', json: 'application/json; charset=utf-8', map: 'application/json' }[尾] ?? 'application/octet-stream'
          res.writeHead(200, { 'content-type': 型, 'cache-control': 'no-store, must-revalidate', pragma: 'no-cache', expires: '0' })
          res.end(readFileSync(全))
          return
        }
      } catch (e) { 静默(e, 'server') }
    }
  }

  if (url.pathname === '/') {
    try {
      let html = readFileSync(join(ROOT, 'public', 'index.html'), 'utf8')
      // 给脚本和样式带上版本号：换了包，浏览器一定重新拉（2026-12-01）
      try {
        const 包时 = Math.round(statSync(join(ROOT, 'public', 'bundle.js')).mtimeMs)
        html = html.replace('./bundle.js', './bundle.js?v=' + 包时).replace('./styles.css', './styles.css?v=' + 包时)
      } catch (e) { 静默(e, 'server') }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store, must-revalidate' })
      res.end(html)
    } catch (error) {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
      res.end(`index.html 读不到：${error.message}`)
    }
    return
  }

  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
  res.end('not found')
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[小宿主] 起来了：http://127.0.0.1:${PORT}`)
  console.log(`[小宿主] 家在：${假家根}（真家副本，真库没动）`)
})

// 退出收摊（2026-12-24）：MCP server 是独立进程，宿主退了它们不会跟着退
// （Windows 上父进程退了，子进程照样活着——孤儿进程白占内存和端口）。
// 语音桥也是子进程。退出时这几样得亲手收干净。
let 收过摊 = false
async function 收摊() {
  if (收过摊) return
  收过摊 = true
  try { await 取mcp管理器().关() } catch (e) { 静默(e, 'server') }
  try { 根?.heartbeat?.停?.() } catch (e) { 静默(e, 'server') }
  try { await 放根(根) } catch (e) { 静默(e, 'server') }
}
process.on('SIGINT', () => { void 收摊().finally(() => process.exit(0)) })
process.on('SIGTERM', () => { void 收摊().finally(() => process.exit(0)) })
// exit 里没法 await，只能同步按 pid 杀（异步做不完，进程就退了）。
process.on('exit', () => { try { 取mcp管理器().立刻关?.() } catch (e) { 静默(e, 'server') } })







