// 引导（2026-12-13）：这台机器准备好没有，让外来插件能安全地跑。
//
// 三件事，都要管理员才能弄：
//   1. 插件专用 node 副本 —— 工作篮\插件运行时\插件node.exe
//      为什么要副本：防火墙只挡这一个 exe，宿主自己的 node 照常用。
//      没有副本，受限令牌档就会退回宿主 node，禁网当场失效而且没人知道
//      （这条洞是 2026-12-13 抓出来的，进程桥那边已经改成「缺副本就退档」）。
//   2. 防火墙规则 changming-plugin-block —— 出站阻止，只针对上面那个副本。
//   3. 容器档案 Changming.Box9 —— AppContainer 档案，普通权限建不出来。
//
// 规矩：这一块只报事实，不改系统。要改走「程序\工具\引导.cmd」（管理员跑一次）。
import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 专用node路径 } from './隔离档.js'

const 这里 = dirname(fileURLToPath(import.meta.url))

export const 规则名 = 'changming-plugin-block'
export const 容器包名 = 'Changming.Box9'

/** 一次性管理员动作的入口：程序\工具\引导.cmd */
export const 引导命令 = '程序\\工具\\引导.cmd'

/** PowerShell 一次问完：是不是管理员、防火墙规则长什么样。
 *  输出走 UTF-8（PowerShell 默认按 GBK 吐，中文路径会烂）。 */
const 问一次 = [
  '[Console]::OutputEncoding=[Text.Encoding]::UTF8',
  "$o=[ordered]@{}",
  'try { $o.管理员 = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator) } catch { $o.管理员 = $false }',
  'try {',
  "  $r = Get-NetFirewallRule -DisplayName '" + 规则名 + "' -ErrorAction SilentlyContinue | Select-Object -First 1",
  '  if ($null -eq $r) { $o.规则 = $null } else {',
  '    $a = $r | Get-NetFirewallApplicationFilter',
  '    $o.规则 = [ordered]@{ 启用=[string]$r.Enabled; 方向=[string]$r.Direction; 动作=[string]$r.Action; 程序=[string]$a.Program }',
  '  }',
  '} catch { $o.规则 = $null; $o.规则错 = [string]$_.Exception.Message }',
  '$o | ConvertTo-Json -Compress -Depth 4',
].join('\n')

/** 跑一段 PowerShell，拿 stdout。失败不抛，返回 { 错, 出 }。 */
function 跑PS(脚本) {
  return new Promise((了) => {
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', 脚本], {
      encoding: 'utf8',
      timeout: 25000,
      windowsHide: true,
      maxBuffer: 4 * 1024 * 1024,
    }, (错, 出) => { 了({ 错: 错 ? String(错?.message ?? 错) : '', 出: String(出 ?? '') }) })
  })
}

/** 两条路径是不是同一个（Windows 不分大小写，分隔符也可能不一样）。 */
export function 同一路径(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a === '' || b === '') return false
  const 甲 = resolve(a).replace(/[\\/]+$/, '').toLowerCase()
  const 乙 = resolve(b).replace(/[\\/]+$/, '').toLowerCase()
  return 甲 === 乙
}

let 缓存 = null
let 缓存于 = 0
const 缓存毫秒 = 60 * 1000

/**
 * 查这台机器准备好了没有（只读，不改系统）。
 * 缓一分钟——界面每几秒轮询一次，不缓会一直起 PowerShell。
 */
export async function 查引导({ 重探 = false } = {}) {
  if (!重探 && 缓存 !== null && Date.now() - 缓存于 < 缓存毫秒) return 缓存

  const 副本 = resolve(专用node路径())
  const 有副本 = existsSync(副本)

  const ps = await 跑PS(问一次)
  let 信 = {}
  try { 信 = JSON.parse(String(ps.出 ?? '').trim()) } catch { 信 = {} }
  const 管理员 = 信.管理员 === true
  const 规则 = 信.规则 ?? null

  let 规则好 = false
  let 规则详情 = '查不到这条规则（防火墙服务没起，或者没以管理员跑过引导）'
  if (规则 !== null) {
    const 指向对 = 同一路径(规则.程序, 副本)
    const 开着 = String(规则.启用) === 'True' || 规则.启用 === true
    const 出站 = String(规则.方向) === 'Outbound'
    const 阻止 = String(规则.动作) === 'Block'
    规则好 = 指向对 && 开着 && 出站 && 阻止
    规则详情 = 规则好
      ? ('已就位：出站阻止，只挡 ' + 规则.程序)
      : ('不对：' + (开着 ? '' : '没启用 ') + (出站 ? '' : '方向不是出站 ') + (阻止 ? '' : '动作不是阻止 ') + (指向对 ? '' : '指向的程序不是插件专用副本（现在挡的是 ' + String(规则.程序 ?? '空') + '）'))
  }

  const 包目录 = join(process.env.LOCALAPPDATA ?? join(process.env.USERPROFILE ?? '', 'AppData', 'Local'), 'Packages', 容器包名)
  const 有档案 = existsSync(包目录)

  const 件们 = [
    {
      名: '插件专用node副本',
      好: 有副本,
      详情: 有副本 ? ('在：' + 副本) : ('不在：' + 副本 + '——防火墙只挡这个 exe，没它受限令牌档的禁网当场失效'),
    },
    {
      名: '防火墙规则',
      好: 规则好,
      详情: 规则详情,
    },
    {
      名: '容器档案',
      好: 有档案,
      详情: 有档案 ? ('在：' + 包目录) : ('不在：' + 包目录 + '——普通权限建不出来，要管理员建一次'),
    },
  ]

  const 齐 = 件们.every((x) => x.好)
  缓存 = {
    齐,
    管理员,
    件们,
    缺们: 件们.filter((x) => !x.好).map((x) => x.名),
    怎么修: 齐 ? null : ('以管理员身份跑一次 ' + 引导命令),
    问错: ps.错 === '' ? null : ps.错,
    于: new Date().toISOString(),
  }
  缓存于 = Date.now()
  return 缓存
}

/** 引导入口文件在不在（界面上要能告诉人去哪儿跑）。 */
export function 引导入口() {
  return join(这里, '..', '..', '工具', '引导.cmd')
}
