#!/usr/bin/env node
// 长命 · 跑一轮（2027-01-01）
//
// 一次任务，跑完就退，退出码带语义。
//
//   node 程序\工具\跑一轮.mjs --任务 "把 X 做了" [--档 对话|干活|目标] [--超时 900] [--json] [--允许]
//                                   [--验收 <判据.json>] [--流式] [--续 <会话号>] [--家 <目录>]
//
// 流式（2027-01-01）：--流式 → stdout 是 NDJSON：每个 SSE 事件一行（原样事件对象），
//   最后一行是最终结果（跟 --json 同一份固定结构）。自带 --json 语义；schema 只校最后那份结果。
// 续会话（2027-01-01）：--续 <会话号> 要配 --家：在那个家里找 sessions\<号>.jsonl（宿主同一口径洗号），
//   找不到就是 5（续不上）——不悄悄开一本新账装续上了。
//
// 它连的是**已经在跑**的宿主（默认 127.0.0.1:8123，端口从 小宿主\配置.json 读）：
//   · 不起新进程 → 不抢端口、不碰生产的家与账本；
//   · 审批卡自己答（默认一律拒，加 --允许 才放行）→ 不用干等 120 秒；
//   · 跑完从宿主要一份运行记录（run.json），判决和退出码原样带出来。
//
// 退出码（程序\核心\退出码.js）：
//   0 完成 / 1 验收不过 / 2 超时或被叫停 / 3 超预算 / 4 被审批拒绝
//   5 起不来 / 6 内部错 / 7 宿主忙（上一轮还在跑）
//
// 规矩：stdout 只打结果（--json 时是 JSON），过程与毛病走 stderr。

import { readFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 读判据, 找判据, 跑判据, 讲判据 } from '../核心/判据.js'
import { 找旧会话, 讲续不上 } from '../核心/续会话.js'
import { 造结果 } from '../核心/输出.js'
import { 校, 读schema, 讲毛病 } from '../核心/schema.js'

const 根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

// 内置 schema（2027-01-01）：--output-schema 不带路径时用它。
const 内置schema = join(根, '程序', '工具', '输出.schema.json')
const 内置排队schema = join(根, '程序', '工具', '输出-排队.schema.json')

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

const 参 = 取参(process.argv.slice(2))

function 说(str) { process.stderr.write(String(str) + '\n') }
function 出(str) { process.stdout.write(String(str) + '\n') }

function 端口() {
  if (参['端口']) return Number(参['端口'])
  try {
    const 配 = JSON.parse(readFileSync(join(根, '小宿主', '配置.json'), 'utf8').replace(/^\uFEFF/, ''))
    return Number(配?.端口) || 8123
  } catch { return 8123 }
}

// 基址：连哪个宿主。给了 --家 就改成连那个临时实例（2027-01-01）。
let 基址 = `http://127.0.0.1:${端口()}`

