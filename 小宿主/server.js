// 长命的小宿主 · 阶段一：流式 + 思考可见
// 会话用原生会话（账本 + 表层），每轮走「两个水合 → 尾巴 → 模型 → 存 → 压缩判断」。
// 模型走真流式：思考单独推一路，正文单独推一路。

import { createServer } from 'node:http'
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync, statSync, readdirSync, unlinkSync, createWriteStream, watch } from 'node:fs'
import { join, resolve, sep, dirname } from 'node:path'
import { ROOT, 读位置 } from './宿主/位置.js'
import { 路由表 } from './宿主/路由表.js'
import { 注册运维 } from './宿主/路由/运维.js'
import { 注册内容 } from './宿主/路由/内容.js'
import { 注册设置 } from './宿主/路由/设置.js'
import { readBody } from './宿主/请求.js'
import { 注册插件 } from './宿主/路由/插件.js'
import { 注册人格 } from './宿主/路由/人格.js'
import { 注册会话 } from './宿主/路由/会话.js'
import { 注册对话 } from './宿主/路由/对话.js'
import { 注册心跳 } from './宿主/路由/心跳.js'
import { 注册语音 } from './宿主/路由/语音.js'
import { 注册界面 } from './宿主/路由/界面.js'
import { 注册压缩 } from './宿主/路由/压缩.js'
import { 账本库, 读会话元, 写会话元 } from './宿主/账本.js'
import { 设推送, 发出去, 问页面, 问页面一句, 答审批, 答问题 } from './宿主/推送.js'
import { 建根, 服务说明, 看体检 } from './应用.js'
import { 跑一轮 } from '../程序/核心/一轮.js'
import { 补这一圈的悬空, 清配对 } from '../程序/核心/配平.js'
import { 读模型配置, 写模型配置 } from '../程序/核心/模型配置.js'
import { 复读闸, 思考退化闸 } from '../程序/核心/防退化.js'
import { Service } from '@deepseek-ai/cordis'
import { 装插件们 } from '../程序/插件/加载.js'
import { 压一轮, 计量 } from '../程序/核心/压缩.js'
import { 启动记, 兜住崩溃, info, warn, error as 日志错, 最近 } from '../程序/核心/日志.js'
import { 算这一轮, 记一笔, 看预算, 默认单价, 今天花了 } from '../程序/核心/花费.js'
import { 做守门 } from '../程序/核心/守门.js'
import { 看全部 as 看能力们, 拨 as 拨能力 } from '../程序/核心/插件表.js'
import { 设问答 } from '../程序/核心/问答.js'
import { 开一轮, 关一轮 } from '../程序/核心/请求.js'


/** 叫停：老大按停，这一轮就松手（2026-12-01）。一次一轮，进来就复位。 */
// 装宿主侧插件（2026-12-03）：每个插件一个目录，加载失败只跳过，不拦启动
let 插件们 = null
// 插件授权（2026-12-05）：外来插件第一次要挂，先问老大；批准结果写进配置，之后不再问。
const 配置路 = join(ROOT, '配置.json')
function 读配置() { try { return JSON.parse(readFileSync(配置路, 'utf8')) } catch { return {} } }
function 写配置(新) { try { writeFileSync(配置路, JSON.stringify(新, null, 2), 'utf8') } catch (e) { console.log('[审批] 配置写不进去：' + e.message) } }

