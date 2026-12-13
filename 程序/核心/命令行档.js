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
//
// 自检为什么在独立进程里跑（2026-12-13 踩过）：
// 自检要起一次执行器 + pwsh + 四步读写，在宿主进程里同步跑会把事件循环堵死——
// 整个宿主假死。现在独立进程自己跑、自己写缓存，宿主只读缓存。
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const 这里 = dirname(fileURLToPath(import.meta.url))
const 程序根 = join(这里, '..', '..')

export const 命令行档们 = ['沙箱', '无隔离']

export const 档位说明 = {
  沙箱: '写只许工作区与白名单目录；越界弹审批，批了只放宽这一次。',
  无隔离: '写只靠工具层的路径判在挡（进程外那道），命令本身不带沙箱。',
}

/** 自检缓存：按天 + 按执行器路径。执行器换了或被删了，结论就不作数。 */
export function 自检缓存路({ 执行器 = '', 日期 = '' } = {}) {
  const 天 = 日期 || new Date().toISOString().slice(0, 10)
  return join(程序根, 'logs', '沙箱自检-' + 天 + '.json')
}

/** 读自检结论。读不到或者对不上这个执行器，都当作「还没验过」。 */
export function 读自检({ 执行器 = '' } = {}) {
  try {
    const j = JSON.parse(readFileSync(自检缓存路(), 'utf8'))
    if (String(j?.执行器 ?? '') !== String(执行器)) return null
    if (typeof j?.好 !== 'boolean') return null
    return { 好: j.好, 说明: String(j.说明 ?? ''), 码: Number(j.码 ?? 0) }
  } catch {
    return null
  }
}

/**
 * 起一个独立进程跑自检，等它退出。
 * 不用 spawnSync——那会把宿主的事件循环堵死（2026-12-13 踩过）。
 * @returns {Promise<{好:boolean, 说明:string, 码:number}|null>}
 */
export function 跑自检进程({ 执行器 = '', 超时毫秒 = 90000 } = {}) {
  return new Promise((了) => {
    const 脚本 = join(这里, '..', '工具', '沙箱自检.mjs')
    if (!existsSync(脚本)) { 了({ 好: false, 说明: '自检脚本不在：' + 脚本, 码: -1 }); return }
    let 子 = null
    let 完了 = false
    const 收 = (值) => { if (完了) return; 完了 = true; 了(值) }
    const 钟 = setTimeout(() => {
      try { 子?.kill() } catch { /* 杀不掉就留着 */ }
      收({ 好: false, 说明: '自检超时（' + Math.round(超时毫秒 / 1000) + ' 秒没回话）', 码: -1 })
    }, 超时毫秒)
    try {
      子 = spawn(process.execPath, [脚本, 执行器], { stdio: 'ignore', windowsHide: true })
    } catch (e) {
      clearTimeout(钟)
      收({ 好: false, 说明: String(e?.message ?? e), 码: -1 })
      return
    }
    子.on('error', (e) => { clearTimeout(钟); 收({ 好: false, 说明: String(e?.message ?? e), 码: -1 }) })
    子.on('exit', () => {
      clearTimeout(钟)
      const 果 = 读自检({ 执行器 })
      收(果 ?? { 好: false, 说明: '自检进程没留下结论', 码: -1 })
    })
  })
}

/**
 * 查命令行现在在哪一档（异步）。
 * 沙箱没开不是故障——那是人自己关的，原因要写清楚。
 * @returns {Promise<{档:string, 原因:string, 缺口们:string[], 自检:object|null}>}
 */
export async function 查命令行档({ 沙 = {}, 审计路 = '', 探 = true } = {}) {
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
  let 自检 = 读自检({ 执行器 })
  if (自检 === null && 探 === true) {
    自检 = await 跑自检进程({ 执行器 })
  }
  if (自检 === null) {
    return { 档: '未知', 原因: '还没验过（自检没跑过）', 缺口们: ['没验过'], 自检: null }
  }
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