/** 读 SSE：把帧收下来，同时把审批卡自己答了。 */
async function 跑(任务, 档, 超时毫秒, 允许, 流式 = false) {
  const 体 = { messages: [{ role: 'user', content: 任务 }] }
  if (档 === '干活') 体.mode = 'work'
  if (档 === '目标') 体.目标 = true
  const 答 = await fetch(基址 + '/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(体),
  })
  if (答.status === 409) {
    const 文 = await 答.text()
    let 体2 = {}
    try { 体2 = JSON.parse(文) } catch { /* 不是 JSON 也认 */ }
    return { 忙: true, 状态: 409, 答复: '', 事件: [], 错: 体2?.错误 ?? 文 }
  }
  if (答.status === 429) {
    // 预算闸（2027-01-01）：超预算 → 退出码 3。这不是「起不来」，是「不许再花钱」。
    const 文 = await 答.text()
    let 体2 = {}
    try { 体2 = JSON.parse(文) } catch { /* 不是 JSON 也认 */ }
    return {
      忙: false,
      超预算: true,
      状态: 429,
      退出码: Number(体2?.退出码 ?? 3),
      答复: '',
      事件: [],
      花费: 体2?.花费 ?? null,
      错: 体2?.错误 ?? ('宿主说今天花超了：' + 文.slice(0, 300)),
    }
  }
  if (!答.ok) {
    const 文 = await 答.text()
    return { 忙: false, 状态: 答.status, 答复: '', 事件: [], 错: '宿主回了个 ' + 答.status + '：' + 文.slice(0, 300) }
  }
  const 读 = 答.body.getReader()
  const 解 = new TextDecoder()
  let 缓 = ''
  let 正文 = ''
  const 事件 = []
  const 死线 = Date.now() + 超时毫秒
  while (Date.now() < 死线) {
    const { done, value } = await Promise.race([
      读.read(),
      new Promise((决) => setTimeout(() => 决({ done: true, value: undefined }), Math.max(200, 死线 - Date.now()))),
    ])
    if (done) break
    缓 += 解.decode(value, { stream: true })
    let 切 = 缓.indexOf('\n\n')
    while (切 >= 0) {
      const 段 = 缓.slice(0, 切)
      缓 = 缓.slice(切 + 2)
      const 净 = 段.trim()
      if (净.startsWith('data: ')) {
        const 原 = 净.slice(6).trim()
        if (原 !== '' && 原 !== '[DONE]') {
          let 件 = null
          try { 件 = JSON.parse(原) } catch { /* 不是 JSON 的帧不算 */ }
          if (件 !== null) {
            事件.push(件)
            // 流式：收到一条就吐一行（NDJSON），不等跑完。
            if (流式 === true) { try { process.stdout.write(JSON.stringify(件) + '\n') } catch (e) { /* 写不出去算了 */ } }
            if (件.kind === 'text') 正文 += String(件.delta ?? '')
            if (件.kind === 'approval') {
              // 审批自己答：默认拒（fail-closed），加了 --允许 才放行这一次。
              try {
                await fetch(基址 + '/approve', {
                  method: 'POST',
                  headers: { 'content-type': 'application/json' },
                  body: JSON.stringify({ id: 件.id, 允许: 允许 === true }),
                })
              } catch (e) { 说('审批没答上：' + String(e?.message ?? e)) }
            }
            if (件.kind === 'ask') {
              try {
                await fetch(基址 + '/answer', {
                  method: 'POST',
                  headers: { 'content-type': 'application/json' },
                  body: JSON.stringify({ id: 件.id, 答案: '' }),
                })
              } catch (e) { 说('提问没答上：' + String(e?.message ?? e)) }
            }
          }
        }
      }
      切 = 缓.indexOf('\n\n')
    }
  }
  const 超了 = Date.now() >= 死线
  if (超了) {
    try { await fetch(基址 + '/stop', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }) } catch { /* 停了就行 */ }
  }
  return { 忙: false, 状态: 200, 答复: 正文, 事件, 超时: 超了 }
}

/** 要 JSON 吗（--json）。 */
function 要流式() { return 参['流式'] === true || 参['流式'] === 'true' }
/** --流式 自带 --json 语义：最后一行是那份固定结构的结果。 */
function 要JSON() { return 参['json'] === true || 参['json'] === 'true' || 要流式() }

/** 打一份结果：流式时一行（NDJSON 的最后一行），否则给人看的多行。 */
function 打结果(体) { 出(要流式() ? JSON.stringify(体) : JSON.stringify(体, null, 2)) }

/** 要 schema 吗（--output-schema）。 */
function 要schema() { return 参['output-schema'] !== undefined }

/** 用哪份 schema：给了路径用那份，不带路径用内置的。 */
function schema路径() {
  if (!要schema()) return ''
  const v = 参['output-schema']
  return v === true ? 内置schema : String(v)
}

/**
 * 校一份输出对不对得上 schema。
 * 校不过：说清哪儿不对，然后退出码 6（内部错——输出不合契约是我们自己的毛病）。
 */
