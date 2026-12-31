// 工具（2026-11-30 改成注册制）
// 定义和用法分开：定义进 tools 字段，用法进尾巴（拼成一段「用哪个、别用什么」）。
// 谁注册谁出现——以后插件挂进来，调一次 注册工具 就自动进这两处，不用改框架。

import {
  readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync, realpathSync,
} from 'node:fs'
import { resolve, join, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 在根内, 在任一根内 } from './路径范围.js'
import { 默认环境 } from './环境.js'
import { 干活, 看地盘, 设额外根, 设沙箱禁写, 设地盘 as 设工作台地盘 } from './工作台.js'
import { search, renderHits } from '../dsh-metabolism/recall.js'
import { info, warn } from './日志.js'
import { ToolService } from './工具服务.js'
import { 已放行 } from './守门.js'
import { 有通行证 } from './通行证状态.js'
import { 列技能, 读技能 } from './技能.js'
import { 登记, 用 as 用能力 } from './插件表.js'

// 后台任务搬成插件了（2026-12-04）：内核不 import 它，只拿一个「取用函数」。
export let 取后台服务 = () => null
export function 设后台服务(取) {
  if (typeof 取 === 'function') 取后台服务 = 取
}

// 四个可选能力：坏了只坏这一块，不往外抛（2026-12-01）
import { 问用户 } from './问答.js'

/**
 * 本地工具允许动的根。宿主建根时用 设允许根 指过来；没指就一律拒绝越界操作。
 * 2026-12-24：可以给一个，也可以给一串——角色只许动自己那几个目录就是这么说的。
 * 给一串时，允许根 取第一个当默认，判断一律按「在任意一个里」算。
 */
export function 设允许根(路径, 环 = 默认环境) {
  const 们 = (Array.isArray(路径) ? 路径 : [路径]).filter((p) => typeof p === 'string' && p.trim() !== '')
  if (们.length === 0) return
  const 解们 = 们.map((p) => resolve(p.trim()))
  环.允许根们 = 解们
  环.允许根 = 解们[0]
}
export function 看允许根(环 = 默认环境) {
  return 环.允许根
}
/** 全部允许根（数组）。没设过就用 允许根 兜一个；一个都没有就是空数组。 */
export function 看允许根们(环 = 默认环境) {
  if (Array.isArray(环.允许根们) && 环.允许根们.length > 0) return [...环.允许根们]
  return 环.允许根 ? [环.允许根] : []
}
/** 自留地：我的地方，随便写、随便跑，不用问（2026-11-30 用户给的）。 */
export function 设自留地(路径, 环 = 默认环境) {
  if (typeof 路径 === 'string' && 路径 !== '') {
    环.自留地根 = resolve(路径)
    同步额外根(环)
  }
}
export function 看自留地(环 = 默认环境) {
  return 环.自留地根
}
/** 人格目录：心跳可以自己改 我/相处/签名（宪法另有硬拦）。 */
export function 设人格目录(路径, 环 = 默认环境) {
  if (typeof 路径 === 'string' && 路径 !== '') {
    环.人格根 = resolve(路径)
    同步额外根(环)
  }
}

/**
 * 地盘：工具真正干活的地方。
 * 以前这里没接，工作台默认指着 D 盘，搬家之后它还往 D 跑（2026-12-01 修）。
 */
export function 设地盘(路径, 环 = 默认环境) {
  if (typeof 路径 !== 'string' || 路径 === '') return
  设工作台地盘(路径, 环)
  取后台服务()?.设地盘?.(路径)
}

/** 基础额外根：配置里的沙箱额外根（家、logs、临时、小宿主）。
 *  2026-12-08 加：以前这里只报「自留地 + 人格」，把配置那几份整份顶掉了，
 *  于是写 程序 永远判越界，改配置也没用。 */
/** 程序根：程序自己在这儿。
 *  2026-12-12：沙箱启动器在正常运行时会把**每一个额外根**整棵树刷成 Low
 *  （授目录树里逐个标）。程序树要是被刷了，启动器自己降级，容器建进程一律报 5，
 *  而且下一次就再也起不来。所以程序目录永远不能当额外根，配置里写错了也不认。 */
const 程序根 = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** 额外根挑一遍：程序目录剔掉（并记一条），其余照旧。 */
export function 挑安全额外根(们) {
  if (!Array.isArray(们)) return []
  const 出 = []
  for (const x of 们) {
    if (typeof x !== 'string' || x === '') continue
    const 全 = resolve(x)
    if (在根内(全, 程序根)) {
      warn('沙箱额外根：程序目录不能当额外根（' + 全 + '）——启动器会把整棵树刷成 Low，自己降级后容器就起不来。已经跳过。')
      continue
    }
    出.push(全)
  }
  return 出
}

