// 后台任务（2026-11-30 加落盘）
// 长命令丢进来，先给编号，回头取输出。不用管道（沙箱挡），输出走文件。
// 落盘：任务表写进 地盘/.临时/任务/任务表.json，进程重启后还能查到，输出也还在。

import { spawn, spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 看命令行程序, 看沙箱 } from '../../核心/工作台.js'
import { 默认环境 } from '../../核心/环境.js'
import { 解析策略, 策略转参数 } from '../../核心/沙箱策略.js'
import { 读自检, 跑自检进程, 等自检结论 } from '../../核心/命令行档.js'
import { openSync, closeSync, mkdirSync, readFileSync, writeFileSync, existsSync, appendFileSync } from 'node:fs'
import { 静默 } from '../../核心/日志.js'
import { 碰管理口 } from '../../核心/管理口.js'
import { 命令环境 } from '../../核心/命令环境.js'
import { 当前轮 } from '../../核心/请求.js'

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
    退出码: 记录.退出码 ?? null,
    pid: 记录.子?.pid ?? 记录.pid ?? null,
  })
  写表(表)
}

/**
 * 杀进程树（2026-12-22）。
 * 为什么不用 kill()：Windows 上 kill() 只断直接那个子进程（pwsh 壳），
 * 壳里面再起的进程（npm、node、python…）还活着，照样占着盘、跑着活。
 * 市面工作台的停止都是「整棵树一起倒」，所以走 taskkill /T /F。
 * taskkill 不可用（没装）就退回 kill()，至少把壳收了。
 */
