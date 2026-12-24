// 模型接口配置（2026-11-30；2026-12-13 M3 配置合一）
//
// 管的是什么：几个模型接口（名字、地址、钥匙、模型名、用途），以及「哪个当默认」。
// 钥匙只待在本地文件里，**绝不进账本、绝不进上下文**——这是底线。
//
// 2026-12-13：清单搬进 配置.json（原来在 模型.json）。四份配置收成两份：
//   配置.json  结构与开关（含接口清单，但**不含钥匙**）
//   .env        钥匙（唯一的钥匙所在地）
// 钥匙在 配置.json 里只留一个变量名（钥匙环境变量），值去 .env 取。
//
// 核心不依赖框架；宿主把它包成根上的服务。

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'

/** 用途：主对话 / 判模型（水合挑段、打标）/ 摘要（压缩、折叠）。 */
export const 用途们 = Object.freeze(['主对话', '判模型', '摘要'])

/** 清单住在哪儿：跟位置配置同一份文件。 */
function 文件(根) {
  return join(根, '配置.json')
}

/** 读整份 配置.json（写回时要保住别的键：路径、开关都在里面）。 */
function 读整份(根) {
  try { return JSON.parse(readFileSync(文件(根), 'utf8').replace(/^\uFEFF/, '')) } catch { return {} }
}

function 写整份(根, 整份) {
  mkdirSync(dirname(文件(根)), { recursive: true })
  writeFileSync(文件(根), JSON.stringify(整份, null, 2) + '\n', 'utf8')
}

/**
 * 钥匙放哪个环境变量。
 * 默认接口用 DEEPSEEK_API_KEY（运行时只认这三个：KEY / BASE_URL / MODEL），
 * 其它接口按序号排 CHANGMING_KEY_N。
 */
export function 钥匙变量名(接口们 = [], 名 = '', 默认名 = '') {
  // 默认那条用 DEEPSEEK_API_KEY（运行时只认这三个变量），别的接口按自己在
  // 「非默认接口」里的次序排 CHANGMING_KEY_N。
  // 2026-12-24 修：以前按全表下标排，还把下标 0 的非默认接口也判成默认——
  // 两条接口抢同一个变量名，钥匙就串了（谁当默认谁拿着别人的钥匙）。
  if (String(名 ?? '') === String(默认名 ?? '')) return 'DEEPSEEK_API_KEY'
  let n = 0
  for (const x of 接口们) {
    const x名 = String(x?.名 ?? '')
    if (x名 === String(默认名 ?? '')) continue
    n += 1
    if (x名 === String(名 ?? '')) return 'CHANGMING_KEY_' + n
  }
  return 'CHANGMING_KEY_' + (n + 1)
}

/** 读 .env 成一表 { 变量名: 值 }。读不到就空表。 */
function 读环境(根) {
  const 表 = {}
  try {
    for (const 行 of readFileSync(join(String(根 ?? ''), '.env'), 'utf8').split(/\r?\n/)) {
      const m = 行.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/)
      if (m) 表[m[1]] = m[2]
    }
  } catch { /* 没有 .env 就空表 */ }
  return 表
}

/**
 * 读接口清单。
 * 钥匙从 .env 现取（清单里只留变量名），所以外面看到的形状跟以前一模一样。
 */
export function 读模型配置(根) {
  const 表 = 读整份(根)?.模型接口
  if (!表 || !Array.isArray(表.接口们)) return { 接口们: [], 默认: '', 用途: {} }
  const 环境 = 读环境(根)
  const 接口们 = 表.接口们.map((x) => {
    const 变量 = String(x?.钥匙环境变量 ?? '')
    const 钥匙 = (变量 !== '' ? String(环境[变量] ?? '') : '') || String(x?.钥匙 ?? '')
    return { ...x, 钥匙环境变量: 变量, 钥匙 }
  })
  return {
    接口们,
    默认: String(表.默认 ?? 接口们[0]?.名 ?? ''),
    用途: 表.用途 && typeof 表.用途 === 'object' ? 表.用途 : {},
  }
}

/**
 * 写接口清单。
 * 清单进 配置.json（**钥匙剥掉**，只留变量名）；钥匙同步进 .env。
 */
