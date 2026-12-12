// 后台任务（2026-11-30 加落盘）
// 长命令丢进来，先给编号，回头取输出。不用管道（沙箱挡），输出走文件。
// 落盘：任务表写进 地盘/.临时/任务/任务表.json，进程重启后还能查到，输出也还在。

import { spawn, spawnSync } from 'node:child_process'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 看命令行程序, 看沙箱 } from '../../核心/工作台.js'
import { 解析策略, 策略转参数 } from '../../核心/沙箱策略.js'
import { openSync, closeSync, mkdirSync, readFileSync, writeFileSync, existsSync, appendFileSync } from 'node:fs'
import { join } from 'node:path'
import { 静默 } from '../../核心/日志.js'

let 地盘根 = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '工作篮')
const 内存表 = new Map()
let 序号 = 0

function 目录() {
  const d = join(地盘根, '.临时', '任务')
  mkdirSync(d, { recursive: true })
  return d
}
function 表文件() {
  return join(目录(), '任务表.json')
}

/** 读落盘的任务表；坏了就当空的。 */
function 读表() {
  try {
    const j = JSON.parse(readFileSync(表文件(), 'utf8'))
    return Array.isArray(j) ? j : []
  } catch {
    return []
  }
}

/** 写任务表：只留最近 200 条，免得越攒越大。 */
function 写表(记录们) {
  try {
    const 留 = [...记录们].sort((a, b) => (b.起于 ?? 0) - (a.起于 ?? 0)).slice(0, 200)
    writeFileSync(表文件(), JSON.stringify(留, null, 2) + '\n', 'utf8')
  } catch (e) { 静默(e, '后台任务') }
}

/** 把内存里的记录并进表。 */
function 存一条(记录) {
  const 表 = 读表().filter((r) => r.编号 !== 记录.编号)
  表.push({
    编号: 记录.编号,
    命令: 记录.命令,
    出文件: 记录.出文件,
    错文件: 记录.错文件,
    起于: 记录.起于,
    止于: 记录.止于 ?? null,
    状态: 记录.状态,
    pid: 记录.子?.pid ?? 记录.pid ?? null,
  })
  写表(表)
}

/** 进程还在不在（拿 pid 试）；Windows 上用 process.kill(pid, 0)。 */
function 进程还在(pid) {
  if (typeof pid !== 'number' || pid <= 0) return false
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

export function 设地盘(路径) {
  if (typeof 路径 === 'string' && 路径 !== '') 地盘根 = 路径
}

/** 起一个后台任务，返回编号。 */
// 沙箱自检（2026-12-06）：每个进程只跑一次，失败就不许跑命令。
let 自检结果 = null
// 自检缓存（2026-12-06）：插件会随根重建重新挂载，模块内缓存留不住，
// 改成按天落盘，同一天、同一执行器只跑一次。
function 缓存路() { return join(目录(), '自检-' + new Date().toISOString().slice(0, 10) + '.json') }
function 读缓存(沙) {
  try {
    const j = JSON.parse(readFileSync(缓存路(), 'utf8'))
    if (j?.执行器 === String(沙.执行器) && typeof j.好 === 'boolean') return { 好: j.好, 说明: String(j.说明 ?? ''), 码: Number(j.码 ?? 0) }
  } catch (e) { 静默(e, '后台任务') }
  return null
}
function 写缓存(沙, 果) {
  try { writeFileSync(缓存路(), JSON.stringify({ 执行器: String(沙.执行器), ...果 }), 'utf8') } catch (e) { 静默(e, '后台任务') }
}

function 跑自检(沙, 壳名) {
  if (自检结果 !== null) return 自检结果
  const 旧果 = 读缓存(沙)
  if (旧果 !== null) { 自检结果 = 旧果; return 自检结果 }
  try {
    const 脚本 = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '工具', '沙箱自检.ps1')
    const 参 = ['--模式', 'workspace-write', '--工作区', 地盘根]
    for (const 根 of (Array.isArray(沙.额外根) ? 沙.额外根 : [])) 参.push('--额外根', 根)
    参.push('--', 壳名, '-NoProfile', '-NonInteractive', '-File', 脚本, '-工作区', 地盘根)
    const r = spawnSync(沙.执行器, 参, { encoding: 'utf8', timeout: 120000 })
    自检结果 = { 好: r.status === 0, 说明: String((r.stdout || '') + (r.stderr || '')).trim().slice(0, 300), 码: r.status }
    写缓存(沙, 自检结果)
  } catch (e) {
    自检结果 = { 好: false, 说明: String(e?.message ?? e), 码: -1 }
  }
  return 自检结果
}

export function 看自检() { return 自检结果 }

