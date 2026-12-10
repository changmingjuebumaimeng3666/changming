// 插件 · 通行证（2026-12-08）
// 干什么：给长命一张“限时通行证”——临时拨开沙箱，办完自动关回，全程留痕。
// 为什么做成工具：工具只能在对话里由我发起，落点固定、可审计；HTTP 口会被命令顺手调用，等于没管。
// 崩了会怎样：开机自检发现“开了没关”，自动把沙箱开回来并记一条。
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

export const 名 = '通行证'
export const 说明 = '限时拨开沙箱（sandbox_pass），自动关回，写审计'

const 配置路 = 'E:\\长命\\小宿主\\配置.json'
const 审计目录 = 'E:\\长命\\家\\记忆\\审计'
const 审计路 = join(审计目录, '沙箱通行.jsonl')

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
  try {
    mkdirSync(审计目录, { recursive: true })
    appendFileSync(审计路, JSON.stringify({ 时: new Date().toISOString(), ...行 }) + '\n', 'utf8')
  } catch {}
}
function 读审计() {
  try {
    return readFileSync(审计路, 'utf8').split('\n').filter((x) => x.trim() !== '').map((x) => { try { return JSON.parse(x) } catch { return null } }).filter(Boolean)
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
function 今天开了几次() {
  const 日 = new Date().toISOString().slice(0, 10)
  return 读审计().filter((x) => x.动作 === '开' && String(x.时).slice(0, 10) === 日).length
}

export default {
  inject: ['tools'],
  apply(ctx, config = {}) {
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    let 定时器 = null
    let 当前 = null // { 分钟, 原因, 到 }

    const 关回 = async (谁) => {
      try {
        const { 设沙箱 } = await import('file:///E:/长命/程序/核心/工作台.js')
        设沙箱({ 开: true, 模式: 'workspace-write' })
      } catch {}
      写配置(true)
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
        const { 设沙箱 } = await import('file:///E:/长命/程序/核心/工作台.js')
        if (悬) {
          设沙箱({ 开: true, 模式: 'workspace-write' })
          写配置(true)
          记审计({ 动作: '关', 触发: '开机自检', 说明: '上次开了没关，自动恢复', 原定分钟: 悬.分钟 ?? null })
          记('通行证：开机自检发现上次没关回，已恢复沙箱')
        } else if (配 && 配['沙箱开'] === false) {
          设沙箱({ 开: true, 模式: 'workspace-write' })
          写配置(true)
          记审计({ 动作: '关', 触发: '开机自检（配置不一致）' })
          记('通行证：配置里沙箱是关的但没有对应通行证，已拉回')
        }
      } catch {}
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
          const { 设沙箱 } = await import('file:///E:/长命/程序/核心/工作台.js')
          设沙箱({ 开: false, 模式: 'workspace-write' })
        } catch (e) {
          return '拨不动运行时沙箱：' + String(e?.message ?? e)
        }
        写配置(false)
        当前 = { 分钟: 要, 原因: 因, 到: Date.now() + 要 * 60000 }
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
