// 技能（2026-11-30）
//
// 干什么用的：把「这类事该怎么做、有哪些坑」写成一份份 markdown，挂在书架上，
// 用到的时候按需取一份进上下文，不用的时候不占地方。
//
// 为什么不在系统提示里全写：写不下，每轮都花钱。技能是书，工具用法是贴在墙上的便条。
//
// 过期怎么办（用户担心的）：每份技能自己写「最后核对：YYYY-MM-DD」。
// 读的时候把「多少天没核过」一起报出来；超过 30 天就提醒一句「先照实测验一遍再用」。

import { readFileSync, writeFileSync, readdirSync, existsSync, statSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

/** 技能目录：跟家同级（<家>/技能）。 */
export function 技能目录(archiveRoot) {
  const 根 = String(archiveRoot ?? '').replace(/[\\/]茅房[\\/]?$/, '')
  return join(根, '技能')
}

/** 从正文里抠出「最后核对：YYYY-MM-DD」那一行。 */
function 取核对日(文) {
  const m = String(文).match(/最后核对[：:]\s*(\d{4}-\d{2}-\d{2})/)
  return m ? m[1] : ''
}

/** 从正文里抠出第一段说明（取第一个非标题、非元信息的行）。 */
function 取说明(文) {
  for (const 行 of String(文).split('\n')) {
    const s = 行.trim()
    if (s === '' || s.startsWith('#') || s.startsWith('最后核对') || s.startsWith('>')) continue
    return s.slice(0, 80)
  }
  return ''
}

function 天数(日) {
  if (日 === '') return null
  const t = Date.parse(日 + 'T00:00:00')
  if (Number.isNaN(t)) return null
  return Math.floor((Date.now() - t) / 86400000)
}

/** 列技能：名字、一句说明、多少天没核对。 */
export function 列技能(archiveRoot) {
  const 目录 = 技能目录(archiveRoot)
  if (!existsSync(目录)) return { 目录, 技能们: [] }
  const 技能们 = []
  for (const 名 of readdirSync(目录)) {
    if (!名.endsWith('.md')) continue
    try {
      const 文 = readFileSync(join(目录, 名), 'utf8')
      const 日 = 取核对日(文)
      技能们.push({ 名: 名.slice(0, -3), 说明: 取说明(文), 核对日: 日, 天数: 天数(日), 字: 文.length })
    } catch {
      // 读不到的跳过
    }
  }
  技能们.sort((a, b) => a.名.localeCompare(b.名))
  return { 目录, 技能们 }
}

/** 读一份技能。返回正文 + 过期提醒。 */
export function 读技能(archiveRoot, 名) {
  const 目录 = 技能目录(archiveRoot)
  const 干净 = String(名 ?? '').trim().replace(/\.md$/i, '')
  if (干净 === '' || /[\\/]/.test(干净) || 干净.includes('..')) {
    return { ok: false, 错误: '技能名不对' }
  }
  const 文件 = join(目录, 干净 + '.md')
  if (!existsSync(文件)) {
    const 有 = existsSync(目录) ? readdirSync(目录).filter((x) => x.endsWith('.md')).map((x) => x.slice(0, -3)) : []
    return { ok: false, 错误: `没有这份技能：${干净}${有.length ? `（有：${有.join('、')}）` : '（目录里一份都没有）'}` }
  }
  const 文 = readFileSync(文件, 'utf8')
  const 日 = 取核对日(文)
  const 天 = 天数(日)
  const 提醒 = 天 === null
    ? '这份技能没写「最后核对」日期，用之前先照实测验一遍，别照抄。'
    : 天 > 30
      ? `这份技能最后一次核对是 ${日}（${天} 天前），超过一个月了——先照实测验一遍再用，别照抄。`
      : `这份技能最后核对是 ${日}（${天} 天前）。`
  return { ok: true, 文本: 文, 核对日: 日, 天数: 天, 提醒, 文件 }
}

/** 今天 YYYY-MM-DD。 */
function 今天() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * 写一份技能：落 md 手册（2026-12-23 阶段三）。
 * 正文里没写「最后核对」就补今天的日期——过期提醒靠这一行。
 */
export function 写技能(archiveRoot, 名, 正文) {
  const 目录 = 技能目录(archiveRoot)
  const 干净 = String(名 ?? '').trim().replace(/\.md$/i, '')
  if (干净 === '' || /[\\/]/.test(干净) || 干净.includes('..')) return { ok: false, 错误: '技能名不对' }
  let 文 = String(正文 ?? '').trim()
  if (文 === '') return { ok: false, 错误: '没给技能正文' }
  if (!/最后核对[：:]\s*\d{4}-\d{2}-\d{2}/.test(文)) 文 += '\n\n最后核对：' + 今天() + '\n'
  try {
    mkdirSync(目录, { recursive: true })
    writeFileSync(join(目录, 干净 + '.md'), 文, 'utf8')
  } catch (e) {
    return { ok: false, 错误: '写不进去：' + (e?.message ?? e) }
  }
  return { ok: true, 文件: join(目录, 干净 + '.md') }
}

/**
 * 找相关技能（2026-12-23 阶段三）：关键词匹配，宁缺毋滥。
 * 技能名直接出现在任务里 = 直接命中（权重 2）；否则说明里 2 字以上的词命中 = 弱命中（权重 1）。
 */
export function 找相关技能(archiveRoot, 任务, 上限 = 3) {
  const { 技能们 } = 列技能(archiveRoot)
  if (技能们.length === 0) return []
  const 文 = String(任务 ?? '')
  const 命中 = []
  for (const s of 技能们) {
    if (文.includes(s.名)) { 命中.push({ 名: s.名, 权重: 2 }); continue }
    const 词们 = 关键词们(s.说明)
    if (词们.some((词) => 文.includes(词))) 命中.push({ 名: s.名, 权重: 1 })
  }
  命中.sort((a, b) => b.权重 - a.权重)
  return 命中.slice(0, 上限).map((s) => s.名)
}

/** 把一句说明切成关键词：中文按 2 字滑窗（无空格分词，滑窗最稳），英文按词。 */
function 关键词们(文) {
  const 词 = new Set()
  for (const s of String(文 ?? '').match(/[\u4e00-\u9fa5]+/g) ?? []) {
    for (let i = 0; i + 2 <= s.length; i++) 词.add(s.slice(i, i + 2))
  }
  for (const w of String(文 ?? '').match(/[a-zA-Z]+/g) ?? []) {
    if (w.length >= 2) 词.add(w.toLowerCase())
  }
  return [...词]
}

/** 召回技能：找相关 + 读全文拼成一段。没相关返回空串。 */
export function 召回技能(archiveRoot, 任务, 上限 = 2) {
  const 名们 = 找相关技能(archiveRoot, 任务, 上限)
  if (名们.length === 0) return ''
  const 段 = []
  for (const 名 of 名们) {
    const r = 读技能(archiveRoot, 名)
    if (r.ok) 段.push(`【技能·${名}】\n${r.文本.trim()}`)
  }
  return 段.join('\n\n')
}
