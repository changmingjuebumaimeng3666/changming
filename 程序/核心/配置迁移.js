// 配置合一迁移（2026-12-13，M3）
//
// 以前小宿主里有四份配置，语义还重叠：
//   配置.json    位置与开关
//   config.json   模型 + 思考开关
//   模型.json     接口清单（带明文钥匙）
//   .env          钥匙
//
// 现在收成两份：**配置.json（结构与开关）+ .env（钥匙）**。
//
// 规矩：
//   · 读到旧文件就迁移，迁移完写回新地方，旧文件归档（改名，不删——删了就回不去了）。
//   · 钥匙绝不进 配置.json（那份要进版本库）。值只留在 .env，清单里只留变量名。
//   · 幂等：旧文件归档后就不再被读到，跑第二遍什么都不做。
//   · 写回失败就不归档——宁可留着旧文件，也别把配置弄丢。
import { readFileSync, writeFileSync, existsSync, renameSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { 静默, 报一次 } from './日志.js'
import { 钥匙变量名 } from './模型配置.js'

/** 读一个 JSON 文件。读不出来或不是对象，返回 null。 */
function 读JSON(路) {
  try {
    const j = JSON.parse(readFileSync(路, 'utf8').replace(/^\uFEFF/, ''))
    return (j && typeof j === 'object' && !Array.isArray(j)) ? j : null
  } catch {
    return null
  }
}

/** .env 读成一表 { 变量名: 值 }。 */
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

/** .env 补几个变量（只补没写过的，不覆盖已有的）。 */
function 补环境(根, 要) {
  const 键们 = Object.keys(要 ?? {})
  if (键们.length === 0) return []
  const 路 = join(String(根 ?? ''), '.env')
  const 已有 = 读环境(根)
  const 缺的 = 键们.filter((k) => 已有[k] === undefined || 已有[k] === '')
  if (缺的.length === 0) return []
  try {
    mkdirSync(dirname(路), { recursive: true })
    const 旧行 = existsSync(路) ? readFileSync(路, 'utf8').split(/\r?\n/) : []
    while (旧行.length > 0 && String(旧行[旧行.length - 1]).trim() === '') 旧行.pop()
    for (const k of 缺的) 旧行.push(k + '=' + 要[k])
    writeFileSync(路, 旧行.join('\n') + '\n', 'utf8')
    return 缺的
  } catch (e) {
    静默(e, '配置迁移-写env')
    return []
  }
}

/** 归档名不撞车：config.json.已迁移-20261213，重了就加 -2、-3。 */
function 归档名(根, 名, 日期) {
  const 基 = 名 + '.已迁移-' + 日期
  let 候选 = 基
  let n = 1
  while (existsSync(join(根, 候选))) { n += 1; 候选 = 基 + '-' + n }
  return 候选
}

/**
 * 迁移一次。
 * @returns {{迁移了:boolean, 说明:string, 迁了啥:string[], 归档们:{原:string,归档:string}[], 钥匙去处:{名:string,变量:string,已有:boolean}[]}}
 */
export function 迁移配置({ 根, 今天 } = {}) {
  const 配置路 = join(根, '配置.json')
  const 旧配置路 = join(根, 'config.json')
  const 旧模型路 = join(根, '模型.json')
  const 标 = 今天 instanceof Date ? 今天 : new Date()
  const 日期 = [标.getFullYear(), String(标.getMonth() + 1).padStart(2, '0'), String(标.getDate()).padStart(2, '0')].join('')

  const 迁了啥 = []
  const 归档们 = []
  const 钥匙去处 = []

  const 有旧配置 = existsSync(旧配置路)
  const 有旧模型 = existsSync(旧模型路)
  if (!有旧配置 && !有旧模型) {
    return { 迁移了: false, 说明: '没有旧配置要迁（已经是两份了）', 迁了啥, 归档们, 钥匙去处 }
  }

  let 整份 = 读JSON(配置路) ?? {}

  // --- 旧 config.json：模型 + 思考 ---
  if (有旧配置) {
    const 旧 = 读JSON(旧配置路)
    if (旧 !== null) {
      if (typeof 旧.model === 'string' && 旧.model !== '') { 整份.模型 = 旧.model; 迁了啥.push('模型') }
      if (typeof 旧.思考 === 'boolean') { 整份.思考 = 旧.思考; 迁了啥.push('思考') }
    }
  }

  // --- 旧 模型.json：接口清单（钥匙剥掉，值先去 .env 落脚） ---
  if (有旧模型) {
    const 旧 = 读JSON(旧模型路)
    if (旧 !== null && Array.isArray(旧.接口们)) {
      const 接口们 = 旧.接口们
      const 默认名 = String(旧.默认 ?? 接口们[0]?.名 ?? '')
      const 已有 = 读环境(根)
      const 要写 = {}
      const 清单 = 接口们.map((x) => {
        const 名 = String(x?.名 ?? '')
        const 变量 = 钥匙变量名(接口们, 名, 默认名)
        const 钥匙 = typeof x?.钥匙 === 'string' ? x.钥匙 : ''
        if (钥匙 !== '') {
          const 已有值 = String(已有[变量] ?? '')
          // .env 里已经有就别覆盖——那是运行时的真相，界面里改过的也在那儿。
          if (已有值 === '') 要写[变量] = 钥匙
          钥匙去处.push({ 名, 变量, 已有: 已有值 !== '' })
        }
        const 出 = { ...x }
        出.钥匙环境变量 = 变量
        delete 出.钥匙   // 钥匙不进 配置.json
        return 出
      })
      整份.模型接口 = {
        接口们: 清单,
        默认: 默认名,
        用途: (旧.用途 && typeof 旧.用途 === 'object') ? 旧.用途 : {},
      }
      迁了啥.push('模型接口')
      补环境(根, 要写)
    }
  }

  // --- 写回新地方（写不成就别归档） ---
  try {
    mkdirSync(dirname(配置路), { recursive: true })
    writeFileSync(配置路, JSON.stringify(整份, null, 2) + '\n', 'utf8')
  } catch (e) {
    报一次(e, '配置迁移-写回')
    return { 迁移了: false, 说明: '写回 配置.json 失败，旧文件原样留着（没归档）', 迁了啥, 归档们, 钥匙去处 }
  }

  // --- 归档旧文件：改名，不删 ---
  for (const [原路, 名] of [[旧配置路, 'config.json'], [旧模型路, '模型.json']]) {
    if (!existsSync(原路)) continue
    const 去 = 归档名(根, 名, 日期)
    try {
      renameSync(原路, join(根, 去))
      归档们.push({ 原: 名, 归档: 去 })
    } catch (e) {
      静默(e, '配置迁移-归档')
    }
  }

  return {
    迁移了: true,
    说明: '四份配置收成两份：配置.json + .env（归档了 ' + 归档们.length + ' 个旧文件）',
    迁了啥,
    归档们,
    钥匙去处,
  }
}
