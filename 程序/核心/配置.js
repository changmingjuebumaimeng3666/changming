// 配置（2026-12-10 从 server.js 拆出来；2026-12-13 M3 配置合一）
//
// 现在只管两份：配置.json（位置/授权/模型/思考/接口清单）、.env（钥匙）。
// 原来的 config.json（模型+思考）和 模型.json（接口清单）在 2026-12-13 合并进 配置.json，
// 旧文件由 配置迁移.js 读到就迁移、迁移完归档。

import { readFileSync, watch, existsSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { 静默, 报一次 } from './日志.js'
import { 原子写 } from './落盘.js'

const MODELS = ['deepseek-flash', 'deepseek-v4-pro']
let 默认模型 = process.env.DEEPSEEK_MODEL || 'deepseek-flash'

/** 当前默认模型（设置页要读）。 */
export function 看默认模型() { return 默认模型 }
/** 改默认模型（设置页要写）。空值不动。 */
export function 设默认模型(值) { if (typeof 值 === 'string' && 值 !== '') 默认模型 = 值 }
/** 可选的模型清单（设置页要读）。 */
export function 看模型们() { return MODELS }

export function 造配置(ROOT) {
  const 配置路 = join(ROOT, '配置.json')

  /** 读配置.json（位置/授权）。只有文件真的不存在才照样板复制；坏了就报错，绝不覆盖。 */
  function 读配置() {
    let 原文 = ''
    try {
      原文 = readFileSync(配置路, 'utf8').replace(/^\uFEFF/, '')
    } catch (e) {
      if (e?.code !== 'ENOENT') {
        const 错 = new Error('配置.json 读不了：' + (e?.message ?? e))
        错.cause = e
        报一次(错, '配置-读配置.json')
        throw 错
      }
      // 没有配置就照样板复制一份（2026-12-14）：样板里有模型接口清单。
      // 光有位置没有接口，起来是能起来，但没模型可调——那是「能装不能用」。
      try {
        const 样板 = join(ROOT, '配置.example.json')
        if (existsSync(样板)) {
          copyFileSync(样板, 配置路)
          return JSON.parse(readFileSync(配置路, 'utf8').replace(/^\uFEFF/, ''))
        }
      } catch (e2) { 静默(e2, '配置') }
      return {}
    }
    try {
      return JSON.parse(原文)
    } catch (e) {
      const 错 = new Error('配置.json 解析失败，原文件没有改动：' + (e?.message ?? e))
      错.cause = e
      报一次(错, '配置-读配置.json')
      throw 错
    }
  }
  function 写配置(新) {
    try {
      原子写(配置路, JSON.stringify(新, null, 2))
    } catch (e) {
      const 错 = new Error('配置写不进去：' + (e?.message ?? e))
      错.cause = e
      报一次(错, '配置-写配置')
      throw 错
    }
  }

  /** 读模型与思考开关（2026-12-13：原来在 config.json，现在在 配置.json 里）。 */
  function readConfig() {
    const 配 = 读配置()
    const 模 = String(配.模型 ?? '')
    return { model: MODELS.includes(模) ? 模 : 默认模型, 思考: 配.思考 !== false }
  }

  function writeConfig(next) {
    const cur = readConfig()
    const merged = { ...cur, ...next }
    if (!MODELS.includes(merged.model)) merged.model = 默认模型
    // 写回整份配置.json——路径、开关都在里面，不能只写两个键把别的抹掉。
    const 配 = 读配置()
    配.模型 = merged.model
    配.思考 = merged.思考 !== false
    写配置(配)
    return merged
  }

  /** 读 .env 到 process.env（没有也能起）。 */
  function readEnv() {
    try {
      const raw = readFileSync(join(ROOT, '.env'), 'utf8')
      for (const line of raw.split('\n')) {
        const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/)
        if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2]
      }
    } catch (e) { 静默(e, '配置') }
  }

  /** 挂 配置.json 的审计 watcher：谁改的查不出来，至少记下什么时候改了什么。 */
  function 挂配置审计() {
    // 2026-12-13：盯的键缩到「模型 / 思考 / 接口清单」——位置路径改了不算开关变了，
    // 全量比对会把一大坨路径刷屏，反而看不见真正改了什么。
    const 盯的 = ['模型', '思考', '模型接口']
    let 上次配置快照 = null
    const 取快照 = () => {
      try {
        const 全 = JSON.parse(readFileSync(配置路, 'utf8'))
        const 出 = {}
        for (const k of 盯的) 出[k] = 全?.[k]
        return 出
      } catch (e) { 静默(e, '配置'); return null }
    }
    上次配置快照 = 取快照()
    try {
      watch(配置路, { persistent: false }, () => {
        setTimeout(() => {
          try {
            const 现 = 取快照()
            if (现 === null) return
            const 变 = []
            for (const k of 盯的) {
              if (JSON.stringify(上次配置快照?.[k]) !== JSON.stringify(现[k])) {
                变.push(k + ' ' + JSON.stringify(上次配置快照?.[k]) + ' → ' + JSON.stringify(现[k]))
              }
            }
            if (变.length > 0) console.log('[配置] 变了（' + new Date().toLocaleTimeString('zh-CN', { hour12: false }) + '）：' + 变.join('；'))
            上次配置快照 = 现
          } catch (e) { 静默(e, '配置') }
        }, 150)
      })
    } catch (e) { console.log('[配置] 审计挂不上：' + String(e?.message ?? e)) }
  }

  return { 读配置, 写配置, readConfig, writeConfig, readEnv, 挂配置审计 }
}
