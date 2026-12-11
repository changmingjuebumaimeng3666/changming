// 模型接口配置（2026-11-30）
//
// 管的是什么：几个模型接口（名字、地址、钥匙、模型名、用途），以及「哪个当默认」。
// 钥匙只待在本地文件里，**绝不进账本、绝不进上下文**——这是底线。
//
// 核心不依赖框架；宿主把它包成根上的服务。

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'

/** 用途：主对话 / 判模型（水合挑段、打标）/ 摘要（压缩、折叠）。 */
export const 用途们 = Object.freeze(['主对话', '判模型', '摘要'])

/** 文件在哪：跟配置.json 放一起。 */
function 文件(根) {
  return join(根, '模型.json')
}

/** 读。没有就给一份默认（只有 DeepSeek 那一条）。 */
export function 读模型配置(根) {
  try {
    const j = JSON.parse(readFileSync(文件(根), 'utf8'))
    if (Array.isArray(j?.接口们)) return {
      接口们: j.接口们,
      默认: String(j.默认 ?? j.接口们[0]?.名 ?? ''),
      用途: j.用途 && typeof j.用途 === 'object' ? j.用途 : {},
    }
  } catch {
    // 落到默认
  }
  return {
    接口们: [],
    默认: '',
    用途: {},
  }
}

/** 写。 */
export function 写模型配置(根, 配置) {
  try {
    mkdirSync(dirname(文件(根)), { recursive: true })
    writeFileSync(文件(根), JSON.stringify(配置, null, 2) + '\n', 'utf8')
    // 钥匙还得同步进 .env（2026-12-11）：运行时只认 process.env，不认这份 json。
    同步环境(根, 配置)
    return true
  } catch {
    return false
  }
}

/**
 * 把「默认接口」的钥匙、地址、模型名同步进 .env，同时改进当前进程的环境变量。
 *
 * 为什么要有：模型调用只认 process.env.DEEPSEEK_API_KEY，从来不读 模型.json。
 * 以前设置页改完只写这份 json，等于改了不生效——钥匙换了几轮，运行时用的还是旧的，
 * 而且页面上看着是「已经改好了」。2026-12-11 补上这条。
 *
 * @returns {boolean} 同步了没有
 */
export function 同步环境(根, 配置) {
  try {
    const 接口们 = Array.isArray(配置?.接口们) ? 配置.接口们 : []
    const 默认 = 接口们.find((x) => x?.名 === 配置?.默认) ?? 接口们[0]
    if (!默认 || typeof 默认 !== 'object') return false

    const 要 = {}
    if (typeof 默认.钥匙 === 'string' && 默认.钥匙 !== '') 要.DEEPSEEK_API_KEY = 默认.钥匙
    if (typeof 默认.地址 === 'string' && 默认.地址 !== '') 要.DEEPSEEK_BASE_URL = 默认.地址
    if (typeof 默认.模型 === 'string' && 默认.模型 !== '') 要.DEEPSEEK_MODEL = 默认.模型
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

/** 给页面看的版本：钥匙只报「有没有」，不回原文。 */
export function 抹掉钥匙(配置) {
  return {
    默认: 配置.默认,
    用途: 配置.用途,
    接口们: (配置.接口们 ?? []).map((x) => ({
      名: x.名,
      地址: x.地址,
      模型: x.模型,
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
    return { ok: true, 说明: `通了，它回了「${回.slice(0, 40)}」`, 毫秒: Date.now() - 起 }
  } catch (e) {
    return { ok: false, 说明: String(e?.message ?? e), 毫秒: Date.now() - 起 }
  }
}
