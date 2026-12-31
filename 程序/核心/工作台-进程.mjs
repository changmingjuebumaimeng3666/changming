// 工作台的执行进程（2026-11-29）
// 每次只干一件事：读请求文件 → 干活 → 写结果文件 → 退出。
// 不用管道（沙箱挡），全走文件。
//
// 三条硬规矩写死在这里：
//   1. 只许在地盘里动，别的路径一律拒。
//   2. 命令里出现地盘外的绝对路径，一律拒。
//   3. 删除不直接删，移进地盘里的「回收」。

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync, renameSync, rmSync, realpathSync, openSync, closeSync } from 'node:fs'
import { execFileSync, spawn } from 'node:child_process'
import { join, resolve, basename, dirname } from 'node:path'
import { 在任一根内 } from './路径范围.js'
import { 找盘符路径, 找上跳 } from './命令路径.js'
import { 静默 } from './日志.js'
import { 记审计 } from './审计.js'
import { 碰管理口 } from './管理口.js'

const 请求文件 = process.argv[2]
const 结果文件 = process.argv[3]

function 写回(结果) {
  try {
    writeFileSync(结果文件, JSON.stringify(结果), 'utf8')
  } catch {
    // 写不回去也没辙
  }
  process.exit(结果?.错误 ? 1 : 0)
}

let 请求
try {
  请求 = JSON.parse(readFileSync(请求文件, 'utf8'))
} catch (e) {
  写回({ 错误: '请求读不了：' + (e?.message ?? e) })
}

const 地盘 = resolve(String(请求.地盘 ?? ''))
// 审计写哪儿由宿主推导后传来（2026-12-11）：这里以前写死 D 盘，本机没那个目录。
const 审计路 = String(请求.审计路 ?? '')
// 额外允许的根（自留地）：这儿也随便动
// 策略守门（2026-12-06）：边界以这次调用的策略为准，不各说各话。
const 额外 = [
  ...(Array.isArray(请求.额外根) ? 请求.额外根 : []),
  ...(Array.isArray(请求.策略?.额外可写根) ? 请求.策略.额外可写根 : []),
  ...(typeof 请求.策略?.临时区 === 'string' && 请求.策略.临时区 !== '' ? [请求.策略.临时区] : []),
].map((x) => resolve(String(x)))
const 允许们 = [...new Set([地盘, ...额外])]
// 2026-12-14：命令只按「策略的可写根」算——人格目录已被策略剔掉，降级没沙箱时也照这个查。
const 命令额外 = [
  ...(Array.isArray(请求.策略?.额外可写根) ? 请求.策略.额外可写根 : (Array.isArray(请求.额外根) ? 请求.额外根 : [])),
  ...(typeof 请求.策略?.临时区 === 'string' && 请求.策略.临时区 !== '' ? [请求.策略.临时区] : []),
].map((x) => resolve(String(x)))
const 命令根们 = [...new Set([地盘, ...命令额外])]
if (地盘 === '' || !existsSync(地盘)) 写回({ 错误: '地盘不存在：' + 地盘 })

/** 路径必须在地盘里。 */
function 守住(路径) {
  const 全 = resolve(地盘, String(路径 ?? '.'))
  // 跟随符号链接：目标存在就取真实路径，不存在就把父目录取真实路径再拼回来
  let 真 = 全
  try {
    真 = realpathSync(全)
  } catch {
    try { 真 = join(realpathSync(dirname(全)), basename(全)) } catch { 真 = 全 }
  }
  // 允许们的真实路径（跟随符号链接），再用统一判断
  const 真根们 = 允许们.map((根) => {
    try { return realpathSync(根) } catch { return 根 }
  })
  if (!在任一根内(真, 真根们)) throw new Error('越界：' + 路径)
  return 真
}