async function 装插件(目标根 = 根) {
  try {
    插件们 = await 装插件们(目标根, 'E:/长命/程序/插件', (级, 文) => console.log('[' + 级 + '] ' + 文), {
      Service,
      受限令牌: true,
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

let 叫停了 = false
/** 现在有没有一轮在跑（2026-12-03）：叫停只对正在跑的那一轮有效 */
let 有轮在跑 = false
/** 正在跑的那次模型请求的中断器（2026-12-03）：点停止要立刻断，不能等这一圈跑完。 */
let 本轮中断 = null
/** 上一轮接口报的提示量（真上下文大小），压缩水位用它。 */
let 上次提示 = 0
/** 上一次装配出来的提示清单（段落/注入/历史），给「上下文占用」气泡拆账用 */
let 上次清单 = []
/** 最近一轮把什么注进去了：面板要看（2026-11-30）。 */
let 最近注入 = []

const 位置 = 读位置()
const 工作篮 = 位置.地盘
const PORT = Number(process.env.PORT || 位置.端口)
const SESSIONS = join(ROOT, 'sessions')
const CONFIG_FILE = join(ROOT, 'config.json')

// 配置审计（2026-12-08）：谁改的查不出来，就至少记下“什么时候改了什么”。
let 上次配置快照 = null
try { 上次配置快照 = JSON.parse(readFileSync(CONFIG_FILE, 'utf8')) } catch {}
try {
  watch(CONFIG_FILE, { persistent: false }, () => {
    setTimeout(() => {
      try {
        const 现 = JSON.parse(readFileSync(CONFIG_FILE, 'utf8'))
        const 键们 = new Set([...Object.keys(上次配置快照 ?? {}), ...Object.keys(现)])
        const 变 = []
        for (const k of 键们) {
          if (JSON.stringify(上次配置快照?.[k]) !== JSON.stringify(现[k])) {
            变.push(k + ' ' + JSON.stringify(上次配置快照?.[k]) + ' → ' + JSON.stringify(现[k]))
          }
        }
        if (变.length > 0) console.log('[配置] 变了（' + new Date().toLocaleTimeString('zh-CN', { hour12: false }) + '）：' + 变.join('；'))
        上次配置快照 = 现
      } catch {}
    }, 150)
  })
} catch (e) { console.log('[配置] 审计挂不上：' + String(e?.message ?? e)) }

// 家：配置里写了就用它，没写退回测试家
// 家：记忆根下面就是 茅房/人格/技能/代谢日志
const 假家根 = 位置.记忆根
const archiveRoot = (typeof 位置.茅房 === 'string' && 位置.茅房 !== '') ? resolve(位置.茅房) : join(假家根, '茅房')
// 真家根：记忆的上一层。自留地、花费账本都在这下面（2026-11-30）
const 真家根 = resolve(假家根, '..')

function readEnv() {
  try {
    const raw = readFileSync(join(ROOT, '.env'), 'utf8')
    for (const line of raw.split('\n')) {
      const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/)
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2]
    }
  } catch {
    // 没有 .env 也能起
  }
}
readEnv()

const MODELS = ['deepseek-flash', 'deepseek-v4-pro']
let DEFAULT_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-flash'

function readConfig() {
  try {
    const raw = JSON.parse(readFileSync(CONFIG_FILE, 'utf8'))
    return { model: MODELS.includes(raw.model) ? raw.model : DEFAULT_MODEL, 思考: raw.思考 !== false }
  } catch {
    return { model: DEFAULT_MODEL, 思考: true }
  }
}

function writeConfig(next) {
  const cur = readConfig()
  const merged = { ...cur, ...next }
  if (!MODELS.includes(merged.model)) merged.model = DEFAULT_MODEL
  writeFileSync(CONFIG_FILE, JSON.stringify(merged, null, 2) + '\n', 'utf8')
  return merged
}

function dayStr(date = new Date()) {
  const p = (v) => String(v).padStart(2, '0')
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`
}

const 账 = new 账本库(SESSIONS)

/** 把新事件落盘（账本）。写失败要报错、要推给页面——原文永存，不能闷声丢。 */
function 存账本(会话) {
  try {
    账.存(会话)
  } catch (e) {
    日志错('账本写入失败：' + (e?.message ?? e))
    try { 发出去({ kind: 'error', delta: '账本写不进去：' + (e?.message ?? e) }) } catch {}
  }
}

/** 从文件回放；载入后先把悬空调用补平。 */
function 灌账本(会话) {
  const 条数 = 账.灌(会话)
  try { 补这一圈的悬空(会话, () => {}) } catch {}
  try {
    console.log('[账本] 文件=' + 账.当前文件() + ' 事件=' + 会话.allEvents().length + ' 表层=' + 会话.surfaceEvents().length)
  } catch {}
  return 条数
}

/**
 * 调模型：真流式。思考走 onDelta('reason', …)，正文走 onDelta('text', …)。
 * 返回整条的 { content, tool_calls, reasoning }。
 */
async function 调模型(messages, tools, maxTokens = 2000, onDelta = () => {}) {
  const 配置 = readConfig()
  const 端点 = (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1').replace(/\/$/, '')
  // 请求体交给适配器（2026-12-03）：内核只说「要不要想、多少字」，不写字段名
  const 适配 = 根?.适配器?.取 ? 根.适配器.取(配置) : null
  if (适配 === null) throw new Error('适配器插件没挂上：根上没有 适配器.取')
  const body = 适配.拼请求({ 模型: 配置.model, 历史: messages, 工具: tools, 字数: maxTokens, 想思考: 配置.思考 === true })

  const res = await fetch(端点 + '/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}` },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`接口 ${res.status}：${(await res.text()).slice(0, 200)}`)

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buf = ''
  let 正文 = ''
  let 思考 = ''
  const 调用 = []
  const 正文闸 = new 复读闸()
  const 思考闸 = new 思考退化闸()
  let 掐了 = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buf += decoder.decode(value, { stream: true })
    const lines = buf.split('\n')
    buf = lines.pop() ?? ''
    for (const line of lines) {
      const t = line.trim()
      if (!t.startsWith('data:')) continue
      const payload = t.slice(5).trim()
      if (payload === '[DONE]') continue
      let obj
      try {
        obj = JSON.parse(payload)
      } catch {
        continue
      }
      // 用量的那一包没有正文，只有 usage
      if (obj?.usage) {
        const u = obj.usage
        总用量.提示 += Number(u.prompt_tokens) || 0
        总用量.完成 += Number(u.completion_tokens) || 0
        总用量.命中 += Number(u.prompt_cache_hit_tokens) || Number(u.prompt_tokens_details?.cached_tokens) || 0
        总用量.未中 += Number(u.prompt_cache_miss_tokens) || 0
        总用量.调用 += 1
        // 末次提示 = 这一次调用真正带进去的上下文大小（2026-12-02 修）。
        // 上面那几个是「一轮累计」，一轮里有几次工具调用就加几次，加起来能到一百万，
        // 那不是上下文。上下文只有末次提示这一个数。
        总用量.末次提示 = Number(u.prompt_tokens) || 总用量.末次提示
        总用量.末次命中 = Number(u.prompt_cache_hit_tokens) || Number(u.prompt_tokens_details?.cached_tokens) || 0
      }
      const d = obj?.choices?.[0]?.delta
      if (d === undefined) continue
      // 增量也交给适配器读（2026-12-03）：字段名不写在核心里
      const 增 = 适配.读增量(d)
      if (增.思考 !== '') {
        思考 += 增.思考
        onDelta('reason', 增.思考)
        if (思考闸.喂(增.思考)) { 掐了 = '思考段复读'; break }
      }
      if (增.正文 !== '') {
        正文 += 增.正文
        onDelta('text', 增.正文)
        if (正文闸.喂(增.正文)) { 掐了 = '正文复读'; break }
      }
      if (Array.isArray(增.工具们)) {
        for (const piece of d.tool_calls) {
          const i = Number(piece.index) || 0
          if (调用[i] === undefined) 调用[i] = { id: '', type: 'function', function: { name: '', arguments: '' } }
          if (piece.id) 调用[i].id = piece.id
          if (piece.function?.name) 调用[i].function.name += piece.function.name
          if (piece.function?.arguments) 调用[i].function.arguments += piece.function.arguments
        }
      }
    }
  }

  if (掐了 === '') {
    思考闸.收尾()
    正文闸.收尾()
    if (思考闸.触发) 掐了 = '思考段复读（收尾时才够数）'
    else if (正文闸.触发) 掐了 = '正文复读（收尾时才够数）'
  }
  if (掐了 !== '') {
    const 前 = 正文.length
    正文 = 正文闸.截断(正文)
    try { reader.cancel() } catch {}
    console.log(`[防退化] ${掐了}：正文 ${前} 字截到 ${正文.length} 字`)
    onDelta('cut', `（${掐了}，掐断了）`)
  }

  return {
    content: 正文,
    思考,
    掐了,
    tool_calls: 调用.length > 0 ? 调用.filter(Boolean) : undefined,
  }
}