export function 写模型配置(根, 配置) {
  try {
    const 接口们 = Array.isArray(配置?.接口们) ? 配置.接口们 : []
    const 默认名 = String(配置?.默认 ?? '')
    const 整份 = 读整份(根)
    整份.模型接口 = {
      接口们: 接口们.map((x) => {
        const 出 = { ...x }
        出.钥匙环境变量 = String(出.钥匙环境变量 ?? '') || 钥匙变量名(接口们, 出.名, 默认名)
        delete 出.钥匙   // 钥匙不进 配置.json（那份要进版本库）
        return 出
      }),
      默认: 默认名,
      用途: (配置?.用途 && typeof 配置.用途 === 'object') ? 配置.用途 : {},
    }
    写整份(根, 整份)
    // 钥匙还得同步进 .env（2026-12-11）：运行时只认 process.env，不认清单里的变量名。
    同步环境(根, 配置)
    return true
  } catch {
    return false
  }
}

/**
 * 把接口的钥匙、地址、模型名同步进 .env，同时改进当前进程的环境变量。
 *
 * 为什么要有：模型调用只认 process.env.DEEPSEEK_API_KEY，从来不读清单。
 * 以前设置页改完只写清单，等于改了不生效——钥匙换了几轮，运行时用的还是旧的，
 * 而且页面上看着是「已经改好了」。2026-12-11 补上这条。
 *
 * @returns {boolean} 同步了没有
 */
export function 同步环境(根, 配置) {
  try {
    const 接口们 = Array.isArray(配置?.接口们) ? 配置.接口们 : []
    const 默认名 = String(配置?.默认 ?? '')
    const 默认 = 接口们.find((x) => x?.名 === 默认名) ?? 接口们[0]

    const 要 = {}
    if (默认 && typeof 默认 === 'object') {
      if (typeof 默认.钥匙 === 'string' && 默认.钥匙 !== '') 要.DEEPSEEK_API_KEY = 默认.钥匙
      if (typeof 默认.地址 === 'string' && 默认.地址 !== '') 要.DEEPSEEK_BASE_URL = 默认.地址
      if (typeof 默认.模型 === 'string' && 默认.模型 !== '') 要.DEEPSEEK_MODEL = 默认.模型
    }
    // 其它接口的钥匙：按自己的变量名存（2026-12-13：清单里只留变量名，值都在 .env）。
    接口们.forEach((x) => {
      if (x === 默认) return
      if (typeof x?.钥匙 !== 'string' || x.钥匙 === '') return
      const 变量 = String(x?.钥匙环境变量 ?? '') || 钥匙变量名(接口们, x?.名, 默认名)
      if (变量 === 'DEEPSEEK_API_KEY') return
      要[变量] = x.钥匙
    })
    if (Object.keys(要).length === 0) return false

    // 进程里立刻生效：模型调用每次都现读 env，改完不用重启
    for (const [键, 值] of Object.entries(要)) process.env[键] = 值

    // 落盘：保留 .env 里别的行（端口、注释），只换有值的那几行
    const 路 = join(String(根 ?? ''), '.env')
    const 旧行 = existsSync(路) ? readFileSync(路, 'utf8').split(/\r?\n/) : []
    const 换过 = new Set()
    const 新行 = 旧行.map((行) => {
      const m = 行.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/)
      if (m === null) return 行
      const 键 = m[1]
      if (!(键 in 要)) return 行
      换过.add(键)
      return 键 + '=' + 要[键]
    })
    // 去掉尾巴上的空行，免得补进来的行跟前面隔着空
    while (新行.length > 0 && String(新行[新行.length - 1]).trim() === '') 新行.pop()
    for (const [键, 值] of Object.entries(要)) if (!换过.has(键)) 新行.push(键 + '=' + 值)

    mkdirSync(dirname(路), { recursive: true })
    writeFileSync(路, 新行.join('\n').replace(/\n+$/, '') + '\n', 'utf8')
    return true
  } catch {
    return false
  }
}