export function 设基础额外根(们, 环 = 默认环境) {
  if (!Array.isArray(们)) return
  环.基础根们 = 挑安全额外根(们)
  同步额外根(环)
}

/** 看当前的基础额外根（测试、排查用）。 */
export function 看基础额外根(环 = 默认环境) {
  return [...环.基础根们]
}

/** 把「基础根 + 自留地 + 人格」都报给工作台，让它们不被判越界。 */
function 同步额外根(环) {
  const 们 = [...环.基础根们]
  if (环.自留地根 !== '') 们.push(环.自留地根)
  if (环.人格根 !== '') 们.push(环.人格根)
  设额外根([...new Set(们)], 环)
  // 2026-12-14：人格目录进工作台（文件工具写得了自己），但不进沙箱策略根（命令不许写宪法）。
  设沙箱禁写(环.人格根 !== '' ? [环.人格根] : [], 环)
}
/** 单次读回来的字数上限：按行截断挡不住单行大文件，得再封一道。 */
export const 最大字数 = 50000
/** 找文件、搜内容时跳过的目录。 */
const 跳过目录 = new Set(['node_modules', '.git', '日志', '回收', '.临时', '备份',
  '__pycache__', '.venv', 'venv', '.cache', '.pytest_cache', '.mypy_cache',
  '.next', '.nuxt', 'dist', 'build', '.idea', '.vscode'])
/**
 * 有些重目录是按前缀成堆的（pip-install-xxxx、pip-unpack-xxx），
 * 一个一个列进上面的表列不完——按前缀挡。
 */
const 跳过目录前缀 = ['pip-']
/** 这个目录要不要跳过。 */
export function 跳过目录名字(名) {
  const 文 = String(名 ?? '')
  if (跳过目录.has(文)) return true
  for (const 前 of 跳过目录前缀) if (文.startsWith(前)) return true
  return false
}

/** 家在哪：默认假家，立根时会指过来。 */
export function 设家(路径, 环 = 默认环境) {
  if (typeof 路径 === 'string' && 路径 !== '') 环.家 = 路径
}
export function 看家(环 = 默认环境) {
  return 环.家
}

// ---------- 工具表：交给 工具服务 ----------
// 2026-11-30 改：以前是模块级 Map，插件注不进来。现在真正干活的是 ToolService，
// 这里只保留一个默认实例，供不经过根的调用方（影子测试、脚本）照旧用。

/**
 * 默认服务（2026-12-05 说明）：**只给不建根的脚本用**——影子测试、一次性验证。
 * 正式跑的时候，工具全在根上的 ctx.tools 里（五个工具插件点名注册），
 * 这个实例是空的，没有任何工具，不要拿它当「正式的工具表」。
 */
const 默认服务 = new ToolService()

/** 注册一个工具（走默认服务）。插件请用 ctx.tools.注册。 */
export function 注册工具(定义, 执行, 选项 = {}) {
  return 默认服务.注册(定义, 执行, 选项)
}

export function 注销工具(名) {
  return 默认服务.注销(名)
}

export function 有工具(名) {
  return 默认服务.有(名)
}

/** 给模型看的工具声明（按名字排序）。 */
export function 工具声明() {
  return 默认服务.声明()
}

/** 工具用法（按名字排序）。 */
export function 工具用法() {
  return 默认服务.用法()
}

/** 工具变更：装/卸时回调 (动作, 名字, 版本)。返回撤销函数。 */
export function 监听工具(fn) {
  return 默认服务.监听(fn)
}

/** 工具注册版本：装/卸一次 +1。 */
export function 工具版本() {
  return 默认服务.版本()
}

/** 执行一次工具调用。 */
export async function 执行工具(名字, 参数) {
  return 默认服务.执行(名字, 参数)
}

export { 默认服务 as 默认工具服务 }


// ---------- 小工具 ----------

/** 宪法不许由工具写：那是硬闸，只有用户能改（2026-12-01）。 */
const 宪法错 = '宪法不许由工具写：那份是硬闸，要改得用户点头。'
/**
 * 这个名字是不是宪法那份（2026-12-31）。
 * Windows 下文件名不分大小写，尾部的点和空格会被文件系统吃掉——
 * 宪法.MD、宪法.md␠、宪法.md. 跟 宪法.md 是同一个文件，以前按原样比，这几种写法全都拦不住。
 */
