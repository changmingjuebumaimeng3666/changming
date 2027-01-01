#!/usr/bin/env node
// 程序 · 工具 · 一条龙（2027-01-01）
//
// 一条命令跑完一整套：清单 → 逐条任务 → 逐条判据 → 结构化输出 → 汇总。
//
// 为什么要有：跑一轮、排队、判据、结构化输出都是零件；
// 外面项目要的是「一条命令跑完一整套」，还得自己拼参数——拼错一次就白跑。
// 这份配置把整套写下来，放进版本控制里能 diff、能 review。
//
//   node 程序\工具\一条龙.mjs --配置 配置.json [--json] [--过程]
//   node 程序\工具\一条龙.mjs --配置 配置.json --json > 结果.json
//
// 配置长这样（字段都能省，省了就走默认）：
//
//   {
//     "名": "长命回归",
//     "清单": "任务.txt",                       // 或 "任务们": [{ "任务": "甲", "判据": "判据-甲.json" }]
//     "判据": "判据.json",                       // 全批共用的判据（每条可覆盖）
//     "档": "对话", "授权档": "工作区", "允许": false, "超时秒": 900,
//     "家": "D:/临时/家", "钱包": "D:/临时/钱包", // 隔离实例（不写就临时家）
//     "输出": "结果.json",                       // 只作提示：告诉人汇总可以重定向到哪儿
//     "遇错即停": false,
//     "schema": "我的.schema.json"               // 额外按契约把关
//   }
//
// 相对路径一律按**这份配置所在目录**解析——换个目录跑也不会找不着文件。
//
// 这个程序**自己不写任何文件**：汇总走 stdout，要留档就重定向（> 结果.json）。
// 理由有二：一条龙是拿来读和算的，落盘交给 shell 更顺手也更安全；
// 而且「写文件」这种能力留在外面，工具自己就不必持有它。
//
// 退出码：全过 0；有没成的 8；这份配置本身坏了 5；输出不合契约 6。

import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 读清单, 跑批条 } from './批量.mjs'
import { 造汇总 } from '../核心/输出.js'
import { 讲判据 } from '../核心/判据.js'
import { 校, 读schema, 讲毛病 } from '../核心/schema.js'

const 根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const 内置schema = join(根, '程序', '工具', '输出.schema.json')
const 内置排队schema = join(根, '程序', '工具', '输出-排队.schema.json')

function 说(str) { process.stderr.write(String(str) + '\n') }
function 出(str) { process.stdout.write(String(str) + '\n') }

function 取参(argv) {
  const 出 = {}
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i]
    if (!a.startsWith('--')) continue
    const 名 = a.slice(2)
    const 值 = argv[i + 1]
    if (值 === undefined || 值.startsWith('--')) { 出[名] = true; continue }
    出[名] = 值
    i += 1
  }
  return 出
}

/** 相对路径按基准目录解析（基准目录 = 这份配置所在目录）。 */
function 照基准(基准, 路径) {
  const s = String(路径 ?? '').trim()
  if (s === '') return ''
  return isAbsolute(s) ? resolve(s) : resolve(基准, s)
}

/** 校一份输出对不对得上 schema。 */
function 校输出(值, 路径, 标签) {
  if (!路径) return { 过: true }
  let 表
  try { 表 = 读schema(路径) }
  catch (e) { 说(标签 + '的 schema 读不了：' + String(e?.message ?? e)); return { 过: false } }
  const 果 = 校(值, 表)
  if (!果.过) 说(标签 + '不合契约：' + 讲毛病(果))
  return 果
}

const 参 = 取参(process.argv.slice(2))
const 文件 = String(参['配置'] ?? 参['p'] ?? '').trim()
if (文件 === '') {
  说('用法：node 程序\工具\一条龙.mjs --配置 <配置.json> [--json] [--过程]')
  process.exit(5)
}

const 全 = resolve(文件)
let 表
try {
  表 = JSON.parse(readFileSync(全, 'utf8').replace(/^\uFEFF/, ''))
} catch (e) {
  说('这份配置读不了：' + String(e?.message ?? e))
  process.exit(5)
}
if (!表 || typeof 表 !== 'object' || Array.isArray(表)) {
  说('这份配置要是一个对象（名字 + 清单/任务们）：' + 全)
  process.exit(5)
}

