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
import { createHash } from 'node:crypto'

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
  // 2027-01-03：文件名里带执行器的指纹。
  // 以前只按天：同一天换一副执行器，两边的结论互相盖——
  // 一台机器上跑两套（隔离实例各有各的执行器）时，A 的结论会把 B 的顶掉。
  const 指纹 = createHash('sha256').update(String(执行器)).digest('hex').slice(0, 8)
  return join(程序根, 'logs', '沙箱自检-' + 天 + '-' + 指纹 + '.json')
}

/** 读自检结论。读不到或者对不上这个执行器，都当作「还没验过」。 */
export function 读自检({ 执行器 = '' } = {}) {
  try {
    const j = JSON.parse(readFileSync(自检缓存路({ 执行器 }), 'utf8'))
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
 * 预热自检（2027-01-03）：起一次自检进程，等它出结论。
 *
 * 为什么要有：自检一天跑一次、结论落盘，宿主只读缓存。
 * 「第一天没有结论」那个窗口过去是「按机制可用处理」——等于没验过就上。
 * 现在改成：预热把窗口压短，没结论时命令不放行。
 *
 * 在跑的那一次是共享的：宿主启动预热一次，命令真要跑时等的是同一次，不重复起进程。
 */
let 自检中的 = null
let 自检中的执行器 = ''

export function 预热自检({ 执行器 = '', 超时毫秒 = 90000 } = {}) {
  if (自检中的 !== null && 自检中的执行器 === 执行器) return 自检中的.结
  const 已有 = 读自检({ 执行器 })
  if (已有 !== null) return Promise.resolve(已有)
  const 结 = 跑自检进程({ 执行器, 超时毫秒 })
    .catch((e) => ({ 好: false, 说明: String(e?.message ?? e), 码: -1 }))
    .then((果) => {
      if (自检中的 !== null && 自检中的.结 === 结) { 自检中的 = null; 自检中的执行器 = '' }
      return 果
    })
  自检中的 = { 执行器, 结 }
  自检中的执行器 = 执行器
  return 结
}

/**
 * 等一个自检结论出来（2027-01-03）。
 * 没结论就是没结论——不拿「机制大概能用」糊过去。
 * @returns {Promise<{有结论:boolean, 好:boolean, 说明:string, 码:number}>}
 */
export async function 等自检结论({ 执行器 = '', 超时毫秒 = 90000 } = {}) {
  const 已有 = 读自检({ 执行器 })
  if (已有 !== null) return { 有结论: true, 好: 已有.好 === true, 说明: 已有.说明, 码: 已有.码 }
  const 果 = await 预热自检({ 执行器, 超时毫秒 })
  const 结论 = (果 && typeof 果.好 === 'boolean') ? 果 : 读自检({ 执行器 })
  if (!结论) return { 有结论: false, 好: false, 说明: '自检没出结论', 码: -1 }
  return { 有结论: true, 好: 结论.好 === true, 说明: String(结论.说明 ?? ''), 码: Number(结论.码 ?? 0) }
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