function 是宪法名(名) {
  return String(名 ?? '').trim().replace(/[. ]+$/, '').toLowerCase() === '宪法.md'
}
export function 挡宪法(路径) {
  const 文 = String(路径 ?? '').trim()
  if (是宪法名(文.split(/[\\/]/).pop())) throw new Error(宪法错)
  // 再按真实路径查一遍：junction / 符号链接 / 大小写变体指向同一份文件时也拦。
  let 真 = ''
  try { 真 = 真实路径(文) } catch { 真 = '' }
  if (真 !== '' && 是宪法名(真.split(/[\\/]/).pop())) throw new Error(宪法错)
}

/**
 * 跟到真实路径：存在的部分用 realpath 解开；还不存在的尾巴拼到最近存在的父目录真实路径上。
 * 这样 junction / symlink 不能把路径判断骗到根外，新建文件也能在创建前判出来。
 */
function 真实路径(路径) {
  let 当前 = resolve(String(路径 ?? ''))
  const 尾巴 = []
  for (;;) {
    try {
      const 真 = realpathSync.native ? realpathSync.native(当前) : realpathSync(当前)
      return 尾巴.length === 0 ? 真 : join(真, ...尾巴.reverse())
    } catch {
      const 上一级 = dirname(当前)
      if (上一级 === 当前) return resolve(String(路径 ?? ''))
      尾巴.push(basename(当前))
      当前 = 上一级
    }
  }
}

export function 安全检查(路径, 环 = 默认环境) {
  // 2026-12-24：允许根可以是一串，落在任意一个里就算在内。
  const 根们 = 看允许根们(环)
  if (根们.length === 0) throw new Error('允许根没设，工具不能动任何地方')
  const 全 = resolve(路径)
  const 真全 = 真实路径(全)
  if (!在任一根内(真全, 根们.map((r) => 真实路径(r)))) {
    // 刚被用户批过的，放行一次（守门批准时会记一笔）
    if (已放行(全, 环) || 已放行(真全, 环)) return 全
    // 自留地是自由的：在那儿写东西、跑命令都不必问
    if (环.自留地根 !== '' && 在根内(真全, 真实路径(环.自留地根))) return 全
    // 通行证期间不拦（2026-12-12）：守门那边已经留过痕了，这里不再二次拦。
    // 宪法不在这条路上——挡宪法是另一道硬闸，通行证管不着它。
    if (有通行证()) return 全
    throw new Error('这个路径不在工作区里')
  }
  return 全
}

export function 模式转正则(模式) {
  let s = ''
  for (let i = 0; i < 模式.length; i += 1) {
    const c = 模式[i]
    if (c === '*' && 模式[i + 1] === '*') {
      if (模式[i + 2] === '/') { s += '(?:.*/)?'; i += 2 } else { s += '.*'; i += 1 }
    } else if (c === '*') s += '[^/\\\\]*'
    else if (c === '?') s += '[^/\\\\]'
    else if ('\\/^$.|+()[]{}'.includes(c)) s += '\\' + c
    else s += c
  }
  return new RegExp('^' + s + '$')
}

/**
 * 走一个目录树，把文件收回来。
 *
 * 2026-12-25 修：上限以前只在「取完一个目录」之后查一次——单个大目录
 * （工作篮\老宅 有九万文件）一次性全塞进来，上限形同虚设：
 * 实测取到 14716 个文件，接着 search_text 把它们逐个同步读完，
 * 主线程堵了一百多秒，宿主整个冻住——语音、停止、界面全不响应，
 * 用户只能重启宿主，而那一轮还没落盘，全丢了。
 *
 * 现在每收一个条目就查一次上限；再加每个目录的条目上限、目录总数上限、
 * 重目录跳过（node_modules / pip-* / .git 这些）。
 */
export function 走目录(根, 上限 = 2000) {
  const 结果 = []
  const 栈 = [根]
  const 根真 = 真实路径(根)
  let 看过目录 = 0
  while (栈.length > 0 && 结果.length < 上限 && 看过目录 < 4000) {
    const 当前 = 栈.pop()
    看过目录 += 1
    let 条目 = []
    try { 条目 = readdirSync(当前, { withFileTypes: true }) } catch { continue }
    let 这个目录里的 = 0
    for (const e of 条目) {
      if (结果.length >= 上限 || 这个目录里的 >= 5000) break
      这个目录里的 += 1
      const 全 = join(当前, e.name)
      let 真 = ''
      try { 真 = realpathSync.native ? realpathSync.native(全) : realpathSync(全) } catch { continue }
      if (!在根内(真, 根真)) continue
      if (e.isDirectory()) { if (!跳过目录名字(e.name)) 栈.push(全) }
      else 结果.push(全)
    }
  }
  return 结果
}

// ---------- 内置工具 ----------
// 工具定义已搬到 核心/工具定义/ 与 插件/工具-*（2026-12-04）。
// 这个文件现在只剩「地盘/允许根/自留地」这些零件，以及给脚本用的默认服务。
