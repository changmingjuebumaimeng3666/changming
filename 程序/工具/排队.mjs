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
//                              [--验收 判据.json]
//   node 程序\工具\排队.mjs --任务 "第一件" --任务 "第二件"
//
// 清单：文本文件（每行一个任务；空行和 # 开头的行跳过）或 JSON 数组文件。
//
// 退出码：全过 0；有没成的 8（每条任务自己的码在明细里）。

import { readFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { 跑无头 } from './临时实例.mjs'
import { 读判据, 找判据, 跑判据, 讲判据 } from '../核心/判据.js'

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
  const 出 = await 跑无头({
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
  try { 体 = JSON.parse(String(出.标准输出 ?? '').trim()) } catch { /* 不是 JSON 就按退出码算 */ }
  let 码 = 出.码 === null ? 2 : Number(出.码)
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
  const 记录 = {
    序,
    任务,
    状态: String(体?.状态 ?? (出.码 === null ? '超时' : '内部错')),
    退出码: 码,
    答复: String(体?.答复 ?? ''),
    运行号: String(体?.运行号 ?? ''),
    会话号: String(体?.会话号 ?? 会话号),
    验收: 验收 ? { 过: 验收.过, 总: 验收.总, 过数: 验收.过数 } : null,
  }
  结果们.push(记录)
  if (!要JSON) {
    出(`【${序}/${任务们.length}】${记录.状态} · 退出码 ${码}`)
    if (记录.答复 !== '') 出(记录.答复)
    if (验收) 出(讲判据(验收))
  }
  // 过程：默认只在没成的时候摊出来（成了的话那一屏插件日志只是吵）
  if (要过程 || 码 !== 0) {
    for (const 行 of String(出.标准错误 ?? '').split('\n')) {
      if (行.trim() !== '') 说('[过程 ' + 序 + '] ' + 行)
    }
  }
}

const 成 = 结果们.filter((r) => r.退出码 === 0).length
const 败 = 结果们.length - 成
if (要JSON) {
  出(JSON.stringify({ 总: 结果们.length, 成, 败, 退出码: 败 === 0 ? 0 : 8, 家目录, 任务们: 结果们 }, null, 2))
} else {
  出('—— ' + 结果们.length + ' 条：' + 成 + ' 成 ' + 败 + ' 败 ——')
  说('[排队] 运行记录在 ' + join(家目录, '自留地', '日志', '运行'))
}
process.exit(败 === 0 ? 0 : 8)
