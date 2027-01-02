// 工作台（2026-11-29）
// 内核这边的手：给一条活，起一个执行进程，等它回话，把结果拿回来。
// 不用管道（沙箱挡），全走文件；超时就杀。
//
// 2026-12-22（环境彻底解）：地盘/沙箱/审计路这些从模块级单例搬进环境，每个根一份。
// 不传环境就落回默认环境（脚本、测试、单根照旧）。代码根、命令行档缓存、序号仍是全局——
// 代码根是机器级事实，命令行档是机器级缓存，序号只是要个唯一数。

import { spawn } from 'node:child_process'
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 解析策略 } from './沙箱策略.js'
import { 在根内 } from './路径范围.js'
import { 查命令行档 } from './命令行档.js'
import { 已放行 } from './守门.js'
import { 有可写根, 在可写根内 } from './可写根.js'
import { 静默 } from './日志.js'
import { 看管理端口 } from './管理口.js'
import { 默认环境 } from './环境.js'
import { 取实例 } from './检查点.js'

const 本目录 = dirname(fileURLToPath(import.meta.url))
const 执行进程 = join(本目录, '工作台-进程.mjs')

/** 两条路径是不是同一条：都归一成绝对路径、忽略大小写。 */
function 同一条(a, b) {
  try {
    return resolve(String(a)).toLowerCase() === resolve(String(b)).toLowerCase()
  } catch {
    return false
  }
}

/** 刚被批过的那条路径，在不在这次调用带的凭据里。 */
function 已批准含(名单, 路径) {
  if (!Array.isArray(名单) || 名单.length === 0) return false
  return 名单.some((项) => typeof 项 === 'string' && 项 !== '' && 同一条(项, 路径))
}

/** 跑命令用哪个壳（2026-12-06）：默认 pwsh 7；出问题改回 powershell 即可。 */
export function 设命令行程序(路径, 环 = 默认环境) {
  if (typeof 路径 === 'string' && 路径 !== '') 环.命令行程序 = 路径
}
export function 看命令行程序(环 = 默认环境) {
  return 环.命令行程序
}

/**
 * 命令行现在在哪一档（2026-12-13，M4 沙箱收尾）。
 * 探一次就记住：执行器在不在是 O(1)，自检一天跑一次、结论落盘。
 * 降级不静默——档位和原因都要能被界面看见。
 * 这是机器级缓存，不进环境；但探测要认哪个根的执行器，所以吃一个 沙 参数。
 */
let 命令行档态 = { 档: '未知', 原因: '还没探过', 缺口们: [], 自检: null, 于: null }

export function 记命令行档(档, 原因, 补 = {}) {
  命令行档态 = { 档, 原因: String(原因 ?? ''), 缺口们: [], 自检: null, 于: new Date().toISOString(), ...补 }
  return 命令行档态
}

export function 看命令行档() {
  return { ...命令行档态 }
}

/** 探一次：执行器在不在 + 自检过没过。探过了不重复探，除非有人要求。 */
export async function 探命令行档({ 重探 = false, 沙 = null } = {}) {
  if (!重探 && 命令行档态.档 !== '未知') return 命令行档态
  const 果 = await 查命令行档({ 沙: 沙 ?? 默认环境.沙箱 })
  命令行档态 = { ...果, 于: new Date().toISOString() }
  return 命令行档态
}

