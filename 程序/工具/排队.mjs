#!/usr/bin/env node
// 程序 · 工具 · 排队（2027-01-01）
//
// 一次跑一批任务：一条命令进去，一批判决出来。
//
// 为什么要有：无头批处理最自然的形态就是排队——串行跑（同一时刻一个工位，本来就是串的），
// 每条任务一个独立会话、一份运行记录、一个退出码。不用多实例、不用隔离，
// 因为串行本来就没有并发冲突。
//
//   node 程序\工具\排队.mjs --清单 任务.txt [--家 D:\临时\试] [--钱包 D:\临时\钱包]
//                              [--授权档 只读|工作区|完全] [--档 对话|干活|目标] [--允许] [--json] [--过程]
//                              [--验收 判据.json] [--output-schema [schema.json]]
//   node 程序\工具\排队.mjs --任务 "第一件" --任务 "第二件"
//
// 清单：文本文件（每行一个任务；空行和 # 开头的行跳过）或 JSON 数组文件。
//
// 退出码：全过 0；有没成的 8（每条任务自己的码在明细里）。

import { readFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 跑无头 } from './临时实例.mjs'
import { 读判据, 找判据, 跑判据, 讲判据 } from '../核心/判据.js'
import { 造结果, 造汇总 } from '../核心/输出.js'
import { 校, 读schema, 讲毛病 } from '../核心/schema.js'

const 根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
// 内置 schema（2027-01-01）：--output-schema 不带路径时用它。
const 内置schema = join(根, '程序', '工具', '输出.schema.json')
const 内置排队schema = join(根, '程序', '工具', '输出-排队.schema.json')

/** 校一份输出对不对得上 schema。校不过就说清哪儿不对。 */
function 校输出(值, 路径, 标签) {
  if (!路径) return { 过: true }
  let 表
  try { 表 = 读schema(路径) }
  catch (e) { 说(标签 + '的 schema 读不了：' + String(e?.message ?? e)); return { 过: false } }
  const 果 = 校(值, 表)
  if (!果.过) 说(标签 + '不合契约：' + 讲毛病(果))
  return 果
}

function 取参(argv) {
  const 出 = {}
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i]
    if (!a.startsWith('--')) continue
    const 名 = a.slice(2)
    const 值 = argv[i + 1]
    if (值 === undefined || 值.startsWith('--')) {
      出[名] = 出[名] === undefined ? true : (Array.isArray(出[名]) ? [...出[名], true] : [出[名], true])
      continue
    }
    // 同一个参数给多次 → 收成数组（比如 --任务 给几条）
    if (出[名] === undefined) 出[名] = 值
    else if (Array.isArray(出[名])) 出[名] = [...出[名], 值]
    else 出[名] = [出[名], 值]
    i += 1
  }
  return 出
}

function 说(str) { process.stderr.write(String(str) + '\n') }
function 出(str) { process.stdout.write(String(str) + '\n') }

function 读清单(文件) {
  const 文 = readFileSync(String(文件), 'utf8')
  if (/\.json$/i.test(String(文件))) {
    const 表 = JSON.parse(文)
    if (!Array.isArray(表)) throw new Error('JSON 清单要是一个数组')
    return 表
      .map((x) => (typeof x === 'string' ? x : String(x?.任务 ?? x?.task ?? '')))
      .map((x) => x.trim())
      .filter((x) => x !== '')
  }
  return 文.split(/\r?\n/).map((行) => 行.trim()).filter((行) => 行 !== '' && !行.startsWith('#'))
}

const 参 = 取参(process.argv.slice(2))

const 任务们 = []
try {
  if (参['清单']) 任务们.push(...读清单(参['清单']))
  if (参['任务'] !== undefined) {
    const 一批 = Array.isArray(参['任务']) ? 参['任务'] : [参['任务']]
    for (const t of 一批) if (String(t).trim() !== '') 任务们.push(String(t).trim())
  }
} catch (e) {
  说('清单读不了：' + String(e?.message ?? e))
  process.exit(5)
}
if (任务们.length === 0) {
  说('用法：node 程序\工具\排队.mjs --清单 <文件> [--家 <目录>] [--钱包 <目录>] [--授权档 只读|工作区|完全] [--json]')
  说('      node 程序\工具\排队.mjs --任务 "第一件" --任务 "第二件"')
  process.exit(5)
}

const 家目录 = 参['家'] ? resolve(String(参['家'])) : mkdtempSync(join(tmpdir(), '长命排队-'))
const 钱包根 = 参['钱包'] ? resolve(String(参['钱包'])) : undefined
const 档 = String(参['档'] ?? '对话')
const 允许 = 参['允许'] === true || 参['允许'] === 'true'
const 超时毫秒 = Math.max(5, Number(参['超时'] ?? 900)) * 1000
const 要JSON = 参['json'] === true || 参['json'] === 'true'
const 要过程 = 参['过程'] === true || 参['过程'] === 'true'
const 时刻 = Date.now().toString(36)

