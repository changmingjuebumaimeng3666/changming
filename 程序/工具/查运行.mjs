#!/usr/bin/env node
// 长命 · 查运行（2027-01-01）
//
// 一次运行散在六个地方：账本、宿主日志、花费账、任务输出、审计、心跳日志。
// 这个工具按一次运行把它们一次捞回来——不用猜、不用翻。
//
//   node 程序\工具\查运行.mjs --最近
//   node 程序\工具\查运行.mjs --运行号 run-20270101-1612-01
//
// 位置跟宿主同一个口径（2027-01-02）：配置默认读 小宿主\配置.json；DSH_HOST_ROOT 指到哪儿
// 就读哪儿的 配置.json（隔离实例在 <家>\宿主\配置.json）；DSH_MEM_ROOT / DSH_WORK_ROOT /
// DSH_LOG_DIR 跟宿主一样能盖掉配置里的路径。显式参数 --家 / --地盘 / --日志 永远优先。
//
// 退出码：0 捞到了；9 查无此记录（程序\核心\退出码.js；以前退 1，撞了「验收不过」）。

import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 认 } from '../核心/退出码.js'

const 根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

function 取参(argv) {
  const 出 = {}
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i]
    if (!a.startsWith('--')) continue
    const 值 = argv[i + 1]
    if (值 === undefined || 值.startsWith('--')) { 出[a.slice(2)] = true; continue }
    出[a.slice(2)] = 值
    i += 1
  }
  return 出
}
const 参 = 取参(process.argv.slice(2))

// 配置根（2027-01-02）：跟宿主（小宿主\宿主\位置.js）同一个口径——DSH_HOST_ROOT 指到哪儿就读哪儿的 配置.json。
// 以前硬读 小宿主\配置.json：隔离实例（起临时实例 / 跑一轮 --家）不传 --家 就会捞到生产那本账。
const 配置根 = process.env.DSH_HOST_ROOT && String(process.env.DSH_HOST_ROOT) !== ''
  ? resolve(String(process.env.DSH_HOST_ROOT))
  : join(根, '小宿主')
function 配置() {
  try {
    return JSON.parse(readFileSync(join(配置根, '配置.json'), 'utf8').replace(/^\uFEFF/, ''))
  } catch { return {} }
}
const 配 = 配置()
// 环境覆盖（2027-01-02）：隔离实例的 记忆根/地盘 靠 DSH_MEM_ROOT / DSH_WORK_ROOT 指过去。
// 优先级跟宿主一样：显式参数 > 环境变量 > 配置.json > 默认。
const 环境记忆根 = String(process.env.DSH_MEM_ROOT ?? '').trim()
const 环境地盘 = String(process.env.DSH_WORK_ROOT ?? '').trim()
const 记忆根 = 环境记忆根 !== '' ? 环境记忆根 : String(配?.记忆根 ?? join(根, '家', '记忆'))
const 家根 = String(参['家'] ?? resolve(记忆根, '..'))
const 地盘 = String(参['地盘'] ?? (环境地盘 !== '' ? 环境地盘 : (配?.地盘 ?? join(根, '工作篮'))))
const 日志目录 = String(参['日志'] ?? process.env.DSH_LOG_DIR ?? join(根, '日志'))