/** 沙箱（2026-12-06）：跑命令走 启动器-沙箱.exe；关掉就退回直接跑。 */
export function 设沙箱(选项, 环 = 默认环境) {
  if (选项 && typeof 选项 === 'object') {
    环.沙箱 = {
      开: 选项.开 === true,
      执行器: typeof 选项.执行器 === 'string' ? 选项.执行器 : 环.沙箱.执行器,
      模式: 选项.模式 === 'read-only' ? 'read-only' : 'workspace-write',
      额外根: Array.isArray(选项.额外根) ? 选项.额外根.filter((x) => typeof x === 'string' && x !== '') : (环.沙箱.额外根 ?? []),
      // 命令环境白名单外的键（2027-01-02）：用户点名要留给命令的环境变量。
      // 键名写在 配置.json 的「命令环境键」里，值从宿主环境取——只放键名，不放值。
      环境键们: Array.isArray(选项.环境键们) ? 选项.环境键们.filter((x) => typeof x === 'string' && x !== '') : (环.沙箱.环境键们 ?? []),
      // 2026-12-25：「这个根上的沙箱是设过的」——守门靠它认「完全权限」。
      // 默认环境里那份 沙箱（开:false）是没设过的底，不算用户选了完全权限。
      已设: true,
    }
    // 沙箱设置变了，档位作废——下一次活现探。
    命令行档态 = { 档: '未知', 原因: '沙箱设置刚变，重新探', 缺口们: [], 自检: null, 于: null }
  }
}
export function 看沙箱(环 = 默认环境) {
  return { ...环.沙箱 }
}
export function 设额外根(们, 环 = 默认环境) {
  if (Array.isArray(们)) 环.额外根们 = 们.filter((x) => typeof x === 'string' && x !== '')
}

/** 设「不进沙箱」的根（2026-12-14）：只在策略里剔掉，工作台的路径检查照旧认。 */
export function 设沙箱禁写(们, 环 = 默认环境) {
  if (Array.isArray(们)) 环.沙箱禁写们 = 们.filter((x) => typeof x === 'string' && x !== '')
}

/** 代码根（2026-12-22）：代码目录永不进沙箱额外根——被授目录标成 Low，node 继承后整套瘫掉。
 *  跟 沙箱禁写们 并列：禁写是「工作台认、但不进沙箱」，代码根是「既不进沙箱、也要告警」。
 *  机器级事实，不进环境。 */
let 代码根们 = []
export function 设代码根(们) {
  if (Array.isArray(们)) 代码根们 = 们.filter((x) => typeof x === 'string' && x !== '')
}

export function 设地盘(路径, 环 = 默认环境) {
  if (typeof 路径 === 'string' && 路径 !== '') 环.地盘根 = 路径
}

export function 看地盘(环 = 默认环境) {
  return 环.地盘根
}

/**
 * 审计写哪儿（2026-12-11）：以前子进程里写死 D 盘一个不存在的目录，
 * 结果越界发生的时候恰好没有记录。现在由宿主从家根推出来传进来。
 */
export function 设审计路(路径, 环 = 默认环境) {
  if (typeof 路径 === 'string' && 路径 !== '') 环.审计路 = 路径
}
export function 看审计路(环 = 默认环境) {
  return 环.审计路
}

let 序号 = 0

/**
 * 交给工作台一件活。
 * @param {object} 请求 {做:'run'|'read'|'write'|'list'|'remove', ...}
 * @param {object} [选项] {超时, 环境}
 * @returns {Promise<{结果?:string, 错误?:string, 耗时?:number}>}
 */