const 结果们 = []
for (let 序 = 1; 序 <= 任务们.length; 序 += 1) {
  const 任务 = 任务们[序 - 1]
  // 每条任务一个会话：上下文互不相见，账本各写各的。
  const 会话号 = 'q-' + 时刻 + '-' + String(序).padStart(2, '0')
  // 判据（2027-01-01）：一条任务一份判决——它自己没过，就是它自己不过。
  const 判据源 = 找判据({
    指定: String(参['验收'] ?? ''),
    任务,
    家根: 家目录,
    家根也认: 档 === '目标',
  })
  const 跑出 = await 跑无头({
    家目录,
    任务,
    档,
    允许,
    超时毫秒,
    会话号,
    档位: String(参['授权档'] ?? ''),
    钱包根,
    JSON输出: true,
  })
  let 体 = null
  try { 体 = JSON.parse(String(跑出.标准输出 ?? '').trim()) } catch { /* 不是 JSON 就按退出码算 */ }
  let 码 = 跑出.码 === null ? 2 : Number(跑出.码)
  // 判据：这一条自己成了，才轮到「过没过」。判据不过 → 退出码 1（验收不过）。
  let 验收 = null
  if (判据源 && 码 === 0) {
    try {
      const 判据 = 读判据(判据源.路径)
      验收 = await 跑判据(判据, { 工作目录: process.cwd() })
      if (!验收.过) {
        码 = 1
        for (const 条 of (验收.条目们 ?? []).filter((t) => !t.过了)) 说('  ✗ ' + 条.说明 + '：' + 条.原因)
      }
    } catch (e) {
      说('判据读不了：' + String(e?.message ?? e))
      码 = 5
    }
  }
  // 固定结构（2027-01-01）：跟跑一轮的是同一个形状——
  // 外面脚本不用分「跑一轮」和「排队」两套写法。
  const 记录 = 造结果({
    序,
    工具: '跑一轮',
    任务,
    状态: String(体?.状态 ?? (跑出.码 === null ? '超时' : '内部错')),
    退出码: 码,
    答复: String(体?.答复 ?? ''),
    运行号: String(体?.运行号 ?? ''),
    会话号: String(体?.会话号 ?? 会话号),
    验收,
  })
  结果们.push(记录)
  if (!要JSON) {
    出(`【${序}/${任务们.length}】${记录.状态} · 退出码 ${码}`)
    if (记录.答复 !== '') 出(记录.答复)
    if (验收) 出(讲判据(验收))
  }
  // 过程：默认只在没成的时候摊出来（成了的话那一屏插件日志只是吵）
  if (要过程 || 码 !== 0) {
    for (const 行 of String(跑出.标准错误 ?? '').split('\n')) {
      if (行.trim() !== '') 说('[过程 ' + 序 + '] ' + 行)
    }
  }
}

const 成 = 结果们.filter((r) => r.退出码 === 0).length
const 败 = 结果们.length - 成
const 汇总 = 造汇总({ 总: 结果们.length, 成, 败, 退出码: 败 === 0 ? 0 : 8, 家目录, 任务们: 结果们 })
const 要schema = 参['output-schema'] !== undefined
if (要JSON || 要schema) {
  // schema 校验（2027-01-01）：每条任务各校一份（跟跑一轮同一个形状），汇总再校一份。
  let 过了 = true
  if (要schema) {
    const 路径 = 参['output-schema'] === true ? 内置schema : String(参['output-schema'])
    for (const 条 of 汇总.任务们) {
      // 「序」是排队长特有的编号，不属于「一条任务的结果」——
      // 校结果的时候把它剥掉（结果结构跟跑一轮是同一个形状）。
      const { 序, ...纯 } = 条
      const 果 = 校输出(纯, 路径, '第 ' + 条.序 + ' 条')
      if (!果.过) 过了 = false
    }
    const 汇总果 = 校输出(汇总, 内置排队schema, '汇总')
    if (!汇总果.过) 过了 = false
  }
  出(JSON.stringify(汇总, null, 2))
  if (!过了) {
    说('输出不合契约：那是长命自己的毛病（退出码 6）')
    process.exit(6)
  }
} else {
  出('—— ' + 结果们.length + ' 条：' + 成 + ' 成 ' + 败 + ' 败 ——')
  说('[排队] 运行记录在 ' + join(家目录, '自留地', '日志', '运行'))
}
process.exit(败 === 0 ? 0 : 8)