function 读行(文件) {
  try {
    if (!existsSync(文件)) return []
    return readFileSync(文件, 'utf8').split('\n').map((行) => 行.trim()).filter((行) => 行 !== '')
  } catch { return [] }
}
function 挑(行们, 轮) {
  const 出 = []
  for (const 行 of 行们) {
    try {
      const j = JSON.parse(行)
      if (轮 !== null && j?.轮 === 轮) 出.push(j)
    } catch { /* 不是 JSON 的行不算 */ }
  }
  return 出
}
function 今天() {
  const d = new Date()
  const p = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** 运行记录：家\自留地\日志\运行\run-*.json */
function 取记录(号) {
  const 目 = join(家根, '自留地', '日志', '运行')
  try {
    if (!existsSync(目)) return null
    const 名们 = readdirSync(目).filter((n) => n.endsWith('.json')).sort().reverse()
    if (号) {
      const 文件 = join(目, 号 + '.json')
      if (!existsSync(文件)) return null
      return JSON.parse(readFileSync(文件, 'utf8'))
    }
    if (名们.length === 0) return null
    return JSON.parse(readFileSync(join(目, 名们[0]), 'utf8'))
  } catch { return null }
}

const 号 = 参['运行号'] ? String(参['运行号']) : ''
const 记录 = 取记录(号)
if (记录 === null) {
  process.stderr.write('没有这次运行的记录' + (号 ? '：' + 号 : '') + '\n')
  // 查无此记录（2027-01-02）：以前退 1，撞了「验收不过」——脚本会把「查不到」读成「验收没过」。
  // 名字走 认()：没登记按内部错（fail-closed），不会静默退 0。
  process.exit(认('查无此记录'))
}
const 轮 = 记录?.轮 ?? null

const 结果 = {
  运行号: 记录.运行号,
  轮,
  状态: 记录.状态,
  退出码: 记录.退出码,
  失败原因: 记录.失败原因,
  起: 记录.起,
  止: 记录.止,
  耗时秒: 记录.耗时秒,
  轮数: 记录.轮数,
  工具调用: 记录.工具调用,
  审批: 记录.审批,
  产物: 记录.产物,
  花费: 记录.花费,
  用量: 记录.用量,
  宿主日志: 挑(读行(join(日志目录, `${今天()}.jsonl`)), 轮),
  花费账: 挑(读行(join(家根, '自留地', '日志', `花费-${今天()}.jsonl`)), 轮),
  审计: [
    ...挑(读行(join(家根, '记忆', '审计', '沙箱审计.jsonl')), 轮),
    ...挑(读行(join(家根, '记忆', '审计', '沙箱通行.jsonl')), 轮),
    ...挑(读行(join(家根, '审计', '沙箱审计.jsonl')), 轮),
  ],
  任务输出: (() => {
    const 目 = join(地盘, '.临时', '任务')
    try {
      if (!existsSync(目)) return []
      const 名们 = readdirSync(目).filter((n) => 轮 !== null && n.includes(String(轮)))
      return 名们.map((n) => {
        let 文 = ''
        try { 文 = readFileSync(join(目, n), 'utf8') } catch { /* 读不到就空 */ }
        return { 文件: n, 内容: 文.slice(-4000) }
      })
    } catch { return [] }
  })(),
  账本: (() => {
    const 文件 = String(记录?.账本?.文件 ?? '')
    const 起 = Number(记录?.账本?.起 ?? 0)
    const 止 = Number(记录?.账本?.止 ?? 0)
    if (文件 === '') return []
    const 全部 = 读行(文件).map((行) => { try { return JSON.parse(行) } catch { return null } }).filter(Boolean)
    return 止 > 起 ? 全部.slice(起, 止) : 全部.slice(起)
  })(),
}

if (参['json'] === true || 参['json'] === 'true') {
  process.stdout.write(JSON.stringify(结果, null, 2) + '\n')
} else {
  process.stdout.write('【' + 结果.状态 + '】退出码 ' + 结果.退出码 + '　运行号 ' + 结果.运行号 + '　轮 ' + String(轮) + '\n')
  if (结果.失败原因) process.stdout.write('失败原因：' + 结果.失败原因 + '\n')
  process.stdout.write('宿主日志 ' + 结果.宿主日志.length + ' 行 · 花费账 ' + 结果.花费账.length + ' 行 · 审计 ' + 结果.审计.length + ' 行 · 任务输出 ' + 结果.任务输出.length + ' 个 · 账本 ' + 结果.账本.length + ' 条\n')
}
process.exit(0)
