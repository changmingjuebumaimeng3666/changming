// 插件 · 通行证（2026-12-08）
// 干什么：给长命一张“限时通行证”——临时拨开沙箱，办完自动关回，全程留痕。
// 为什么做成工具：工具只能在对话里由我发起，落点固定、可审计；HTTP 口会被命令顺手调用，等于没管。
// 崩了会怎样：开机自检发现“开了没关”，自动把沙箱开回来并记一条。
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 记审计 as 写审计, 求审计路 } from '../../核心/审计.js'
import { 静默 } from '../../核心/日志.js'
import { 开通行证, 关通行证, 挂通行证留痕 } from '../../核心/通行证状态.js'

export const 名 = '通行证'
export const 说明 = '限时拨开沙箱（sandbox_pass），自动关回，写审计'

// 位置从自己的字节推（2026-12-11）：以前写死盘符，换台机器就断，审计也跟着丢。
const 这里 = dirname(fileURLToPath(import.meta.url))
const 长命根 = resolve(这里, '..', '..', '..')
const 配置路 = join(长命根, '小宿主', '配置.json')
const 工作台模块 = new URL('../../核心/工作台.js', import.meta.url).href

/** 审计文件：跟着配置里的记忆根走；配置读不出就退回默认位置，不留在代码里。 */
function 算审计路() {
  const 配 = 读配置()
  const 根 = (配 && typeof 配['记忆根'] === 'string' && 配['记忆根'] !== '') ? 配['记忆根'] : join(长命根, '家', '记忆')
  return 求审计路(根, '沙箱通行.jsonl')
}

/** 留痕失败的最后一声：模块级拿不到 apply 里的记，挂上之后补进来。 */
let 喊 = () => {}

function 读配置() {
  try { return JSON.parse(readFileSync(配置路, 'utf8').replace(/^\uFEFF/, '')) } catch { return null }
}
function 写配置(开) {
  try {
    const j = 读配置()
    if (j === null) return false
    j['沙箱开'] = 开
    if (typeof j['沙箱模式'] !== 'string') j['沙箱模式'] = 'workspace-write'
    writeFileSync(配置路, JSON.stringify(j, null, 2) + '\n', 'utf8')
    return true
  } catch { return false }
}
function 记审计(行) {
  const 路 = 算审计路()
  if (写审计(路, 行)) return true
  // 配置指向的那条路写不下，退回默认位置再试一次；还不行就喊，别静默丢掉一次越界记录。
  const 默认 = 求审计路(join(长命根, '家', '记忆'), '沙箱通行.jsonl')
  if (默认 !== 路 && 写审计(默认, 行)) return true
  喊('通行证：审计写不下去，这次没留痕（' + 路 + '）')
  return false
}
function 读审计() {
  try {
    return readFileSync(算审计路(), 'utf8').split('\n').filter((x) => x.trim() !== '').map((x) => { try { return JSON.parse(x) } catch { return null } }).filter(Boolean)
  } catch { return [] }
}
/** 最后一条是“开”且没配对的“关”，说明通行证还挂着。 */
function 还挂着() {
  const 行们 = 读审计()
  for (let i = 行们.length - 1; i >= 0; i -= 1) {
    if (行们[i].动作 === '关') return null
    if (行们[i].动作 === '开') return 行们[i]
  }
  return null
}
/** 本机时区的「今天」（YYYY-MM-DD）。审计里的 时 是 UTC 的 ISO 串，
 *  直接 slice(0,10) 会在北京时间早上八点前把「今天」算成昨天（2026-12-31）。 */
