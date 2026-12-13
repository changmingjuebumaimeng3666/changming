// 命令行档位（2026-12-13，M4 沙箱收尾）
//
// 文件沙箱跟插件隔离档是两回事：那个管「外来代码跑在哪儿」，这个管「我跑命令时能写哪儿」。
//
// 两个档：
//   沙箱    执行器在 + 自检过 → 走 启动器-沙箱.exe，写只许工作区与白名单。
//   无隔离  执行器不在，或者自检没过 → 直接跑，但必须**大声说**。
//
// 规矩（2026-12-13 定）：
//   · 「设施不在」（执行器没编出来、机器上没装）可以降级，但降级必须留痕：
//     写审计、控制台喊一句、结果里带上原因、界面上看得见。
//   · 「机制坏了」（授不上权、Win32 失败）不行——那种必须 fail-closed。
//     执行器自己会报 127 和原因，绝不偷偷起无隔离子进程（启动器-沙箱.cs 没动过）。
//   · 降级不静默：宁可少一层隔离，也不能让人以为门关着。
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const 这里 = dirname(fileURLToPath(import.meta.url))

export const 命令行档们 = ['沙箱', '无隔离']

export const 档位说明 = {
  沙箱: '写只许工作区与白名单目录；越界弹审批，批了只放宽这一次。',
  无隔离: '写只靠工具层的路径判在挡（进程外那道），命令本身不带沙箱。',
}

/** 自检缓存落哪儿：跟着审计路走；没有就退到 logs。 */
function 缓存路(审计路 = '') {
  const 底 = 审计路 !== '' ? dirname(审计路) : join(dirname(这里), '..', '..', 'logs')
  return join(底, '沙箱自检-' + new Date().toISOString().slice(0, 10) + '.json')
}

/**
 * 跑沙箱自检：写、读、删、越界四步（脚本在 程序\工具\沙箱自检.ps1）。
 * 一天一次，同一个执行器只跑一次，结论落盘。
 * @returns {{好:boolean, 说明:string, 码:number, 缓存?:boolean}}
 */
export function 跑沙箱自检({ 沙 = {}, 壳 = 'pwsh', 地盘 = '', 审计路 = '' } = {}) {
  const 缓存 = 缓存路(审计路)
  const 执行器 = String(沙?.执行器 ?? '')
  try {
    const 旧 = JSON.parse(readFileSync(缓存, 'utf8'))
    if (旧?.执行器 === 执行器 && typeof 旧.好 === 'boolean') {
      return { 好: 旧.好, 说明: String(旧.说明 ?? ''), 码: Number(旧.码 ?? 0), 缓存: true }
    }
  } catch { /* 没有缓存就真跑一遍 */ }

  const 脚本 = join(这里, '..', '工具', '沙箱自检.ps1')
  if (!existsSync(脚本)) return { 好: false, 说明: '自检脚本不在：' + 脚本, 码: -1 }
  if (执行器 === '' || !existsSync(执行器)) return { 好: false, 说明: '执行器不在：' + (执行器 === '' ? '（没配路径）' : 执行器), 码: -1 }
  try {
    const 参 = ['--模式', 'workspace-write', '--工作区', String(地盘 ?? '')]
    for (const 根 of (Array.isArray(沙?.额外根) ? 沙.额外根 : [])) 参.push('--额外根', 根)
    参.push('--', 壳, '-NoProfile', '-NonInteractive', '-File', 脚本, '-工作区', String(地盘 ?? ''))
    const r = spawnSync(执行器, 参, { encoding: 'utf8', timeout: 120000 })
    const 果 = {
      好: r.status === 0,
      说明: String((r.stdout || '') + (r.stderr || '')).trim().slice(0, 300),
      码: Number(r.status ?? -1),
    }
    try {
      mkdirSync(dirname(缓存), { recursive: true })
      writeFileSync(缓存, JSON.stringify({ 执行器, ...果 }), 'utf8')
    } catch { /* 缓存写不下去不影响结论 */ }
    return 果
  } catch (e) {
    return { 好: false, 说明: String(e?.message ?? e), 码: -1 }
  }
}

/**
 * 查命令行现在在哪一档。
 * 沙箱没开不是故障——那是人自己关的，原因要写清楚。
 * @returns {{档:string, 原因:string, 缺口们:string[], 自检:object|null}}
 */
export function 查命令行档({ 沙 = {}, 壳 = 'pwsh', 地盘 = '', 审计路 = '' } = {}) {
  if (沙?.开 !== true) {
    return { 档: '无隔离', 原因: '配置里把沙箱关了（沙箱开=false）——这不是故障', 缺口们: [], 自检: null }
  }
  const 执行器 = String(沙?.执行器 ?? '')
  if (执行器 === '' || !existsSync(执行器)) {
    return {
      档: '无隔离',
      原因: '沙箱执行器不在：' + (执行器 === '' ? '（没配路径）' : 执行器),
      缺口们: ['执行器不在'],
      自检: null,
    }
  }
  const 自检 = 跑沙箱自检({ 沙, 壳, 地盘, 审计路 })
  if (自检.好 !== true) {
    return {
      档: '无隔离',
      原因: '沙箱自检没过（码 ' + 自检.码 + '）：' + (自检.说明 || '没有说明'),
      缺口们: ['自检没过'],
      自检,
    }
  }
  return { 档: '沙箱', 原因: '沙箱自检通过', 缺口们: [], 自检 }
}