function 杀树(pid) {
  const 号 = Number(pid)
  if (!Number.isFinite(号) || 号 <= 0) return false
  try {
    const r = spawnSync('taskkill', ['/PID', String(号), '/T', '/F'], { windowsHide: true, stdio: 'ignore' })
    return r.status === 0
  } catch (e) { 静默(e, '后台任务') }
  try { process.kill(号) } catch (e) { 静默(e, '后台任务') }
  return false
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
// 沙箱自检（2026-12-06）：每个进程只跑一次。
// 2026-12-13（M4）：自检挪到 核心/命令行档.js，两条路（工作台、后台任务）共用一份结论和缓存。
let 自检结果 = null
let 自检结果的执行器 = ''

function 跑自检(沙, 壳名) {
  const 执行器 = String(沙?.执行器 ?? '')
  // 2027-01-03：结论按执行器认。换过执行器，旧结论作废。
  if (自检结果 !== null && 自检结果的执行器 === 执行器) return 自检结果
  // 同步读缓存（零成本）。后台任务这条路的调用方是同步的，等自检会把工具调用卡住，
  // 所以没结论时**不在这儿等**：补一个独立进程去跑，这一趟不放行（2027-01-03）。
  const 缓存 = 读自检({ 执行器 })
  if (缓存 !== null) { 自检结果 = { ...缓存, 执行器 }; return 自检结果 }
  try {
    跑自检进程({ 执行器 }).then((果) => {
      自检结果 = { 好: 果.好, 说明: 果.说明, 码: 果.码, 执行器 }
    }).catch(() => {})
  } catch (e) { 静默(e, '后台任务') }
  // 没结论 = 不许跑。
  // 以前这里回 {好:true, 待验:true}——「自检还没跑完，这一趟先按机制可用处理」，
  // 等于首轮那一趟命令悄悄跑在没验过的沙箱里（或者压根没沙箱里），事后才知道。
  // 现在：没结论就是没结论，命令拒绝；等预热出结论、或者用户自己跑一次 沙箱自检.mjs 再来。
  return { 好: false, 说明: '沙箱自检还没跑出结论（这一趟不放行）', 码: -2, 待验: true, 执行器 }
}

export function 看自检() { return 自检结果 }

/**
 * 等沙箱自检出结论（2027-01-03）。
 * 命令真要跑之前调一次：没结论就不许跑（失败关闭，不是「先当它能用」）。
 * @returns {Promise<{有结论:boolean, 好:boolean, 说明:string, 码:number}>}
 */
export async function 等自检(选项 = {}) {
  const 环 = 选项.环境 ?? 默认环境
  const 沙 = 看沙箱(环)
  if (沙?.开 !== true) return { 有结论: true, 好: true, 说明: '沙箱没开，不用自检', 码: 0 }
  const 执行器 = String(沙?.执行器 ?? '')
  if (执行器 === '' || !existsSync(执行器)) {
    // 执行器不在 = 设施不在（不是机制坏了）：起() 那条路会走降级并留审计。
    return { 有结论: true, 好: true, 说明: '沙箱执行器不在，走降级', 码: 0, 降级: true }
  }
  const 结论 = await 等自检结论({ 执行器, 超时毫秒: Number(选项.超时毫秒 ?? 60000) })
  if (结论.有结论 === true) 自检结果 = { 好: 结论.好, 说明: 结论.说明, 码: 结论.码, 执行器 }
  return 结论
}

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
  // 管理口（2026-12-31）：run_command 和 run_background 都从这儿走，闸放这里一条就够——
  // 以前只有 run_command 有，run_background 直接能打宿主自己的管理接口。
  const 碰口 = 碰管理口(命令)
  if (碰口) return { 错误: '被拦住了：' + 碰口 }
  if (选项.地盘) 地盘根 = 选项.地盘
  const 环 = 选项?.环境 ?? 默认环境
  const 输出目录 = 目录()
  序号 += 1
  // 编号带轮号（2027-01-01）：这样「一次运行」起的后台任务，从文件名上就认得出来。
  const 轮号 = 当前轮()
  const 编号 = `job-${轮号 ?? 'x'}-${Date.now().toString(36)}-${序号}`
  const 出文件 = join(输出目录, 编号 + '.out')
  const 错文件 = join(输出目录, 编号 + '.err')

  // pwsh 7 自带 UTF-8，且沙箱里是受限语言模式不许设属性；只有老壳才加前置（2026-12-06）
  const 先看壳 = String(看命令行程序(环) ?? 'pwsh')
  const 带编码 = 先看壳.toLowerCase().includes('pwsh') ? 命令 : '$OutputEncoding=[Text.Encoding]::UTF8;[Console]::OutputEncoding=[Text.Encoding]::UTF8;' + 命令
  const fd出 = openSync(出文件, 'w')
  const fd错 = openSync(错文件, 'w')
  let 子
  // 退出处理要用，所以提到外面（2026-12-06：写在 try 里曾把内核带崩）
  let 走沙箱记录 = false
  let 模式记录 = '未套沙箱'
  let 额外记录 = []
  let 放宽记录 = false
  let 降级记录 = ''
  // 结束回调（2026-12-31）：命令跑完了通知外面一声。
  // 检查点的「命令后校验」挂在这儿——退出码在这儿才拿得到，
  // 也只有这儿才知道命令真的结束了（前台等、后台等，都走这一条）。
  const 结束回调 = typeof 选项?.结束回调 === 'function' ? 选项.结束回调 : null
  try {
    // 沙箱（2026-12-06）：开了就走执行器，写只许工作区与白名单。
    const 沙 = 看沙箱(环)
    const 壳名 = String(看命令行程序(环) ?? 'pwsh')
    const 壳参 = ['-NoProfile', '-NonInteractive', '-Command', 带编码]
    // 档位（2026-12-13，M4 沙箱收尾）：
    //   「设施不在」（执行器没编出来/被删了）→ 降级跑，但必须**大声说**：
    //     原因记进任务记录、控制台喊一句。不能静默退回不套沙箱。
    //   「机制坏了」（授不上权、Win32 失败）→ 仍然 fail-closed，执行器自己报 127。
    if (沙.开 === true && (typeof 沙.执行器 !== 'string' || 沙.执行器 === '' || !existsSync(沙.执行器))) {
      降级记录 = '沙箱执行器不在：' + String(沙.执行器 ?? '（空）')
    }
    let 走沙箱 = 沙.开 === true && typeof 沙.执行器 === 'string' && 沙.执行器 !== '' && existsSync(沙.执行器) && 降级记录 === ''
    走沙箱记录 = 走沙箱
    模式记录 = 沙.模式 === 'read-only' ? 'read-only' : 'workspace-write'
    额外记录 = Array.isArray(选项.额外根) ? 选项.额外根 : []
    放宽记录 = 额外记录.length > 0
    if (走沙箱) {
      const 检 = 跑自检(沙, 壳名)
      if (!检.好) {
        // 自检没过 = 沙箱不可信（2026-12-31 改成失败关闭）：不降级直跑，任务不起。
        // 以前这里降级跑，等于沙箱一坏就悄悄变成无隔离——跟这个文件顶上写的规矩正相反。
        // 2027-01-03：自检「还没出结论」也归到这条路上——没验过不等于能用。
        const 待验 = 检.待验 === true
        const 原因 = 待验
          ? '沙箱自检还没跑出结论（这一趟不放行）'
          : '沙箱自检没过（码 ' + 检.码 + '）：' + (检.说明 || '没有说明')
        try { closeSync(fd出) } catch (e) { 静默(e, '后台任务') }
        try { closeSync(fd错) } catch (e) { 静默(e, '后台任务') }
        // 失败关闭也要留痕（2026-12-31）：以前只把原因回给调用方，审计里没有这一条，
        // 事后看审计会以为「这条命令压根没起过」。
        记审计({
          时间: new Date().toISOString(),
          编号,
          动作: 待验 ? '沙箱自检未结论-拒绝' : '沙箱自检失败关闭',
          原因,
          工作区: 地盘根,
          命令: String(命令).slice(0, 80),
        })
        return { 错误: (待验
          ? '沙箱自检还没出结论，任务没起（不放行）：' + 原因
          : '沙箱没通过自检，任务没起（按失败关闭处理）：' + 原因)
          + '。等宿主预热完再试，或者自己跑一次：node 程序\\工具\\沙箱自检.mjs。' }
      }
    }
    if (降级记录 !== '') {
      // 降级必须留痕（2026-12-31）：以前只往控制台打一行，宿主日志一翻就没了，
      // 事后没人说得清「这趟到底跑没跑在沙箱里」。审计里也记一条。
      console.log('[后台任务] 沙箱降级：' + 降级记录)
      记审计({
        时间: new Date().toISOString(),
        编号,
        动作: '沙箱降级',
        原因: 降级记录,
        工作区: 地盘根,
        命令: String(命令).slice(0, 80),
      })
    }
    // 每次调用解析一份策略（2026-12-06）：模式、根、额外根、临时区都从它来。
    // 本次额外根（审批放宽）优先，再并上默认白名单
    const 额外 = [...(Array.isArray(选项.额外根) ? 选项.额外根 : []), ...(沙.额外根 ?? [])]
    const 策 = 解析策略({ 根: 地盘根, 额外根: 额外, 会话: 'kernel' })
    // 环境脱敏（2027-01-02）：命令不继承宿主那份 process.env。
    // 理由见 核心/命令环境.js：.env 里的模型钥匙顺着继承整份漏进命令，
    // 而沙箱只挡写、不挡读、也不挡出站网络——读钥匙 + 联网 = 一条完整的外泄路径。
    // 沙箱里系统 TEMP 写不进去（不在可写根），所以把 TEMP 指到这一趟的临时区。
    const 临时目录 = (走沙箱 && 策.临时区) ? 策.临时区 : ''
    const 子环境 = 命令环境(沙.环境键们 ?? [], 临时目录)
    if (走沙箱) {
      const 沙参 = [...策略转参数(策)]
      // 审批放行的目录：不动标签、不递归（2026-12-06 踩过）
      if (Array.isArray(选项.额外根) && 选项.额外根.length > 0) 沙参.push('--放宽')
      沙参.push('--', 壳名, ...壳参)
      子 = spawn(沙.执行器, 沙参, {
        cwd: 地盘根,
        stdio: ['ignore', fd出, fd错],
        windowsHide: true,
        env: 子环境,
      })
    } else {
      子 = spawn(壳名, 壳参, {
        cwd: 地盘根,
        stdio: ['ignore', fd出, fd错],
        windowsHide: true,
        env: 子环境,
      })
    }
  } catch (e) {
    try { closeSync(fd出) } catch (e) { 静默(e, '后台任务') }
    try { closeSync(fd错) } catch (e) { 静默(e, '后台任务') }
    return { 错误: '起不来：' + (e?.message ?? e) }
  }

  // 退出码单独存一份（2026-12-31）：以前只把它拼进「状态」字符串里，
  // 调用方要判断「这条命令正常结束没有」只能去猜字符串——命令前像/命令后校验都要这个数。
  const 记录 = { 编号, 命令, 出文件, 错文件, 子, 起于: Date.now(), 状态: '跑着', 降级: 降级记录, 退出码: null }
  内存表.set(编号, 记录)
  存一条(记录)   // 一起来就落盘：崩了也知道有哪些任务

  子.on('exit', (码) => {
    try { closeSync(fd出) } catch (e) { 静默(e, '后台任务') }
    try { closeSync(fd错) } catch (e) { 静默(e, '后台任务') }
    记录.状态 = 码 === 0 ? '完了' : '出错（码 ' + 码 + '）'
    记录.退出码 = (码 === null || 码 === undefined) ? null : Number(码)
    记录.止于 = Date.now()
    存一条(记录)
    记审计({
      时间: new Date().toISOString(),
      本地: new Date().toLocaleString('zh-CN', { hour12: false }),
      编号,
      模式: 走沙箱记录 ? 模式记录 : '未套沙箱',
      降级: 降级记录 || '',
      工作区: 地盘根,
      额外根: 额外记录,
      放宽: 放宽记录,
      命令: String(命令).slice(0, 80),
      退出码: 码,
      耗时毫秒: 记录.止于 - 记录.起于,
      自检: 自检结果 === null ? '没跑' : (自检结果.好 ? '通过' : '失败'),
    })
    if (结束回调) {
      try {
        Promise.resolve(结束回调({ 编号, 命令, 退出码: 记录.退出码, 状态: 记录.状态, 工作区: 地盘根 }))
          .catch((e) => { 静默(e, '后台任务') })
      } catch (e) { 静默(e, '后台任务') }
    }
  })
  子.on('error', (e) => {
    记录.状态 = '起不来：' + (e?.message ?? e)
    记录.止于 = Date.now()
    存一条(记录)
    // 起不来也是「结束了」：外面挂着的收尾（命令后校验）不能就这么悬着。
    if (结束回调) {
      try {
        Promise.resolve(结束回调({ 编号, 命令, 退出码: null, 状态: 记录.状态, 工作区: 地盘根 }))
          .catch((e2) => { 静默(e2, '后台任务') })
      } catch (e2) { 静默(e2, '后台任务') }
    }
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
  // 退出码单独一份（2026-12-31）：状态字符串里那层「出错（码 N）」是给人看的，
  // 程序要判断「正常结束没有」得有一个数可读。
  const 退出码 = (r.退出码 === null || r.退出码 === undefined) ? null : Number(r.退出码)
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
    退出码,
    成功: 退出码 === 0,
    跑了: Math.round((止 - r.起于) / 1000) + '秒' + (来自磁盘 ? '（从落盘表读的）' : ''),
    输出: 正文,
    标准输出: 出,
    标准错误: 错,
  }
}

/** 停任务。 */
export { 杀树 }

export function 停(编号) {
  const 号 = String(编号)
  const r = 内存表.get(号)
  if (r !== undefined) {
    // 整棵树一起杀：只杀壳的话，壳里起的进程还在跑（2026-12-22）
    杀树(r.子?.pid ?? r.pid)
    r.状态 = '被杀'
    r.止于 = Date.now()
    存一条(r)
    return { 结果: '停了：' + 号 }
  }
  const 磁盘 = 读表().find((x) => x.编号 === 号)
  if (磁盘 === undefined) return { 错误: '没有这个任务：' + 编号 }
  if (磁盘.状态 !== '跑着') return { 结果: '这个任务早就结束了：' + 磁盘.状态 }
  // 进程还在的话直接杀（连它起的子进程一起）
  杀树(磁盘.pid)
  磁盘.状态 = '被杀'
  磁盘.止于 = Date.now()
  const 表 = 读表().map((x) => (x.编号 === 号 ? 磁盘 : x))
  写表(表)
  return { 结果: '停了（从落盘表找的）：' + 号 }
}

/**
 * 列全部任务的结构化数据（2026-12-24）：内存 + 落盘，去重，给 /jobs 面板用。
 * 列() 给模型看的是一行字，面板要字段——两种消费者两种形状，但数据只有这一份。
 */
export function 列数据() {
  const 全部 = new Map()
  for (const r of 读表()) 全部.set(r.编号, { ...r, 来自磁盘: true })
  for (const r of 内存表.values()) 全部.set(r.编号, { ...r, pid: r.子?.pid, 来自磁盘: false })
  const 现在 = Date.now()
  return [...全部.values()]
    .sort((a, b) => (b.起于 ?? 0) - (a.起于 ?? 0))
    .slice(0, 50)
    .map((r) => {
      let 状态 = String(r.状态 ?? '')
      // 落盘的记录：状态还写着跑着、进程却没了 → 中断。跟 读() 一个口径，不能两套说法。
      if (r.来自磁盘 === true && 状态 === '跑着' && 进程还在(r.pid) === false) {
        状态 = '中断（进程没了，输出是断的）'
      }
      const 起于 = Number(r.起于 ?? 0)
      const 跑着 = 状态 === '跑着'
      // 跑着的按「现在」算，跑完的用止于；中断的（进程没了，不知道它啥时候没的）算不出来——
      // 给 null，不编一个 0 秒出来。
      let 跑了秒 = null
      if (起于 > 0) {
        if (跑着) 跑了秒 = Math.max(0, Math.round((现在 - 起于) / 1000))
        else if (Number(r.止于 ?? 0) > 0) 跑了秒 = Math.max(0, Math.round((Number(r.止于) - 起于) / 1000))
      }
      return {
        编号: String(r.编号 ?? ''),
        命令: String(r.命令 ?? ''),
        状态,
        跑着,
        起于,
        止于: r.止于 ?? null,
        跑了秒,
        降级: String(r.降级 ?? ''),
        退出码: (r.退出码 === null || r.退出码 === undefined) ? null : Number(r.退出码),
      }
    })
}

/** 列全部任务（给模型看的一行字）：从 列数据 出，字段只有一份真相。 */
export function 列() {
  return 列数据().map((r) => `${r.编号}  ${r.状态}  ${String(r.命令).slice(0, 40)}`)
}

