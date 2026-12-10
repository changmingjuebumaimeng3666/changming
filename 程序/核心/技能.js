// 技能（2026-11-30）
//
// 干什么用的：把「这类事该怎么做、有哪些坑」写成一份份 markdown，挂在书架上，
// 用到的时候按需取一份进上下文，不用的时候不占地方。
//
// 为什么不在系统提示里全写：写不下，每轮都花钱。技能是书，工具用法是贴在墙上的便条。
//
// 过期怎么办（老大担心的）：每份技能自己写「最后核对：YYYY-MM-DD」。
// 读的时候把「多少天没核过」一起报出来；超过 30 天就提醒一句「先照实测验一遍再用」。

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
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