/**
 * 换默认接口（2026-12-24）：把「当前用哪条接口」换掉。
 *
 * 为什么要有：以前界面上的模型下拉只改模型名，地址和钥匙还是原来那条接口的——
 * 选了别家服务商的模型，却拿旧家的钥匙去调，必然失败。
 * 现在换接口 = 地址、钥匙、模型、适配器一起跟着走。
 *
 * 钥匙不丢：旧的默认接口要把 DEEPSEEK_API_KEY 腾出来，它的钥匙挪到
 * CHANGMING_KEY_n 槽位（.env 里留着，换回来还能用）。
 *
 * @returns {{ok:boolean, 说明:string, 接口?:string, 旧默认?:string}}
 */
export function 换默认接口(根, 名) {
  try {
    const 表 = 读模型配置(根)
    const 接口们 = [...(表.接口们 ?? [])]
    const 目标 = 接口们.find((x) => String(x?.名 ?? '') === String(名 ?? ''))
    if (!目标) return { ok: false, 说明: '没有这条接口：' + 名 }
    const 旧默认 = String(表.默认 ?? '')
    const 目标名 = String(目标.名 ?? '')
    const 用过 = new Set(接口们.map((x) => String(x?.钥匙环境变量 ?? '')).filter((x) => x !== ''))
    if (旧默认 !== '' && 旧默认 !== 目标名) {
      const 旧条 = 接口们.find((x) => String(x?.名 ?? '') === 旧默认)
      // 旧默认占着 DEEPSEEK_API_KEY，得给它换个槽位，不然新默认的钥匙会盖掉它
      if (旧条 && String(旧条.钥匙环境变量 ?? '') === 'DEEPSEEK_API_KEY') {
        旧条.钥匙环境变量 = 空槽(用过)
        用过.add(旧条.钥匙环境变量)
      }
    }
    目标.钥匙环境变量 = 'DEEPSEEK_API_KEY'
    const 用途 = { ...(表.用途 ?? {}) }
    if (旧默认 !== '' && String(用途.主对话 ?? '') === 旧默认) 用途.主对话 = 目标名
    const 成 = 写模型配置(根, { 接口们, 默认: 目标名, 用途 })
    if (!成) return { ok: false, 说明: '没存上' }
    // 顶层「当前用哪个模型」也跟着换（不然界面上写着旧的，发的却是新的）
    const 新模型 = String(目标.模型 ?? '')
    if (新模型 !== '') {
      const 整份 = 读整份(根)
      整份.模型 = 新模型
      写整份(根, 整份)
    }
    return { ok: true, 说明: '换到 ' + 目标名, 接口: 目标名, 旧默认 }
  } catch (e) {
    return { ok: false, 说明: String(e?.message ?? e) }
  }
}

/** 找一个没人用的 CHANGMING_KEY_n 槽位。 */
function 空槽(用过) {
  let n = 1
  while (用过.has('CHANGMING_KEY_' + n)) n += 1
  return 'CHANGMING_KEY_' + n
}

// 模型名单的缓存（2026-12-24）：问服务商要来的名单，5 分钟内复用。
// 问失败的那次只缓存 30 秒，别把一次网不通记成半小时。
const 模型缓存 = new Map()
const 缓存毫秒 = 5 * 60 * 1000
const 失败缓存毫秒 = 30 * 1000

/**
 * 问一条接口自己有哪些模型（2026-12-24）。
 *
 * 为什么要有：模型的真名单在服务商那儿，不在本机的兜底表里。
 * 以前那张写死的表（deepseek-flash / deepseek-v4-pro）只是碰巧对上了 DeepSeek——
 * 换个服务商，它就成了两个假选项（看着能选，选了调不通）。
 * 现在直接问服务商：GET <地址>/models。
 *
 * 问不到（服务商没这个接口 / 网不通 / 超时）就回空表，界面上退回清单里那几个。
 *
 * @param {object} 接口 { 名, 地址, 钥匙 }
 * @param {number} 超时毫秒
 * @returns {Promise<string[]>}
 */
