// 工作台（2026-11-29）
// 内核这边的手：给一条活，起一个执行进程，等它回话，把结果拿回来。
// 不用管道（沙箱挡），全走文件；超时就杀。

import { spawn } from 'node:child_process'
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 解析策略 } from './沙箱策略.js'
import { 在根内 } from './路径范围.js'
import { 查命令行档 } from './命令行档.js'
import { 静默 } from './日志.js'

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

/** 地盘：干活的地方。不在外面动。 */
let 地盘根 = process.env.搬家地盘 || join(本目录, '..', '..', '工作篮')
/** 额外允许的根：自留地这种。地盘之外，但可以自由动。 */
let 额外根们 = []
/** 沙箱禁写根（2026-12-14）：这些根只在「工作台」的允许范围里，不进沙箱的可写根。
 *  人格目录给文件工具用（写得进自己），但命令不许碰——宪法更是绝不能由命令改。 */
let 沙箱禁写们 = []
/** 跑命令用哪个壳（2026-12-06）：默认 pwsh 7；出问题改回 powershell 即可。 */
let 命令行程序 = 'pwsh'
export function 设命令行程序(路径) {
  if (typeof 路径 === 'string' && 路径 !== '') 命令行程序 = 路径
}
export function 看命令行程序() {
  return 命令行程序
}

/** 沙箱（2026-12-06）：跑命令走 启动器-沙箱.exe；关掉就退回直接跑。 */
let 沙箱 = { 开: false, 执行器: '', 模式: 'workspace-write' }

/**
 * 命令行现在在哪一档（2026-12-13，M4 沙箱收尾）。
 * 探一次就记住：执行器在不在是 O(1)，自检一天跑一次、结论落盘。
 * 降级不静默——档位和原因都要能被界面看见。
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
export async function 探命令行档({ 重探 = false } = {}) {
  if (!重探 && 命令行档态.档 !== '未知') return 命令行档态
  const 果 = await 查命令行档({ 沙: 沙箱 })
  命令行档态 = { ...果, 于: new Date().toISOString() }
  return 命令行档态
}

export function 设沙箱(选项) {
  if (选项 && typeof 选项 === 'object') {
    沙箱 = {
      开: 选项.开 === true,
      执行器: typeof 选项.执行器 === 'string' ? 选项.执行器 : 沙箱.执行器,
      模式: 选项.模式 === 'read-only' ? 'read-only' : 'workspace-write',
      额外根: Array.isArray(选项.额外根) ? 选项.额外根.filter((x) => typeof x === 'string' && x !== '') : (沙箱.额外根 ?? []),
    }
    // 沙箱设置变了，档位作废——下一次活现探。
    命令行档态 = { 档: '未知', 原因: '沙箱设置刚变，重新探', 缺口们: [], 自检: null, 于: null }
  }
}
export function 看沙箱() {
  return { ...沙箱 }
}
export function 设额外根(们) {
  if (Array.isArray(们)) 额外根们 = 们.filter((x) => typeof x === 'string' && x !== '')
}

/** 设「不进沙箱」的根（2026-12-14）：只在策略里剔掉，工作台的路径检查照旧认。 */
export function 设沙箱禁写(们) {
  if (Array.isArray(们)) 沙箱禁写们 = 们.filter((x) => typeof x === 'string' && x !== '')
}

/** 代码根（2026-12-22）：代码目录永不进沙箱额外根——被授目录标成 Low，node 继承后整套瘫掉。
 *  跟 沙箱禁写们 并列：禁写是「工作台认、但不进沙箱」，代码根是「既不进沙箱、也要告警」。 */
let 代码根们 = []
export function 设代码根(们) {
  if (Array.isArray(们)) 代码根们 = 们.filter((x) => typeof x === 'string' && x !== '')
}

export function 设地盘(路径) {
  if (typeof 路径 === 'string' && 路径 !== '') 地盘根 = 路径
}

export function 看地盘() {
  return 地盘根
}

/**
 * 审计写哪儿（2026-12-11）：以前子进程里写死 D 盘一个不存在的目录，
 * 结果越界发生的时候恰好没有记录。现在由宿主从家根推出来传进来。
 */