function 校输出(值, 路径, 标签) {
  if (!路径) return { 过: true }
  let 表
  try { 表 = 读schema(路径) }
  catch (e) { 说(标签 + '的 schema 读不了：' + String(e?.message ?? e)); return { 过: false } }
  const 果 = 校(值, 表)
  if (!果.过) 说(标签 + '不合契约：' + 讲毛病(果))
  return 果
}

/** 家根：判据的家。--家 给了就是那个；没给就从配置.json 的记忆根往上找一层。 */
function 家根() {
  if (参['家']) return resolve(String(参['家']))
  try {
    const 配 = JSON.parse(readFileSync(join(根, '小宿主', '配置.json'), 'utf8').replace(/^\uFEFF/, ''))
    const 记忆 = String(配?.记忆根 ?? '')
    return 记忆 === '' ? '' : resolve(记忆, '..')
  } catch { return '' }
}

/** 命令行程序：跑判据用哪个壳。跟宿主配置走（默认 pwsh）。 */
function 命令行程序() {
  try {
    const 配 = JSON.parse(readFileSync(join(根, '小宿主', '配置.json'), 'utf8').replace(/^\uFEFF/, ''))
    return String(配?.命令行程序 ?? 'pwsh') || 'pwsh'
  } catch { return 'pwsh' }
}

/**
 * 跑一遍判据。一轮本身没成的就不跑（没东西可验），原码不动。
 * 判据全过 → 还是 0；有不过 → 1（验收不过）。判据文件读不了 → 5（配置坏，起不来）。
 */
async function 过判据(一轮码, 判据源) {
  if (!判据源) return { 码: Number(一轮码), 验收: null }
  if (Number(一轮码) !== 0) return { 码: Number(一轮码), 验收: null }
  let 判据
  try {
    判据 = 读判据(判据源.路径)
  } catch (e) {
    说('判据读不了：' + String(e?.message ?? e))
    return { 码: 5, 验收: null }
  }
  const 结果 = await 跑判据(判据, { 工作目录: process.cwd(), 命令行程序: 命令行程序() })
  for (const 条 of (结果.条目们 ?? [])) {
    if (!条.过了) 说('  ✗ ' + 条.说明 + '：' + 条.原因 + (条.输出尾 ? '\n    ' + String(条.输出尾).slice(-400) : ''))
  }
  return { 码: 结果.过 ? 0 : 1, 验收: { ...结果, 来源: 判据源.来源 } }
}

/** 要一份运行记录：这次运行的判决与指针都在里面。 */
async function 要运行记录() {
  try {
    const 答 = await fetch(基址 + '/run/latest')
    const 体 = await 答.json()
    return 体?.运行 ?? null
  } catch { return null }
}