function 干活一次(请求, 选项 = {}) {
  const 环 = 选项.环境 ?? 默认环境
  return new Promise((受理) => {
    try {
      mkdirSync(环.地盘根, { recursive: true })
      const 临时 = join(环.地盘根, '.临时')
      mkdirSync(临时, { recursive: true })
      序号 += 1
      const 名 = `${Date.now()}-${序号}`
      const 请求文件 = join(临时, `请-${名}.json`)
      const 结果文件 = join(临时, `果-${名}.json`)
      // 额外根：自留地这类「我的地方」也算合法范围（2026-11-30）
      // 每次调用解析一份策略（2026-12-06）：执行器只认它，不读全局配置。
      // 合并默认额外根与这次调用带的额外根（审批放宽就靠后者）
      const 这次额外 = [...(Array.isArray(请求.额外根) ? 请求.额外根 : []), ...(环.额外根们 ?? [])]
      // 2026-12-22：代码根永不进沙箱额外根——被授目录标成 Low，node 继承后整套瘫掉。
      const 被剔代码根 = []
      const 剔了代码根 = 这次额外.filter((x) => {
        const 是代码根 = 代码根们.some((根) => 在根内(x, 根) || 在根内(根, x))
        if (是代码根) 被剔代码根.push(x)
        return !是代码根
      })
      if (被剔代码根.length > 0) console.warn('[工作台] 代码根被拒进沙箱额外根：' + 被剔代码根.join('、'))
      // 2026-12-14：人格目录只给「工作台」用（文件工具），不进沙箱策略根——命令不许写宪法。
      // 两个方向都剔：既剔掉「在禁写根里面」的，也剔掉「包着禁写根」的（比如把家整个配进来）。
      const 沙箱额外 = 剔了代码根.filter((x) => !环.沙箱禁写们.some((禁) => 在根内(x, 禁) || 在根内(禁, x)))
      const 策略 = 解析策略({ 根: 环.地盘根, 额外根: 沙箱额外, 会话: 选项.会话 ?? 'kernel' })
      // 档位（2026-12-13，M4）：子进程看不到父进程的模块状态，结论得带过去。
      const 档 = 选项.命令行档 ?? 看命令行档()
      writeFileSync(请求文件, JSON.stringify({ ...请求, 地盘: 环.地盘根, 额外根: 这次额外, 命令行程序: 环.命令行程序, 沙箱: 环.沙箱, 策略, 审计路: 环.审计路, 命令行档: 档, 管理端口: 看管理端口() }), 'utf8')

      const 超时 = Math.min(Math.max(Number(选项.超时) || 60000, 1000), 300000)
      const 子 = spawn(process.execPath, [执行进程, 请求文件, 结果文件], {
        stdio: 'ignore',
        windowsHide: true,
      })

      let 收过 = false
      const 收 = (值) => {
        if (收过) return
        收过 = true
        受理(值)
      }

      const 闹钟 = setTimeout(() => {
        try { 子.kill() } catch (e) { 静默(e, '工作台') }
        收({ 错误: `工作台超过 ${Math.round(超时 / 1000)} 秒没回话，杀了` })
      }, 超时)

      子.on('error', (e) => {
        clearTimeout(闹钟)
        收({ 错误: '工作台起不来：' + e.message })
      })
      子.on('exit', () => {
        clearTimeout(闹钟)
        try {
          if (!existsSync(结果文件)) return 收({ 错误: '工作台没留下结果' })
          const 果 = JSON.parse(readFileSync(结果文件, 'utf8'))
          // 降级（2026-12-13，M4）：子进程发现沙箱用不了，会在结果里带上原因。
          // 这里记下来——档位变了要让界面看见，不能悄悄降。
          if (typeof 果?.降级 === 'string' && 果.降级 !== '') {
            记命令行档('无隔离', 果.降级, { 缺口们: ['执行时降级'] })
            console.log('[工作台] 沙箱降级：' + 果.降级)
          }
          收(果)
        } catch (e) {
          收({ 错误: '结果读不了：' + (e?.message ?? e) })
        }
      })
    } catch (e) {
      受理({ 错误: '派活失败：' + (e?.message ?? e) })
    }
  })
}
/** 审批回调（2026-12-06）：越界时问用户；批了就带一份更宽的策略重跑，只这一趟。 */
export function 设问审批(函数, 环 = 默认环境) {
  if (typeof 函数 === 'function') 环.问审批 = 函数
}