const 基准 = dirname(全)
const 名 = String(表.名 ?? '一条龙')
// 流式（2027-01-01）：配置文件里写「流式」或命令行给 --流式 都算。
// stdout 变成 NDJSON：每条任务的事件一行（带 序/任务/会话号），最后一行是汇总。
const 要流式 = 参['流式'] === true || 参['流式'] === 'true' || 表.流式 === true
const 要JSON = 参['json'] === true || 参['json'] === 'true' || 要流式
const 要过程 = 参['过程'] === true || 参['过程'] === 'true'

// 任务们：清单 + 直接写的任务们
const 任务们 = []
try {
  if (表.清单 !== undefined && String(表.清单).trim() !== '') {
    任务们.push(...读清单(照基准(基准, 表.清单)))
  }
  if (Array.isArray(表.任务们)) 任务们.push(...表.任务们)
} catch (e) {
  说('清单读不了：' + String(e?.message ?? e))
  process.exit(5)
}
if (任务们.length === 0) {
  说('这份配置里没有任务：写「清单」或「任务们」——' + 全)
  process.exit(5)
}

const 家目录 = 表.家 !== undefined && String(表.家).trim() !== ''
  ? 照基准(基准, 表.家)
  : mkdtempSync(join(tmpdir(), '长命一条龙-'))
const 钱包根 = 表.钱包 !== undefined && String(表.钱包).trim() !== '' ? 照基准(基准, 表.钱包) : undefined
const 档 = String(表.档 ?? '对话')
const 档位 = String(表.授权档 ?? '')
const 允许 = 表.允许 === true
const 超时毫秒 = Math.max(5, Number(表.超时秒 ?? 900)) * 1000
const 遇错即停 = 表.遇错即停 === true
const 判据路径 = 照基准(基准, 表.判据)
const schema路径 = 表.schema !== undefined && String(表.schema).trim() !== '' ? 照基准(基准, 表.schema) : ''
const 留档 = 表.输出 !== undefined && String(表.输出).trim() !== '' ? 照基准(基准, 表.输出) : ''

// 流式时 stdout 只放 JSON 行，那句人话挪去 stderr（免得混进机器读的那份里）。
if (!要JSON) 出('一条龙：' + 名 + '（' + 任务们.length + ' 条）')
else if (要流式) 说('一条龙：' + 名 + '（' + 任务们.length + ' 条）')

const 批 = await 跑批条({
  任务们,
  家目录,
  钱包根,
  档,
  档位,
  允许,
  超时毫秒,
  判据: 判据路径,
  家根也认: 档 === '目标',
  遇错即停,
  要过程,
  流式: 要流式,
  事件: 要流式 ? (件) => 出(JSON.stringify(件)) : null,
  说,
  进度: (记录, 序) => {
    if (要JSON) return
    出(`【${序}/${任务们.length}】${记录.状态} · 退出码 ${记录.退出码}`)
    if (记录.答复 !== '') 出(记录.答复)
    if (记录.验收) 出(讲判据(记录.验收))
  },
})

const 汇总 = 造汇总({ 总: 批.总, 成: 批.成, 败: 批.败, 退出码: 批.败 === 0 ? 0 : 8, 家目录, 任务们: 批.任务们 })

// schema 把关：每条任务各校一份，汇总再校一份。
let 过了 = true
if (schema路径 !== '') {
  for (const 条 of 汇总.任务们) {
    const { 序, ...纯 } = 条
    const 果 = 校输出(纯, schema路径, '第 ' + 条.序 + ' 条')
    if (!果.过) 过了 = false
  }
}
const 汇总果 = 校输出(汇总, 内置排队schema, '汇总')
if (!汇总果.过) 过了 = false

// 流式：最后一行是汇总（单行，NDJSON 的最后一行）；不流式时照旧给人看。
if (要JSON) {
  出(要流式 ? JSON.stringify(汇总) : JSON.stringify(汇总, null, 2))
} else {
  出('—— ' + 批.总 + ' 条：' + 批.成 + ' 成 ' + 批.败 + ' 败 ——')
  出(JSON.stringify(汇总, null, 2))
}
if (留档 !== '') 说('[一条龙] 要留档就重定向：node 程序\工具\一条龙.mjs --配置 ' + 全 + ' --json > ' + 留档)
说('[一条龙] 运行记录在 ' + join(家目录, '自留地', '日志', '运行'))
if (!过了) {
  说('输出不合契约：那是长命自己的毛病（退出码 6）')
  process.exit(6)
}
process.exit(批.败 === 0 ? 0 : 8)