async function 主() {
  const 任务 = String(参['任务'] ?? 参['t'] ?? '').trim()
  if (任务 === '') {
    说('用法：node 程序\工具\跑一轮.mjs --任务 "要做什么" [--档 对话|干活|目标] [--超时 秒] [--json] [--流式] [--允许] [--家 <目录>] [--钱包 <目录>] [--授权档 只读|工作区|完全] [--续 <会话号>] [--验收 <判据.json>] [--output-schema [schema.json]]')
    return 5
  }
  const 档 = String(参['档'] ?? '对话')
  const 超时毫秒 = Math.max(5, Number(参['超时'] ?? 900)) * 1000
  const 允许 = 参['允许'] === true || 参['允许'] === 'true'
  // 续会话（2027-01-01）：续的是「那个家里」那本账，所以必须配 --家；
  // 找不到那本账就是 5（续不上）——不悄悄开一本新账装续上了。
  let 续号 = ''
  if (参['续'] === true) {
    说('--续 后面要有会话号')
    return 5
  }
  if (参['续'] !== undefined) {
    if (!参['家']) {
      说('--续 要跟 --家 一起用：续的是那个隔离家里面的会话')
      return 5
    }
    const 找 = 找旧会话(String(参['家']), String(参['续']))
    if (!找.在) {
      说(讲续不上(String(参['家']), String(参['续'])))
      return 5
    }
    续号 = 找.号
    说('续会话：' + 续号 + '（' + 找.文件 + '）')
  }
  // 判据（2027-01-01）：退出码 1「验收不过」的主人在这里。
  // 三处找，命令行指定 > 任务里写的 > 家根的 判据.json（只有目标档自动带家根那份）。
  const 判据源 = 找判据({
    指定: String(参['验收'] ?? ''),
    任务,
    家根: 家根(),
    家根也认: 档 === '目标',
  })
  if (判据源) 说('判据：' + 判据源.路径 + '（' + 判据源.来源 + '）')

  // 家（2027-01-01）：给了 --家 就自起一个隔离实例——真家一个字节不碰，跑完收工。
  // 无头模式（2027-01-01）：这个实例**不监听端口**，在进程内跑一轮（轻路径），
  // 任务结束连宿主都不留——这才是无头该有的样子。
  if (参['家']) {
    try {
      const { 跑无头 } = await import('./临时实例.mjs')
      const 跑出 = await 跑无头({
        家目录: String(参['家']),
        任务,
        档,
        允许,
        超时毫秒,
        端口: Number(参['端口'] ?? 0) || 0,
        档位: String(参['授权档'] ?? ''),
        钱包根: 参['钱包'] ? String(参['钱包']) : undefined,
        会话号: 续号,
        JSON输出: 要JSON() || 要schema(),
        流式: 要流式(),
      })
      if (String(跑出.标准错误 ?? '') !== '') process.stderr.write(String(跑出.标准错误))
      if (跑出.码 === null) {
        if (String(跑出.标准输出 ?? '') !== '') process.stdout.write(String(跑出.标准输出))
        说('超时了，没等到判决')
        return 2
      }
      // 判据（2027-01-01）：这一轮成了，才轮到「过没过」这件事。
      const 判 = await 过判据(Number(跑出.码), 判据源)
      if (要JSON() || 要schema()) {
        let 体 = null
        try { 体 = JSON.parse(String(跑出.标准输出 ?? '').trim()) } catch { /* 不是 JSON 就原样透传 */ }
        if (体 && typeof 体 === 'object') {
          // 固定结构（2027-01-01）：一份形状，跑一轮和排队的每条任务都是它。
          const 结果体 = 造结果({
            ...体,
            工具: '跑一轮',
            任务,
            档,
            退出码: 判.码,
            验收: 判.验收,
            判据: 判据源 ? { 路径: 判据源.路径, 来源: 判据源.来源 } : null,
          })
          const 校过 = 校输出(结果体, schema路径(), '结果')
          if (!校过.过) return 6
          打结果(结果体)
        } else {
          if (String(跑出.标准输出 ?? '') !== '') process.stdout.write(String(跑出.标准输出))
          if (判.验收) 出(讲判据(判.验收))
        }
      } else {
        if (String(跑出.标准输出 ?? '') !== '') process.stdout.write(String(跑出.标准输出))
        if (判.验收) 出(讲判据(判.验收))
      }
      return 判.码
    } catch (e) {
      说('隔离实例没起来：' + String(e?.message ?? e))
      return 5
    }
  }

  // 宿主在不在：在不在就是「起不来」，退出码 5。
  try {
    const 健 = await fetch(基址 + '/health')
    if (健.status >= 500) throw new Error('宿主说 ' + 健.status)
  } catch (e) {
    说('宿主没起来（' + 基址 + '）：' + String(e?.message ?? e))
    说('先 npm start 把宿主拉起来。')
    return 5
  }

  const 结果 = await 跑(任务, 档, 超时毫秒, 允许, 要流式())
  if (结果.忙) {
    if (要JSON() || 要schema()) {
      const 体 = 造结果({ 工具: '跑一轮', 任务, 状态: '忙', 退出码: 7, 错误: String(结果.错 ?? '') })
      const 校过 = 校输出(体, schema路径(), '结果')
      if (!校过.过) return 6
      打结果(体)
    } else {
      说('宿主忙：' + String(结果.错 ?? ''))
    }
    return 7
  }
  if (结果.超预算 === true) {
    const 码 = Number(结果.退出码 ?? 3)
    if (要JSON() || 要schema()) {
      const 体 = 造结果({
        工具: '跑一轮', 任务, 状态: '超预算', 退出码: 码,
        错误: String(结果.错 ?? ''),
        花费: { 已花: Number(结果.花费?.已花 ?? 0), 上限: Number(结果.花费?.上限 ?? 0) },
      })
      const 校过 = 校输出(体, schema路径(), '结果')
      if (!校过.过) return 6
      打结果(体)
    } else {
      说('超预算：' + String(结果.错 ?? ''))
    }
    return 码
  }
  if (结果.错) {
    if (要JSON() || 要schema()) {
      const 体 = 造结果({ 工具: '跑一轮', 任务, 状态: '起不来', 退出码: 5, 错误: String(结果.错 ?? '') })
      const 校过 = 校输出(体, schema路径(), '结果')
      if (!校过.过) return 6
      打结果(体)
    } else {
      说('没跑起来：' + String(结果.错))
    }
    return 5
  }

  const 记录 = await 要运行记录()
  const 码 = Number(记录?.退出码 ?? (结果.超时 ? 2 : 6))
  const 摘要 = {
    运行号: 记录?.运行号 ?? '',
    会话号: 记录?.会话号 ?? '',
    档: 记录?.档 ?? 档,
    状态: 记录?.状态 ?? (结果.超时 ? '中断' : '完成'),
    退出码: 码,
    失败原因: 记录?.失败原因 ?? null,
    答复: 结果.答复,
    产物: 记录?.产物 ?? [],
    轮数: 记录?.轮数 ?? 0,
    工具调用: 记录?.工具调用 ?? 0,
    审批: 记录?.审批 ?? { 请求: 0, 拒绝: 0 },
    花费: 记录?.花费 ?? { 本次: 0, 今日: 0 },
    用量: 记录?.用量 ?? { 提示: 0, 完成: 0, 命中: 0 },
    耗时秒: 记录?.耗时秒 ?? 0,
    记录: 记录?.账本?.文件 ?? '',
    指针: 记录?.指针 ?? {},
  }
  // 判据（2027-01-01）：跑完了才轮到「过没过」。
  const 判 = await 过判据(码, 判据源)
  // 固定结构（2027-01-01）：一份形状，跑一轮和排队的每条任务都是它。
  const 结果体 = 造结果({
    ...摘要,
    工具: '跑一轮',
    任务,
    退出码: 判.码,
    验收: 判.验收,
    判据: 判据源 ? { 路径: 判据源.路径, 来源: 判据源.来源 } : null,
  })
  if (要JSON() || 要schema()) {
    const 校过 = 校输出(结果体, schema路径(), '结果')
    if (!校过.过) return 6
    打结果(结果体)
  } else {
    出('【' + 结果体.状态 + '】退出码 ' + 结果体.退出码 + (结果体.失败原因 ? '（' + 结果体.失败原因 + '）' : ''))
    if (结果体.答复 !== '') 出(结果体.答复)
    if (结果体.产物.length > 0) 出('产物：' + 结果体.产物.join('、'))
    出('用了 ' + 结果体.耗时秒 + ' 秒，花了 ' + Number(结果体.花费?.本次 ?? 0).toFixed(4) + ' 元')
    if (判.验收) 出(讲判据(判.验收))
  }
  if (结果.超时) 说('超时了（' + Math.round(超时毫秒 / 1000) + ' 秒），已经叫停。')
  return 判.码
}

const 码 = await 主()
process.exit(Number(码) || 0)
