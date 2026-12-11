// 配置（2026-12-10 从 server.js 拆出来）
// 管三份配置的读写和审计：配置.json（位置/授权）、config.json（模型+思考）、.env（钥匙）。

import { readFileSync, writeFileSync, watch } from 'node:fs'
import { join } from 'node:path'
import { 静默, 报一次 } from './日志.js'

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
  const CONFIG_FILE = join(ROOT, 'config.json')

  /** 读配置.json（位置/授权）。 */
  function 读配置() { try { return JSON.parse(readFileSync(配置路, 'utf8')) } catch (e) { if (e?.code !== 'ENOENT') 报一次(e, '配置-读配置.json'); return {} } }
  function 写配置(新) { try { writeFileSync(配置路, JSON.stringify(新, null, 2), 'utf8') } catch (e) { console.log('[审批] 配置写不进去：' + e.message) } }

  /** 读 config.json（模型 + 思考开关）。 */
  function readConfig() {
    try {
      const raw = JSON.parse(readFileSync(CONFIG_FILE, 'utf8'))
      return { model: MODELS.includes(raw.model) ? raw.model : 默认模型, 思考: raw.思考 !== false }
    } catch (e) {
      // 2026-12-11（复审）：读不出来就按默认跑，最像撒谎的一处——非「文件不存在」必须喊一声。
      if (e?.code !== 'ENOENT') 报一次(e, '配置-读config.json')
      return { model: 默认模型, 思考: true }
    }
  }

  function writeConfig(next) {
    const cur = readConfig()
    const merged = { ...cur, ...next }
    if (!MODELS.includes(merged.model)) merged.model = 默认模型
    writeFileSync(CONFIG_FILE, JSON.stringify(merged, null, 2) + '\n', 'utf8')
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

  /** 挂 config.json 的审计 watcher：谁改的查不出来，至少记下什么时候改了什么。 */
  function 挂配置审计() {
    let 上次配置快照 = null
    try { 上次配置快照 = JSON.parse(readFileSync(CONFIG_FILE, 'utf8')) } catch (e) { 静默(e, '配置') }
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
          } catch (e) { 静默(e, '配置') }
        }, 150)
      })
    } catch (e) { console.log('[配置] 审计挂不上：' + String(e?.message ?? e)) }
  }

  return { 读配置, 写配置, readConfig, writeConfig, readEnv, 挂配置审计 }
}