function 本地日(时) {
  const d = 时 === undefined ? new Date() : new Date(时)
  if (Number.isNaN(d.getTime())) return ''
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
function 今天开了几次() {
  const 日 = 本地日()
  return 读审计().filter((x) => x.动作 === '开' && 本地日(x.时) === 日).length
}

export default {
  inject: ['tools'],
  apply(ctx, config = {}) {
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    喊 = 记
    // 2026-12-25 修：拨沙箱要拨到这个根的环境上。
    // 12-22 环境分离之后，不带环的 设沙箱() 改的是「默认环境」，主脑的 ctx.环境 纹丝不动
    // —— 通行证记着「开了」，命令却还照旧走沙箱（node --test 起不了子进程那种 EPERM）。
    const 环 = ctx?.环境 ?? undefined
    const 设沙箱到根 = async (开) => {
      const { 设沙箱 } = await import(工作台模块)
      设沙箱({ 开, 模式: 'workspace-write' }, 环)
    }
    let 定时器 = null
    let 当前 = null // { 分钟, 原因, 到 }

    // 守门放行的每一笔都从这儿留痕（2026-12-12）：通行证期间不弹卡，但不能没记录。
    挂通行证留痕((行) => 记审计(行))

    const 关回 = async (谁) => {
      try {
        await 设沙箱到根(true)
      } catch (e) { 静默(e, '插件') }
      写配置(true)
      // 通行证一关，守门立刻恢复弹卡（核心那份状态也清掉）
      关通行证()
      记审计({ 动作: '关', 触发: 谁, 挂了多久分钟: 当前?.分钟 ?? null })
      记('通行证：已关回（' + 谁 + '）')
      当前 = null
      定时器 = null
    }

    // 开机自检：上次崩在半路，开了没关 → 自动关回（2026-12-08 修：既改配置，也改运行时）
    // 注意：apply 是同步的，这里用异步 IIFE，不能直接写 await
    void (async () => {
      try {
        const 悬 = 还挂着()
        const 配 = 读配置()
        if (悬) {
          await 设沙箱到根(true)
          写配置(true)
          关通行证()
          记审计({ 动作: '关', 触发: '开机自检', 说明: '上次开了没关，自动恢复', 原定分钟: 悬.分钟 ?? null })
          记('通行证：开机自检发现上次没关回，已恢复沙箱')
        } else if (配 && 配['沙箱开'] === false) {
          await 设沙箱到根(true)
          写配置(true)
          记审计({ 动作: '关', 触发: '开机自检（配置不一致）' })
          记('通行证：配置里沙箱是关的但没有对应通行证，已拉回')
        }
      } catch (e) { 静默(e, '插件') }
    })()

    ctx.tools.注册(
      {
        name: 'sandbox_pass',
        description: '临时拨开沙箱，办完自动关回。只用于写账本、改配置这类必须的活，不用于普通命令。',
        parameters: {
          type: 'object',
          properties: {
            minutes: { type: 'number', description: '要开几分钟，1 到 30（越界会被夹回来）' },
            reason: { type: 'string', description: '为什么要开（原样写进审计）' },
          },
          required: ['minutes', 'reason'],
        },
      },
      async ({ minutes, reason }) => {
        const 因 = String(reason ?? '').trim()
        if (因 === '') return '得说清楚为什么要开。'
        if (当前 !== null) return '已经有一张通行证在用，还剩 ' + Math.max(0, Math.round((当前.到 - Date.now()) / 60000)) + ' 分钟。'
        if (今天开了几次() >= 97) return '今天已经开过很多次了，明天再说。'

        let 要 = Number(minutes)
        let 夹 = ''
        if (!Number.isFinite(要)) 要 = 5
        if (要 < 1) { 要 = 1; 夹 = '（被夹到 1 分钟）' }
        if (要 > 30) { 要 = 30; 夹 = '（被夹到 30 分钟）' }

        try {
          await 设沙箱到根(false)
        } catch (e) {
          return '拨不动运行时沙箱：' + String(e?.message ?? e)
        }
        写配置(false)
        当前 = { 分钟: 要, 原因: 因, 到: Date.now() + 要 * 60000 }
        // 核心那份状态同步开（2026-12-12）：守门和工具的安全检查都问它，
        // 开了之后越界不再弹审批卡，但每一笔照样留痕。
        开通行证({ 分钟: 要, 原因: 因 })
        记审计({ 动作: '开', 分钟: 要, 原因: 因 })
        记('通行证：开了 ' + 要 + ' 分钟，原因：' + 因)
        if (定时器 !== null) clearTimeout(定时器)
        定时器 = setTimeout(() => { void 关回('到期') }, 要 * 60000)
        定时器.unref?.()
        return '开好了，' + 要 + ' 分钟' + 夹 + '，到点自动关回。'
      },
      { 用法: '要写账本、改配置这类必须动边界的事，用 sandbox_pass；办完不用管，到点自动关。', 超时: 15000 },
    )
    记('通行证已挂上：sandbox_pass')
  },
}