export async function 拉模型们(接口, 超时毫秒 = 8000) {
  const 地址 = String(接口?.地址 ?? '').replace(/\/+$/, '')
  const 名 = String(接口?.名 ?? '')
  if (地址 === '') return []
  const 缓存键 = 地址 + '|' + 名
  const 旧 = 模型缓存.get(缓存键)
  if (旧) {
    const 隔 = Date.now() - 旧.时
    if (隔 < (旧.们.length === 0 ? 失败缓存毫秒 : 缓存毫秒)) return 旧.们
  }
  let 们 = []
  try {
    const 头 = {}
    const 钥匙 = String(接口?.钥匙 ?? '')
    if (钥匙 !== '') 头.authorization = 'Bearer ' + 钥匙
    const r = await fetch(地址 + '/models', { headers: 头, signal: AbortSignal.timeout(超时毫秒) })
    if (r.ok) {
      const j = await r.json()
      const 数据 = Array.isArray(j?.data) ? j.data : []
      们 = 数据.map((x) => String(x?.id ?? '')).filter((x) => x !== '')
    }
  } catch {
    们 = []
  }
  模型缓存.set(缓存键, { 时: Date.now(), 们 })
  return 们
}

/**
 * 找出哪条接口有这个模型（2026-12-24）。
 * 先看清单里写的，再问接口自己（服务商那儿才是真名单）。
 *
 * @returns {Promise<object|null>}
 */
export async function 找接口有模型(接口们 = [], 名 = '') {
  const 目标 = String(名 ?? '')
  if (目标 === '') return null
  const 清单里的 = 接口们.find((x) => String(x?.名 ?? '') === 目标) ?? 接口们.find((x) => String(x?.模型 ?? '') === 目标)
  if (清单里的) return 清单里的
  for (const x of 接口们) {
    const 们 = await 拉模型们(x)
    if (们.includes(目标)) return x
  }
  return null
}

/** 给页面看的版本：钥匙只报「有没有」，不回原文。 */
export function 抹掉钥匙(配置) {
  return {
    默认: 配置.默认,
    用途: 配置.用途,
    接口们: (配置.接口们 ?? []).map((x) => ({
      名: x.名,
      地址: x.地址,
      模型: x.模型,
      // 适配器（2026-12-24）：这条接口用哪一档请求格式，页面上要能改。
      适配器: String(x.适配器 ?? ''),
      有钥匙: typeof x.钥匙 === 'string' && x.钥匙 !== '',
      钥匙尾巴: typeof x.钥匙 === 'string' && x.钥匙.length > 8 ? x.钥匙.slice(-4) : '',
    })),
  }
}

/**
 * 测一下通不通：发一句话，看它回不回。
 * @returns {Promise<{ok:boolean, 说明:string, 毫秒?:number}>}
 */
export async function 测接口(接口, 超时毫秒 = 20000) {
  const 地址 = String(接口?.地址 ?? '').replace(/\/$/, '')
  const 模型 = String(接口?.模型 ?? '')
  if (地址 === '' || 模型 === '') return { ok: false, 说明: '地址或模型名没填' }
  const 起 = Date.now()
  try {
    const 头 = { 'content-type': 'application/json' }
    if (typeof 接口?.钥匙 === 'string' && 接口.钥匙 !== '') 头.authorization = 'Bearer ' + 接口.钥匙
    const r = await fetch(地址 + '/chat/completions', {
      method: 'POST',
      headers: 头,
      body: JSON.stringify({
        model: 模型,
        messages: [{ role: 'user', content: '说一个字：好' }],
        max_tokens: 32,
      }),
      signal: AbortSignal.timeout(超时毫秒),
    })
    const 文 = await r.text()
    if (!r.ok) return { ok: false, 说明: `回了 ${r.status}：${文.slice(0, 160)}`, 毫秒: Date.now() - 起 }
    let 回 = ''
    try {
      const j = JSON.parse(文)
      回 = String(j?.choices?.[0]?.message?.content ?? '')
    } catch {
      return { ok: false, 说明: '回来的不是 JSON：' + 文.slice(0, 120), 毫秒: Date.now() - 起 }
    }
    return { ok: true, 说明: '通了，它回了「' + 回.slice(0, 40) + '」', 毫秒: Date.now() - 起 }
  } catch (e) {
    return { ok: false, 说明: String(e?.message ?? e), 毫秒: Date.now() - 起 }
  }
}