/** 命令里不许出现地盘外的绝对路径。 */
function 查命令(命令) {
  // 管理口（2026-12-31）：工作台 run 这条路也拦，跟 run_command / run_background 同一个判据。
  const 碰口 = 碰管理口(命令, 请求?.管理端口)
  if (碰口) throw new Error('被拦住了：' + 碰口)
  const 禁止 = [/\bformat\s+[a-z]:/i, /\bdel\s+\/[sq]/i, /\brmdir\s+\/s/i, /Remove-Item[^\n]*-Recurse[^\n]*[A-Z]:\\/i]
  for (const 规 of 禁止) if (规.test(命令)) throw new Error('这条命令被规则挡了：' + 规)
  // 抓所有盘符绝对路径，看是不是都在地盘里
  const 盘符路径 = 找盘符路径(命令)
  for (const p of 盘符路径) {
    if (!在任一根内(p, 命令根们)) throw new Error('命令里出现了地盘外的路径：' + p)
  }
  // 相对路径的 .. 也要查（2026-12-14）：降级没沙箱时，..\家\... 这种能绕过去。
  for (const m of 找上跳(命令)) {
    const p = resolve(地盘, m[0])
    if (!在任一根内(p, 命令根们)) throw new Error('命令里绕出去了：' + m[0])
  }
}

function 干活() {
  const 做 = String(请求.做 ?? '')
  try {
    if (做 === 'list') {
      const 全 = 守住(请求.路径)
      if (!existsSync(全)) return 写回({ 结果: '（没有这个目录）' })
      const 条目 = readdirSync(全, { withFileTypes: true }).slice(0, 300)
      return 写回({ 结果: 条目.map((e) => (e.isDirectory() ? e.name + '/' : e.name)).join('\n') })
    }
    if (做 === 'read') {
      const 全 = 守住(请求.路径)
      if (!existsSync(全)) return 写回({ 结果: '（没有这个文件）' })
      const st = statSync(全)
      if (st.isDirectory()) return 写回({ 结果: '（这是目录，不是文件）' })
      if (st.size > 2 * 1024 * 1024) return 写回({ 错误: '文件太大（' + Math.round(st.size / 1024) + 'KB）' })
      const 行 = readFileSync(全, 'utf8').split('\n')
      const 上限 = Math.max(1, Number(请求.行数) || 400)
      const 取 = 行.slice(0, 上限).join('\n')
      return 写回({ 结果: 行.length > 上限 ? 取 + `\n…（还有 ${行.length - 上限} 行）` : 取 })
    }
    if (做 === 'write') {
      const 全 = 守住(请求.路径)
      mkdirSync(join(全, '..'), { recursive: true })
      // 覆盖前先留一份旧的到回收
      if (existsSync(全)) {
        const 回收 = join(地盘, '回收')
        mkdirSync(回收, { recursive: true })
        const 名 = basename(全) + '.' + Date.now() + '.bak'
        try { renameSync(全, join(回收, 名)) } catch (e) { 静默(e, '工作台-进程') }
      }
      writeFileSync(全, String(请求.内容 ?? ''), 'utf8')
      // 写完立刻贴低标签（2026-12-06）：不贴的话，沙箱里连自己写的文件都删不掉。
      try { execFileSync('icacls', [全, '/setintegritylevel', 'L'], { stdio: 'ignore' }) } catch (e) {
        // 贴标签失败要留痕（2026-12-11）：以前写死 D 盘一个不存在的目录，越界时恰好没记录。
        const 记下了 = 记审计(审计路, { 事: '贴标签失败', 路径: 全, 说明: String(e?.message ?? e) })
        if (!记下了) 静默(e, '工作台-进程（审计也没写下来）')
      }
      return 写回({ 结果: '写好了：' + 请求.路径 + '（' + String(请求.内容 ?? '').length + ' 字）' })
    }
    if (做 === 'remove') {
      const 全 = 守住(请求.路径)
      if (!existsSync(全)) return 写回({ 结果: '（没有这个文件）' })
      const 回收 = join(地盘, '回收')
      mkdirSync(回收, { recursive: true })
      const 名 = basename(全) + '.' + Date.now() + '.del'
      renameSync(全, join(回收, 名))
      return 写回({ 结果: '移进回收了：' + 名 + '（没真删，随时能拿回来）' })
    }
    if (做 === '重标') {
    // 维护动作（2026-12-06）：把目录下已有文件补上低完整性标签，让沙箱里能删。
    const 根 = 守住(String(请求.路径 ?? '.'))
    // 2026-12-11：只许标地盘。昨天今天各出过一次——有人把整个程序目录标成 Low，
    // 启动器一继承就降级，容器建进程报 5，查半天才发现。
    if (!在任一根内(根, [resolve(地盘)])) {
      return 写回({ 错误: '重标只用于地盘（' + 地盘 + '），不许标程序目录或家目录' })
    }
    let 改了 = 0
    const 走 = (dir) => {
      for (const 名 of readdirSync(dir)) {
        const p2 = join(dir, 名)
        let st
        try { st = statSync(p2) } catch { continue }
        if (st.isDirectory()) { try { execFileSync('icacls', [p2, '/setintegritylevel', '(OI)(CI)L'], { stdio: 'ignore' }) } catch (e) { 静默(e, '工作台-进程') } ; 走(p2); continue }
        try { execFileSync('icacls', [p2, '/setintegritylevel', 'L'], { stdio: 'ignore' }); 改了 += 1 } catch (e) { 静默(e, '工作台-进程') }
      }
    }
    try { 走(根) } catch (e) { 写回({ 错误: '重标失败：' + (e?.message ?? e) }) }
    写回({ 结果: '重标完成：' + 根 + '，处理 ' + 改了 + ' 个文件' })
    return
  }

  if (做 === 'run') {
      const 命令 = String(请求.命令 ?? '')
      if (命令.trim() === '') return 写回({ 错误: '命令是空的' })
      查命令(命令)
      跑命令(命令, 请求).then(写回)
      return
    }
    写回({ 错误: '不认识的活：' + 做 })
  } catch (e) {
    写回({ 错误: String(e?.message ?? e) })
  }
}