/** 审计（2026-12-06）：每条命令一行，出事后能倒查。 */
function 记审计(项) {
  try {
    // 审计目录跟着地盘走（2026-12-11 清硬编码路径）：以前写死 E:\长命\logs。
    const 目录 = join(dirname(地盘根), 'logs')
    mkdirSync(目录, { recursive: true })
    appendFileSync(join(目录, '沙箱审计.jsonl'), JSON.stringify(项) + '\n', 'utf8')
  } catch (e) { 静默(e, '后台任务') }
}

export function 起(命令, 选项 = {}) {
  if (选项.地盘) 地盘根 = 选项.地盘
  const 输出目录 = 目录()
  序号 += 1
  const 编号 = `job-${Date.now().toString(36)}-${序号}`
  const 出文件 = join(输出目录, 编号 + '.out')
  const 错文件 = join(输出目录, 编号 + '.err')

  // pwsh 7 自带 UTF-8，且沙箱里是受限语言模式不许设属性；只有老壳才加前置（2026-12-06）
  const 先看壳 = String(看命令行程序() ?? 'pwsh')
  const 带编码 = 先看壳.toLowerCase().includes('pwsh') ? 命令 : '$OutputEncoding=[Text.Encoding]::UTF8;[Console]::OutputEncoding=[Text.Encoding]::UTF8;' + 命令
  const fd出 = openSync(出文件, 'w')
  const fd错 = openSync(错文件, 'w')
  let 子
  // 退出处理要用，所以提到外面（2026-12-06：写在 try 里曾把内核带崩）
  let 走沙箱记录 = false
  let 模式记录 = '未套沙箱'
  let 额外记录 = []
  let 放宽记录 = false
  try {
    // 沙箱（2026-12-06）：开了就走执行器，写只许工作区与白名单。
    const 沙 = 看沙箱()
    const 壳名 = String(看命令行程序() ?? 'pwsh')
    const 壳参 = ['-NoProfile', '-NonInteractive', '-Command', 带编码]
    // 失败关闭（2026-12-06）：开着沙箱却找不到执行器，绝不悄悄退回不套沙箱
    if (沙.开 === true && (typeof 沙.执行器 !== 'string' || 沙.执行器 === '' || !existsSync(沙.执行器))) {
      try { closeSync(fd出) } catch (e) { 静默(e, '后台任务') }
      try { closeSync(fd错) } catch (e) { 静默(e, '后台任务') }
      return { 错误: '沙箱开着，但执行器找不到：' + String(沙.执行器 ?? '（空）') + '。可改配置「沙箱开」为 false 临时退回。' }
    }
    const 走沙箱 = 沙.开 === true && typeof 沙.执行器 === 'string' && 沙.执行器 !== '' && existsSync(沙.执行器)
    走沙箱记录 = 走沙箱
    模式记录 = 沙.模式 === 'read-only' ? 'read-only' : 'workspace-write'
    额外记录 = Array.isArray(选项.额外根) ? 选项.额外根 : []
    放宽记录 = 额外记录.length > 0
    if (走沙箱) {
      const 检 = 跑自检(沙, 壳名)
      if (!检.好) {
        try { closeSync(fd出) } catch (e) { 静默(e, '后台任务') }
        try { closeSync(fd错) } catch (e) { 静默(e, '后台任务') }
        return { 错误: '沙箱自检失败（码 ' + 检.码 + '）：' + (检.说明 || '没有说明') + '。可改配置「沙箱开」为 false 临时退回。' }
      }
      // 每次调用解析一份策略（2026-12-06）：模式、根、额外根、临时区都从它来。
      // 本次额外根（审批放宽）优先，再并上默认白名单
      const 额外 = [...(Array.isArray(选项.额外根) ? 选项.额外根 : []), ...(沙.额外根 ?? [])]
      const 策 = 解析策略({ 根: 地盘根, 额外根: 额外, 会话: 'kernel' })
      const 沙参 = [...策略转参数(策)]
      // 审批放行的目录：不动标签、不递归（2026-12-06 踩过）
      if (Array.isArray(选项.额外根) && 选项.额外根.length > 0) 沙参.push('--放宽')
      沙参.push('--', 壳名, ...壳参)
      子 = spawn(沙.执行器, 沙参, {
        cwd: 地盘根,
        stdio: ['ignore', fd出, fd错],
        windowsHide: true,
      })
    } else {
      子 = spawn(壳名, 壳参, {
        cwd: 地盘根,
        stdio: ['ignore', fd出, fd错],
        windowsHide: true,
      })
    }
  } catch (e) {
    try { closeSync(fd出) } catch (e) { 静默(e, '后台任务') }
    try { closeSync(fd错) } catch (e) { 静默(e, '后台任务') }
    return { 错误: '起不来：' + (e?.message ?? e) }
  }

  const 记录 = { 编号, 命令, 出文件, 错文件, 子, 起于: Date.now(), 状态: '跑着' }
  内存表.set(编号, 记录)
  存一条(记录)   // 一起来就落盘：崩了也知道有哪些任务

  子.on('exit', (码) => {
    try { closeSync(fd出) } catch (e) { 静默(e, '后台任务') }
    try { closeSync(fd错) } catch (e) { 静默(e, '后台任务') }
    记录.状态 = 码 === 0 ? '完了' : '出错（码 ' + 码 + '）'
    记录.止于 = Date.now()
    存一条(记录)
    记审计({
      时间: new Date().toISOString(),
      本地: new Date().toLocaleString('zh-CN', { hour12: false }),
      编号,
      模式: 走沙箱记录 ? 模式记录 : '未套沙箱',
      工作区: 地盘根,
      额外根: 额外记录,
      放宽: 放宽记录,
      命令: String(命令).slice(0, 80),
      退出码: 码,
      耗时毫秒: 记录.止于 - 记录.起于,
      自检: 自检结果 === null ? '没跑' : (自检结果.好 ? '通过' : '失败'),
    })
  })
  子.on('error', (e) => {
    记录.状态 = '起不来：' + (e?.message ?? e)
    记录.止于 = Date.now()
    存一条(记录)
  })
  return { 编号 }
}