/** 累计用量：每轮快照一次差值，就当这一轮花了多少。 */
const 总用量 = { 提示: 0, 完成: 0, 命中: 0, 未中: 0, 调用: 0 }

/** 调模型 + 重试：网络抽风很常见，别一次失败就放弃（2026-11-30）。 */
/**
 * 调模型 + 重试：网络抽风很常见，别一次失败就放弃（2026-11-30）。
 * 两种失败都重试：①抛错 ②接上了但正文和工具调用都空（看着像断了，其实是空回）。
 */
async function 调模型稳(messages, tools, maxTokens, onDelta) {
  let 最后错 = null
  for (let 次 = 1; 次 <= 4; 次 += 1) {
    try {
      const 果 = await 调模型(messages, tools, maxTokens, onDelta)
      const 有正文 = String(果?.content ?? "").trim() !== ""
      const 有调用 = Array.isArray(果?.tool_calls) && 果.tool_calls.length > 0
      const 有思考 = String(果?.思考 ?? 果?.reasoning ?? "").trim() !== ""
      if (有正文 || 有调用) return 果
      最后错 = new Error(有思考 ? "只出了思考，正文和工具都是空的" : "回了个空的")
      console.log(`[重试] 第 ${次} 次${有思考 ? "空回（只有思考）" : "空回"}`)
    } catch (e) {
      最后错 = e
      console.log(`[重试] 第 ${次} 次失败：${String(e?.message ?? e)}`)
    }
    if (次 < 4) await new Promise((r) => setTimeout(r, 600 * 次 + Math.random() * 400))
  }
  throw 最后错
}