let 审计路 = ''
export function 设审计路(路径) {
  if (typeof 路径 === 'string' && 路径 !== '') 审计路 = 路径
}
export function 看审计路() {
  return 审计路
}

let 序号 = 0

/**
 * 交给工作台一件活。
 * @param {object} 请求 {做:'run'|'read'|'write'|'list'|'remove', ...}
 * @param {object} [选项] {超时}
 * @returns {Promise<{结果?:string, 错误?:string, 耗时?:number}>}
 */
function 干活一次(请求, 选项 = {}) {
  return new Promise((受理) => {
    try {
      mkdirSync(地盘根, { recursive: true })
      const 临时 = join(地盘根, '.临时')
      mkdirSync(临时, { recursive: true })
      序号 += 1
      const 名 = `${Date.now()}-${序号}`
      const 请求文件 = join(临时, `请-${名}.json`)
      const 结果文件 = join(临时, `果-${名}.json`)
      // 额外根：自留地这类「我的地方」也算合法范围（2026-11-30）
      // 每次调用解析一份策略（2026-12-06）：执行器只认它，不读全局配置。
      // 合并默认额外根与这次调用带的额外根（审批放宽就靠后者）
      const 这次额外 = [...(Array.isArray(请求.额外根) ? 请求.额外根 : []), ...(额外根们 ?? [])]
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
      const 沙箱额外 = 剔了代码根.filter((x) => !沙箱禁写们.some((禁) => 在根内(x, 禁) || 在根内(禁, x)))
      const 策略 = 解析策略({ 根: 地盘根, 额外根: 沙箱额外, 会话: 选项.会话 ?? 'kernel' })
      // 档位（2026-12-13，M4）：子进程看不到父进程的模块状态，结论得带过去。
      const 档 = 选项.命令行档 ?? 看命令行档()
      writeFileSync(请求文件, JSON.stringify({ ...请求, 地盘: 地盘根, 额外根: 这次额外, 命令行程序, 沙箱, 策略, 审计路, 命令行档: 档 }), 'utf8')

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
let 问审批 = null
export function 设问审批(函数) {
  if (typeof 函数 === 'function') 问审批 = 函数
}

export async function 干活(请求, 选项 = {}) {
  // 档位（2026-12-13，M4）：先探一次，结论带进子进程。
  // 自检在独立进程里跑（核心/命令行档.js），不会把宿主堵死。
  const 档 = await 探命令行档()
  const 这次选项 = { ...选项, 命令行档: 档 }
  const 一次 = await 干活一次(请求, 这次选项)
  const 错 = String(一次?.错误 ?? '')
  if (!错.startsWith('越界：')) return 一次

  const 越界路径 = 错.slice('越界：'.length).trim()
  // 放宽到它所在的目录，不动更高层。
  const 目录 = 越界路径.replace(/[\\/][^\\/]*$/, '')
  if (目录 === '' || 目录 === 越界路径) return 一次

  // 显式批准（2026-12-13）：这次调用是带着审批凭据下来的，直接放宽重跑，不再问第二遍。
  // 凭据只认这一条路径、这一次调用；同目录下的别的文件不算。
  if (已批准含(请求?.已批准, 越界路径)) {
    return await 干活一次({
      ...请求,
      放宽: true,
      额外根: [...(Array.isArray(请求.额外根) ? 请求.额外根 : (额外根们 ?? [])), 目录],
    }, 这次选项)
  }

  if (typeof 问审批 !== 'function') return 一次

  let 答 = null
  try {
    答 = await 问审批({
      问题: '要动「' + 越界路径 + '」——这在工作区外面。只准这一次？',
      选项们: ['允许一次', '拒绝'],
    })
  } catch { 答 = null }
  if (答 !== '允许一次') return 一次

  const 更宽 = {
    ...请求,
    放宽: true, // 这一趟是审批放行的：不许动标签、不许递归改子项
    额外根: [...(Array.isArray(请求.额外根) ? 请求.额外根 : (额外根们 ?? [])), 目录],
  }
  return await 干活一次(更宽, 这次选项)
}
/** 给别的模块用：拿当前的审批回调（没有就 null）。 */
export function 看问审批() {
  return 问审批
}