function 读文(p) {
  try {
    const 字 = readFileSync(p)
    // 编码自适应（2026-12-06）：pwsh 7 重定向到文件时可能写系统代码页（GBK），
    // 先按 UTF-8 严格解；解不干净就按 GBK 再解一次。乱码这条这么断根。
    try { return new TextDecoder('utf-8', { fatal: true }).decode(字) } catch (e) { 静默(e, '后台任务') }
    try { return new TextDecoder('gbk').decode(字) } catch (e) { 静默(e, '后台任务') }
    return 字.toString('utf8')
  } catch { return '' }
}

/** 读任务：先看内存，再看落盘表；进程没了就标中断，但输出照样能读。 */
export function 读(编号) {
  const 号 = String(编号)
  let r = 内存表.get(号)
  let 来自磁盘 = false
  if (r === undefined) {
    r = 读表().find((x) => x.编号 === 号)
    来自磁盘 = true
  }
  if (r === undefined) return { 错误: '没有这个任务：' + 编号 }

  // 落盘的记录：进程还在就还是跑着，进程没了但状态还写着跑着 → 中断
  let 状态 = r.状态
  if (来自磁盘 && 状态 === '跑着' && 进程还在(r.pid) === false) {
    状态 = '中断（进程没了，输出是断的）'
  }

  const 出 = 读文(r.出文件).trim()
  const 错 = 读文(r.错文件).trim()
  const 合 = [出, 错 === '' ? '' : '[错] ' + 错].filter(Boolean).join('\n')
  const 止 = r.止于 ?? Date.now()
  // 只给尾巴，但把全文路径一起交出去（照 DSH，2026-12-02）：
  // DSH 的原话是「截到尾，全文落盘，路径报给模型」。以前我们只截不给路，前面的错就真丢了。
  const 全文路 = [r.出文件, r.错文件].filter((p) => typeof p === 'string' && p !== '').join(' , ')
  const 截过 = 合.length > 8000
  const 正文 = 合 === ''
    ? '（还没有输出）'
    : (截过
      ? 合.slice(-8000) + `\n[只给了末尾八千字；全文在：${全文路}]`
      : 合)
  return {
    编号: r.编号,
    状态,
    跑了: Math.round((止 - r.起于) / 1000) + '秒' + (来自磁盘 ? '（从落盘表读的）' : ''),
    输出: 正文,
  }
}

/** 停任务。 */
export function 停(编号) {
  const 号 = String(编号)
  const r = 内存表.get(号)
  if (r !== undefined) {
    try { r.子.kill() } catch (e) { 静默(e, '后台任务') }
    r.状态 = '被杀'
    r.止于 = Date.now()
    存一条(r)
    return { 结果: '停了：' + 号 }
  }
  const 磁盘 = 读表().find((x) => x.编号 === 号)
  if (磁盘 === undefined) return { 错误: '没有这个任务：' + 编号 }
  if (磁盘.状态 !== '跑着') return { 结果: '这个任务早就结束了：' + 磁盘.状态 }
  // 进程还在的话直接杀
  try { process.kill(磁盘.pid) } catch (e) { 静默(e, '后台任务') }
  磁盘.状态 = '被杀'
  磁盘.止于 = Date.now()
  const 表 = 读表().map((x) => (x.编号 === 号 ? 磁盘 : x))
  写表(表)
  return { 结果: '停了（从落盘表找的）：' + 号 }
}

/** 列全部任务：内存 + 落盘，去重。 */
export function 列() {
  const 全部 = new Map()
  for (const r of 读表()) 全部.set(r.编号, r)
  for (const r of 内存表.values()) 全部.set(r.编号, { ...r, pid: r.子?.pid })
  return [...全部.values()]
    .sort((a, b) => (b.起于 ?? 0) - (a.起于 ?? 0))
    .slice(0, 50)
    .map((r) => `${r.编号}  ${r.状态}  ${String(r.命令).slice(0, 40)}`)
}