const 判模型 = async (system, user, 额度 = 1200) => {
  const r = await 调模型([
    { role: 'system', content: system },
    { role: 'user', content: user },
  ], null, Math.max(800, Number(额度) || 1200)) // 判断给 1200；写摘要要更多（思考会吃额度）
  return r.content
}

const 选项 = {
  archiveRoot,
  personaHydrate: true,
  summaryBlock: true,
  // 2026-11-30 照 DSH 的开关核过一遍，同一个口径：
  // 软线 60 万提醒、硬线 65 万才压、压完留 56 万（一次清 9 万，落在 8–12 万之间）；
  // 对话至少留 8 万、一次最多切 12 万、时间闸不开；挤爆线 85 万、挤爆一次 10 万。
  softTokens: 600000, // 老大定：软线六十万提醒
  nudgeStep: 20000,
  thresholdTokens: 650000, // 硬线：只在 65 万自动收，否则全靠手动（2026-12-02 对齐）
  retainTokens: 480000, // 照 DSH
  minKeepTokens: 80000,
  keepRecentHours: 0, // 老大定：时间闸暂时不开（2026-12-02）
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
  // 越界要点头：碰地盘和允许根之外的东西，得页面上批一次（2026-11-30）
  // 越界要点头：碰地盘和允许根之外的东西，得页面上批一次（2026-11-30）
  // 这里只给配置；守门本身在建根时造（它要根上的审批服务）。
  守门配置: { 地盘: 工作篮, 允许根: 位置.允许根 },
  // 自留地：我的地方，自由写、自由跑（2026-11-30 老大给的）
  // 自留地跟「记忆」平级（家根\自留地），不是记忆里面
  自留地: resolve(假家根, "..", "自留地"),
  // 人格目录：心跳能自己改 我/相处/签名
  人格目录: join(假家根, "人格"),
  // 一天能花多少（老大定的八块）
  每日上限: Number(位置.每日上限 ?? 8),
  // 给「地盘与许可」那段用：路径和审批策略
  地盘: 工作篮,
  家根: 假家根,
  审批策略: String(位置.审批策略 ?? '问'),
}

// 先把崩溃兜住：从这一行往后，任何没接住的异常都会留栈
兜住崩溃('小宿主')