/** 跑一条命令：输出重定向到文件再读回来（管道在沙箱里会被挡）。 */
function 跑命令(命令, 请求) {
  return new Promise((受理) => {
    const 超时 = Math.min(Math.max(Number(请求.超时) || 30000, 1000), 300000)
    const 出文件 = join(地盘, '.临时', 'run-out-' + Date.now() + '.txt')
    const 错文件 = join(地盘, '.临时', 'run-err-' + Date.now() + '.txt')
    mkdirSync(join(地盘, '.临时'), { recursive: true })
    const fd出 = openSync(出文件, 'w')
    const fd错 = openSync(错文件, 'w')
    const 起 = Date.now()
    let 完 = false
    const 收 = (值) => { if (完) return; 完 = true; try { closeSync(fd出) } catch (e) { 静默(e, '工作台-进程') }; try { closeSync(fd错) } catch (e) { 静默(e, '工作台-进程') }; 受理(值) }

    let 子
    let 降级 = ''
    try {
      // 壳可配（2026-12-06）：默认 pwsh 7；参数钉死，进来先定 UTF-8，乱码这条要断根。
      const 壳 = String(请求.命令行程序 ?? 'pwsh')
      // 沙箱里是受限语言模式，不许设属性；pwsh 7 默认 UTF-8，只有老壳才加前置（2026-12-06）。
      const 是新壳 = 壳.toLowerCase().includes('pwsh')
      const 带编码 = 是新壳 ? 命令 : '$OutputEncoding=[Text.Encoding]::UTF8;[Console]::OutputEncoding=[Text.Encoding]::UTF8;' + 命令
      const 壳参 = ['-NoProfile', '-NonInteractive', '-Command', 带编码]
      const 沙 = 请求.沙箱 ?? null
      // 档位（2026-12-13，M4 沙箱收尾）：
      //   「设施不在」（执行器没编出来/被删了）→ 降级跑，但必须**大声说**：
      //     原因带回去，父进程记进档位，界面上看得见。不能静默降级。
      //   「机制坏了」（授不上权、Win32 失败）→ 仍然 fail-closed，
      //     执行器自己报 127 和原因，绝不偷偷起无隔离子进程。
      if (沙 !== null && 沙.开 === true) {
        const 执行器 = typeof 沙.执行器 === 'string' ? 沙.执行器 : ''
        if (执行器 === '' || !existsSync(执行器)) {
          // 「设施不在」：可以降级，但必须大声说（原因带回父进程，界面看得见）。
          降级 = '沙箱执行器不在：' + (执行器 === '' ? '（没配路径）' : 执行器)
        } else if (请求.命令行档?.档 !== '沙箱') {
          // 「机制坏了」（自检没过 / 没验过）：不降级，命令不跑（2026-12-31）。
          // 以前这里也降级直跑，等于沙箱一坏就悄悄变成无隔离——跟本文件顶上写的规矩正相反。
          const 原因 = String(请求.命令行档?.原因 ?? '档位不是沙箱')
          return 收({ 错误: '沙箱没通过自检，命令没跑（按失败关闭处理）：' + 原因
            + '。先修执行器（程序\\工具\\沙箱自检.mjs 看原因，管理员跑一次 程序\\工具\\引导.cmd），'
            + '或者在设置里明确把沙箱关掉再跑。' })
        }
      }
      if (降级 === '' && 沙 !== null && 沙.开 === true && typeof 沙.执行器 === 'string' && 沙.执行器 !== '' && existsSync(沙.执行器)) {
        // 走沙箱：受限令牌 + 工作区授权 + 低完整性，写只许白名单目录。
        // 有策略就用策略（2026-12-06）：模式、根、额外根、临时区全从它来。
        const 策 = 请求.策略 ?? null
        const 沙参 = 策 !== null
          ? ['--模式', 策.模式, '--工作区', 策.工作区根]
          : ['--模式', 沙.模式 === 'read-only' ? 'read-only' : 'workspace-write', '--工作区', 地盘]
        const 额外们 = 策 !== null
          ? [...(策.额外可写根 ?? []), ...(策.临时区 ? [策.临时区] : [])]
          : (Array.isArray(请求.额外根) ? 请求.额外根 : [])
        for (const 根 of 额外们) {
          if (typeof 根 === 'string' && 根 !== '') 沙参.push('--额外根', 根)
        }
        if (请求.放宽 === true) 沙参.push('--放宽')
        沙参.push('--', 壳, ...壳参)
        子 = spawn(沙.执行器, 沙参, {
          cwd: 地盘,
          stdio: ['ignore', fd出, fd错],
          windowsHide: true,
        })
      } else {
        子 = spawn(壳, 壳参, {
          cwd: 地盘,
          stdio: ['ignore', fd出, fd错],
          windowsHide: true,
        })
      }
    } catch (e) {
      return 收({ 错误: '起不了 shell：' + (e?.message ?? e) })
    }

    const 闹钟 = setTimeout(() => {
      try { 子.kill() } catch (e) { 静默(e, '工作台-进程') }
      const 半 = 读文件(出文件)
      收({ 结果: (半 + '\n[超时被杀]').trim(), 耗时: Date.now() - 起 })
    }, 超时)

    子.on('error', (e) => { clearTimeout(闹钟); 收({ 错误: 'shell 起不来：' + (e?.message ?? e) }) })
    子.on('exit', () => {
      clearTimeout(闹钟)
      const 出 = 读文件(出文件)
      const 错 = 读文件(错文件)
      const 合 = [出, 错 === '' ? '' : '[错] ' + 错].filter(Boolean).join('\n').trim()
      // 降级要写在结果最前面（2026-12-13）：命令是跑起来了，但这一趟没沙箱。
      const 头 = 降级 === '' ? '' : ('[注意] 这一趟没走沙箱：' + 降级 + '\n')
      收({ 结果: (头 + (合 === '' ? '（没有输出）' : 合)).trim(), 耗时: Date.now() - 起, ...(降级 === '' ? {} : { 降级 }) })
    })
  })
}

function 读文件(p) {
  try {
    const 字 = readFileSync(p)
    // 编码自适应（2026-12-06）：pwsh 7 重定向可能写 GBK，先严格 UTF-8，不干净再按 GBK。
    try { return new TextDecoder('utf-8', { fatal: true }).decode(字).trim() } catch (e) { 静默(e, '工作台-进程') }
    try { return new TextDecoder('gbk').decode(字).trim() } catch (e) { 静默(e, '工作台-进程') }
    return 字.toString('utf8').trim()
  } catch { return '' }
}

干活()