export async function 干活(请求, 选项 = {}) {
  const 环 = 选项.环境 ?? 默认环境
  // 档位（2026-12-13，M4）：先探一次，结论带进子进程。
  // 自检在独立进程里跑（核心/命令行档.js），不会把宿主堵死。
  const 档 = await 探命令行档({ 沙: 环.沙箱 })
  const 这次选项 = { ...选项, 命令行档: 档, 环境: 环 }
  // 检查点（2026-12-27）：write_file 真正落盘前存前像，落盘成功后记账。
  // 越界重试也走这里：失败的尝试不留点，批准后的那一趟才记。
  const 带检查一次 = async (本次请求, 本次选项) => {
    if (String(本次请求?.做 ?? '') !== 'write') return await 干活一次(本次请求, 本次选项)
    const 本次环 = 本次选项.环境 ?? 默认环境
    const 全 = resolve(本次环.地盘根, String(本次请求?.路径 ?? ''))
    let 凭 = null
    // 2026-12-31：实例从选项/上下文取（每根一份），不再硬读模块级单例。
    // 没有检查点实例时不拦写，但要留痕（写不是前像的前提）。
    const 检 = 本次选项.检查点 ?? 取实例(本次选项)
    try {
       凭 = 检 ? await 检.自动前像({ 会话号: 本次选项.会话号 ?? '', 锚seq: 本次选项.检查点轮 ?? null, 路径: 全, 操作: 'write_file', 环境: 本次环 }) : null
    } catch (e) {
      return { 错误: '被拦住了：检查点没存上（' + (e?.message ?? e) + '）；文件未改动。' }
    }
    const 回 = await 干活一次(本次请求, 本次选项)
    const 成 = !回?.错误
    try {
      if (检) await 检.自动记后(凭, { 成功: 成, 操作: 'write_file' })
    } catch (e) {
      if (成) 回.结果 = String(回?.结果 ?? '') + '\n检查点没记上：' + (e?.message ?? e)
      静默(e, '工作台')
    }
    if (成 && !检) 回.结果 = String(回?.结果 ?? '') + '\n（检查点没存：这次没有可用的检查点实例）'
    else if (成 && 凭?.跳过) 回.结果 = String(回?.结果 ?? '') + '\n（检查点没存：' + (凭.原因 || '敏感文件不自动存') + '）'
    return 回
  }
  const 一次 = await 带检查一次(请求, 这次选项)
  const 错 = String(一次?.错误 ?? '')
  if (!错.startsWith('越界：')) return 一次

  const 越界路径 = 错.slice('越界：'.length).trim()
  // 放宽到它所在的目录，不动更高层。
  const 目录 = 越界路径.replace(/[\\/][^\\/]*$/, '')
  if (目录 === '' || 目录 === 越界路径) return 一次

  // 显式批准（2026-12-13）：这次调用是带着审批凭据下来的，直接放宽重跑，不再问第二遍。
  // 凭据只认这一条路径、这一次调用；同目录下的别的文件不算。
  // 2026-12-25（记账统一）：放行簿里有的也算数——守门 60 秒内同一条路径不再弹卡
  // （回 true，不带已批准），这里只认 已批准 的话，同一个动作第二次又要问一遍。
  // 2026-12-25（判据统一）：可写根里面的写本来就免问（守门 也是按可写根判的）；
  // 地盘/额外根只是沙箱的技术边界，不该在这儿变成第二道审批。要不要问，只留守门。
  const 越界全 = resolve(看地盘(环), 越界路径)
  // 没设可写根 = 写闸没开（这时 在可写根内 一律返回 true）——那不算「可写根放行」，不能算数。
  const 可写根放行 = 有可写根(环) && 在可写根内(越界全, 环)
  if (已批准含(请求?.已批准, 越界路径) || 已放行(越界全, 环) || 可写根放行) {
    return await 带检查一次({
      ...请求,
      放宽: true, // 这一趟是放行的：不许动标签、不许递归改子项
      额外根: [...(Array.isArray(请求.额外根) ? 请求.额外根 : (环.额外根们 ?? [])), 目录],
    }, 这次选项)
  }
  // 其余的：越界原样交回去，这里不再弹卡（要不要问，守门那一张卡说了算）。
  return 一次
}
/** 给别的模块用：拿当前的审批回调（没有就 null）。 */
export function 看问审批(环 = 默认环境) {
  return 环.问审批
}