// 会话可以有好几个：每个一个根、一个账本文件（2026-11-30）
let 根 = await 建根({ id: 'kernel-' + dayStr(), archiveRoot, 允许根: 位置.允许根, 设应答方: 问页面, 设问答: 问页面一句, 宿主根: ROOT, 命令行程序: (位置.命令行程序 ?? 'pwsh'), 沙箱: { 开: (位置.沙箱开 === true), 执行器: join(位置.搬家根, '插件', '启动器-沙箱.exe'), 模式: (位置.沙箱模式 ?? 'workspace-write'), 额外根: (Array.isArray(位置.沙箱额外根) ? 位置.沙箱额外根 : []) }, ...选项 })
// 预热向量模型（2026-12-05）：第一次加载要几秒，谁先撞上谁等。启动时先把它焐热。
try {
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
  try { 根?.tools?.设落盘?.(join(位置.地盘, '.工具输出')) } catch {}
}
接上工具落盘()
try {
  根?.tools?.监听?.((动作, 名, 版) => {
    try { info(`[工具] ${动作}：${名}（第 ${版} 次变更）`) } catch {}
    发出去({ kind: 'tools', 动作, 名, 版 })
  })
} catch {}
let 会话 = 根.session
let 当前号 = 'kernel-' + dayStr()
灌账本(会话)
// 心跳：根上的服务，带开关（2026-12-01）
// 装配抽成函数：启动和开会话后都要调——开会话重建根，心跳服务是新的，不重装配就会漏醒（2026-12-10 修）。
function 装心跳() {
  try {
    const 装好了 = 根?.heartbeat?.装配({
      叫醒: 心跳醒来,
      查余额: 查余额,
      查花费: () => 今天花了(真家根),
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
// 起完做个自检：缺了哪个服务，写日志、面板能看（软启动，不拦路）
try {
  const 体检 = 看体检()
  const 缺 = 体检.filter((x) => x.好了 !== true)
  if (缺.length > 0) {
    for (const x of 缺) console.log("[体检] " + x.名 + " 没起来：" + (x.错误 ?? ""))
  } else {
    console.log("[体检] 八个服务都起来了")
  }
} catch {}
// 开机应用能力开关（2026-12-01）
try {
  const 表 = 位置.能力开关 ?? {}
  for (const [名, 开] of Object.entries(表)) 拨能力(String(名), 开 === true)
} catch {}
await 装插件()
启动记({ 家: archiveRoot, 表层: 会话.surface.nodes.length, 账本: 会话.allEvents().length })

/**
 * 开一个会话：新根、读它自己的账本。记忆和画像照旧（那是家，不是会话）。
 * @param {string} 号 会话号
 */
async function 开会话(号) {
  根 = await 建根({ id: 号, archiveRoot, 允许根: 位置.允许根, 设应答方: 问页面, 设问答: 问页面一句, 宿主根: ROOT, 命令行程序: (位置.命令行程序 ?? 'pwsh'), 沙箱: { 开: (位置.沙箱开 === true), 执行器: join(位置.搬家根, '插件', '启动器-沙箱.exe'), 模式: (位置.沙箱模式 ?? 'workspace-write'), 额外根: (Array.isArray(位置.沙箱额外根) ? 位置.沙箱额外根 : []) }, ...选项 })
  // 重建根之后必须重挂插件（2026-12-05 修）：新根上没有适配器，调模型会报「根上没有 适配器.取」。
  await 装插件(根)
  接上工具落盘()
  会话 = 根.session
  当前号 = 号
  记会话文件(号)
  灌账本(会话)
  装心跳()
  return 号
}

/** 记下当前是哪个会话，重启后能回到它。 */
function 记会话文件(号) {
  账.换(号)
}

/** 开机时回到上次那个会话。 */
function 回到上次会话() {
  try {
    const j = JSON.parse(readFileSync(join(SESSIONS, '_当前.json'), 'utf8'))
    if (typeof j?.号 === 'string' && j.号 !== '') return j.号
  } catch {}
  return null
}

/**
 * 心跳醒来：在**当前会话**里追加一条「不是老大说的」提示，跑一轮。
 * 不新开会话——上下文环境是人味的一部分。
 */
async function 心跳醒来(info) {
  try {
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
      "觉得自己哪句话不像自己了，可以改 人格\\我.md、相处.md、签名.txt——宪法不许动，那是硬闸。",
    ].join("\n")

    // 心跳这一轮也要记账：之前没记，余额掉了、已花不动
    开一轮()
    const 用量前 = { ...总用量 }
    const 结果 = await 跑一轮(根, {
      你说: 提示,
      来源: "心跳",
      调模型: (msgs, tools) => 调模型稳(msgs, tools, 4000, (kind, delta) => 发出去({ kind, delta })),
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
        const 这轮 = 算这一轮({ 提示: 提示数, 完成: 完成数, 缓存命中率: 率 }, 默认单价)
        记一笔(真家根, { 元: 这轮.元, 来源: "心跳", 命中率: 率 })
      }
    } catch {}
    关一轮()
    return String(结果?.回复 ?? "").slice(0, 160)
  } catch (e) {
    关一轮()
    console.log("[心跳] 醒来这轮炸了：" + (e?.message ?? e))
    try {
      const 目 = join(假家根, "自留地", "日志")
      mkdirSync(目, { recursive: true })
      writeFileSync(join(目, "心跳错误.log"), String(e?.stack ?? e?.message ?? e) + "\n", "utf8")
    } catch {}
    return "炸了：" + (e?.message ?? e)
  }
}

/** 查真余额：官方 /user/balance。查不到就回 null。 */
async function 查余额() {
  try {
    const 配 = 根?.models?.读 ? 根.models.读() : { 接口们: [] }
    const 名 = 配?.默认 ?? ""
    const 条 = (配?.接口们 ?? []).find((x) => x.名 === 名) ?? (配?.接口们 ?? [])[0]
    const 钥匙 = String(条?.钥匙 ?? process.env.DEEPSEEK_API_KEY ?? "")
    if (钥匙 === "") return null
    const 基 = String(条?.地址 ?? 'https://api.deepseek.com/v1').replace(/\/v1\/?$/, '')
    const r = await fetch(基 + "/user/balance", { headers: { authorization: "Bearer " + 钥匙 }, signal: AbortSignal.timeout(12000) })
    if (!r.ok) return null
    const j = await r.json()
    const 币 = (j?.balance_infos ?? [])[0] ?? {}
    return Number(币?.total_balance ?? NaN)
  } catch {
    return null
  }
}


const 路由 = new 路由表()
注册运维(路由, {
  取会话: () => 会话, dayStr,
  取根: () => 根,
  取上次清单: () => 上次清单,
  取上次提示: () => 上次提示,
  判模型, readBody,
  UI错误日志: 'E:\\长命\\logs\\ui-error.log',
  服务说明, 取选项: () => 选项, 位置,
  取最近注入: () => 最近注入, 取假家根: () => 假家根,
  看预算, 看体检, archiveRoot, 读日志最近: 最近,
})
注册内容(路由, { 位置, 工作篮, 取根: () => 根 })
注册设置(路由, {
  readConfig, writeConfig, readBody, ROOT,
  读模型配置, 写模型配置,
  取模型们: () => MODELS,
  取默认模型: () => DEFAULT_MODEL,
  设默认模型: (值) => { DEFAULT_MODEL = 值 },
  取根: () => 根,
})
注册插件(路由, { ROOT, 看体检, 看能力们, 拨能力, readBody })
注册人格(路由, { 取人格目录: () => join(假家根, '人格'), readBody })
注册会话(路由, { SESSIONS, 取当前号: () => 当前号, 读会话元, 写会话元, 取会话: () => 会话, dayStr, 开会话, readBody, 存账本 })
注册对话(路由, {
  取轮状态: () => ({ 有轮在跑, 本轮中断, 叫停了 }),
  设叫停: (v) => { 叫停了 = v },
  设轮在跑: (v) => { 有轮在跑 = v },
  答问题, 答审批, readBody,
  工作篮, 设推送, 取根: () => 根, 取会话: () => 会话, 取选项: () => 选项,
  存账本, 跑一轮, 调模型稳, 清配对, 判模型,
  取用量: () => 总用量,
  取上次提示: () => 上次提示,
  设上次提示: (v) => { 上次提示 = v; return v },
  设最近注入: (v) => { 最近注入 = v },
  设上次清单: (v) => { 上次清单 = v },
  算这一轮, 记一笔, 默认单价, 取真家根: () => 真家根,
  日志们: { warn, info, 日志错 },
})
注册心跳(路由, { 取根: () => 根, 今天花了, 取真家根: () => 真家根, 位置, 查余额, 心跳醒来 })
注册语音(路由, { 取根: () => 根, 工作篮, 位置, readBody })
注册界面(路由, { 插件目录: 'E:/长命/程序/插件/界面', readBody })
注册压缩(路由, {
  取会话: () => 会话, 取选项: () => 选项, 判模型, 压一轮, 计量, 存账本,
  设轮在跑: (v) => { 有轮在跑 = v },
  取上次提示: () => 上次提示,
  发出去,
})

const server = createServer(async (req, res) => {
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
      } catch {}
    }
  }

  if (url.pathname === '/') {
    try {
      let html = readFileSync(join(ROOT, 'public', 'index.html'), 'utf8')
      // 给脚本和样式带上版本号：换了包，浏览器一定重新拉（2026-12-01）
      try {
        const 包时 = Math.round(statSync(join(ROOT, 'public', 'bundle.js')).mtimeMs)
        html = html.replace('./bundle.js', './bundle.js?v=' + 包时).replace('./styles.css', './styles.css?v=' + 包时)
      } catch {}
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

















