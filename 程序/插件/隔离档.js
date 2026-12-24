// 隔离档探测（2026-12-13）
//
// 为什么要它：进程桥有三种模式（容器 / 受限令牌 / 普通），
// 但模式是构造时定死的死值（进程桥.js:40），没人去试「这一档在这台机器上到底能不能用」。
// 探测的规矩只有一条：不看退出码，看事实。
//
// 三档（强 → 弱）：
//   容器     启动器-容器.exe      断网 + 只读写自己包目录 + 资源上限
//   受限令牌 启动器-受限令牌.exe   挡写 + 通信通；禁网靠防火墙规则（只针对插件专用 node 副本）
//   放行     直接起               什么都不挡，只在人工批准的单次例外里用
//
// 文件沙箱不在这条链上——它管的是「命令能写哪儿」，是另一根轴。
// 退档链管的是「这段外来代码整段关在哪」。

import { spawn, execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync, copyFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'

const 这里 = dirname(fileURLToPath(import.meta.url))

export const 档位们 = ['容器', '受限令牌', '放行']

/**
 * 自动退档链只走这两档（2026-12-13）。
 * 放行不自动兜底：它是「什么都不挡」，自动落到它等于把没隔离当成了降档。
 * 两档都不行就失败关闭——外来插件不加载，总比悄悄没隔离地跑起来强。
 * 放行档还在，只是要人显式指定（配置 插件档位: 放行），那是人工批准的单次例外。
 */
export const 链档们 = ['容器', '受限令牌']

/**
 * 判据（纯函数，2026-12-13）：这一档的事实够不够。
 * 分开写是因为三档的「正常表现」不一样：容器读不到外部是正常的，
 * 受限令牌写不进工作区也是正常的——写盘本来就由父进程裁决代劳。
 */
export function 判档(档, 事 = {}) {
  const 缺口们 = []
  if (档 === '容器') {
    if (事.写工作区 !== true) 缺口们.push('连自己的包目录都写不进')
    if (事.写外部 !== false) 缺口们.push('外部目录写得进去——没关住')
    if (事.读外部 !== false) 缺口们.push('外部文件读得到——像受限令牌，不像容器')
    if (事.能网 !== false) 缺口们.push('外网通着——没关进笼子')
  } else if (档 === '受限令牌') {
    // 「写工作区=false」是这一档的正常表现，不算缺口。
    if (事.写外部 !== false) 缺口们.push('外部目录写得进去——没挡住')
    if (事.读外部 !== true) 缺口们.push('外部文件读不到——不像受限令牌')
    // 禁网是这一档承诺的一半（2026-12-13 补上）：
    // 这一档靠防火墙挡专用 node 副本的出站。副本不在、或者规则没建，禁网就等于没做，
    // 而插件照样跑起来了——那不叫降档，叫假装关着门。
    if (事.能网 === true) 缺口们.push('外网通着——没禁住网')
  }
  return { 可用: 缺口们.length === 0, 缺口们 }
}

export const 档位说明 = {
  容器: '断网、只读写自己包目录、资源与时长上限。管「外来代码」',
  受限令牌: '挡写、能通信；禁网靠防火墙规则（只针对插件专用 node 副本）。管「插件跑在哪儿」',
  放行: '什么都不挡。只在人工批准的单次例外里用，日志必须写明「本次无隔离」',
}

/**
 * 容器备料（2026-12-13）：探测和真跑必须用同一套料，不然「探过了」不作数。
 * 四件事：建包目录 → 按 SID 授权 → 降到 Low（容器是低完整性，写不了中完整性目录）
 * → 把 node 复制进包目录（容器读不到 E 盘）。
 */
export function 容器备料() {
  const 根 = 容器包目录()
  try { mkdirSync(根, { recursive: true }) } catch { /* 目录建不出来就往下走 */ }
  let sid = ''
  try {
    sid = execFileSync(join(这里, '启动器-容器.exe'), ['--sid'], { encoding: 'utf8', timeout: 15000 }).trim().replace(/^SID=/i, '')
  } catch { /* 取不到 SID 就往下走 */ }
  if (sid !== '') {
    try { execFileSync('icacls', [根, '/grant', '*' + sid + ':(OI)(CI)F', '/T'], { stdio: 'ignore' }) } catch { /* 授权失败就往下走 */ }
  }
  try { execFileSync('icacls', [根, '/setintegritylevel', 'Low', '/T'], { stdio: 'ignore' }) } catch { /* 降 Low 失败就往下走 */ }
  let node副本 = join(根, 'node.exe')
  try { if (!existsSync(node副本)) copyFileSync(process.execPath, node副本) } catch { node副本 = process.execPath }
  return { 根, node副本 }
}

/** 容器包目录：容器的家只在 Packages/<包名>/LocalState（房本第十一节铁律）。 */
export function 容器包目录() {
  const 基 = process.env.LOCALAPPDATA ?? join(process.env.USERPROFILE ?? 'C:/Users/Public', 'AppData', 'Local')
  return join(基, 'Packages', 'changming.box9', 'LocalState')
}

/**
 * 子进程环境白名单（2026-12-24）：容器/受限令牌子进程不准直接继承 process.env。
 * 为什么：内核 readEnv() 把 小宿主/.env 读进了 process.env，模型钥匙（DEEPSEEK_API_KEY 等）
 * 顺着 启动器-容器 → CreateProcessAsUser(lpEnvironment=0) 整份漏进了「离网、不可信」的容器。
 * 只留系统跑 node 必需的几个键；USERPROFILE/LOCALAPPDATA/APPDATA 指到临时目录（容器自己的根/工作区），
 * 别指真用户目录。实测缺这三个之一时 CreateProcessAsUser 报 203（ERROR_ENVVAR_NOT_FOUND）。
 */
export function 容器环境(额外 = {}, 临时目录 = '') {
  const 键们 = ['SystemRoot', 'windir', 'SystemDrive', 'ComSpec', 'PATHEXT', 'NUMBER_OF_PROCESSORS', 'PROCESSOR_ARCHITECTURE', 'OS']
  const 出 = {}
  for (const k of 键们) {
    const v = process.env[k]
    if (typeof v === 'string' && v !== '') 出[k] = v
  }
  const 家 = String(临时目录 ?? '')
  if (家 !== '') {
    出.USERPROFILE = 家
    出.LOCALAPPDATA = 家
    出.APPDATA = 家
    出.TEMP = 家
    出.TMP = 家
  }
  return { ...出, ...额外 }
}

/** 插件专用 node 副本：防火墙规则 changming-plugin-block 只挡这个 exe。 */
export function 专用node路径() {
  return join(这里, '..', '..', '工作篮', '插件运行时', '插件node.exe')
}

/** 探针引导：容器里 node 读不了脚本文件，所以走 base64 data URL。 */
function 探针引导() {
  const 源码 = readFileSync(join(这里, '探针.mjs'), 'utf8')
  const 地址 = 'data:text/javascript;base64,' + Buffer.from(源码, 'utf8').toString('base64')
  return 'await import(' + JSON.stringify(地址) + ')'
}

/** 起一个探针进程，把它报上来的事实收回来。 */
function 跑探针(命令, 参数们, 环境, 毫秒 = 40000) {
  return new Promise((了) => {
    let 出 = ''
    let 死了 = false
    let 子 = null
    try {
      子 = spawn(命令, 参数们, {
        env: 环境,
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      })
    } catch (e) {
      了({ 成了: false, 事实: {}, 错: String(e?.message ?? e) })
      return
    }
    const 收事实 = () => {
      const 事实 = {}
      for (const 行 of 出.split('\n')) {
        const 净 = 行.trim()
        if (!净.startsWith('{')) continue
        try { const 件 = JSON.parse(净); if (typeof 件?.名 === 'string') 事实[件.名] = 件.值 } catch { /* 不是事实行，跳过 */ }
      }
      return 事实
    }
    const 钟 = setTimeout(() => {
      死了 = true
      try { 子.kill('SIGKILL') } catch { /* 杀不掉就留着 */ }
      // 超时也要把已经收到的事实交出去——探针可能早报完了，只是收尾卡住
      const 事实 = 收事实()
      了({ 成了: Object.keys(事实).length > 0, 事实, 错: '探针超时', 输出: 出.slice(-1200) })
    }, 毫秒)
    子.stdout.on('data', (块) => { 出 += String(块) })
    子.stderr.on('data', (块) => { 出 += String(块) })
    子.on('error', (e) => {
      clearTimeout(钟)
      了({ 成了: false, 事实: {}, 错: String(e?.message ?? e), 输出: 出.slice(-1200) })
    })
    子.on('exit', () => {
      if (死了) return
      clearTimeout(钟)
      const 事实 = 收事实()
      了({ 成了: Object.keys(事实).length > 0, 事实, 错: '', 输出: 出.slice(-1200) })
    })
  })
}

/** 临时目录：探针的写与不写，只发生在临时区里，不碰真家。 */
function 备临时(名) {
  const 根 = join(tmpdir(), '长命-探针-' + 名 + '-' + Date.now() + '-' + Math.floor(Math.random() * 1000))
  mkdirSync(根, { recursive: true })
  return 根
}

/** 外部目录 + 外部文件：探针写它该失败、读它受限令牌该成功。 */
function 备外部() {
  const 根 = 备临时('外部')
  const 文件 = join(根, '探针读.txt')
  writeFileSync(文件, '探针', 'utf8')
  return { 根, 文件 }
}

/**
 * 容器档探测：起一次容器，看它到底关没关住。
 * 判据（都来自事实，不看退出码）：
 *   写工作区成功 + 写外部失败 + 读外部失败 + 连不上外网
 */
export async function 探容器({ 毫秒 = 60000 } = {}) {
  const 启动器 = join(这里, '启动器-容器.exe')
  const 缺口们 = []
  if (!existsSync(启动器)) {
    return { 档: '容器', 可用: false, 事实: {}, 缺口们: ['启动器-容器.exe 不在'], 原因: '执行器缺失' }
  }
  // 备料跟真跑同一套（2026-12-13）：探过了不作数的话，退档链就没意义了。
  const { 根, node副本 } = 容器备料()

  const 工作区 = 备临时('工作区')
  const 外部 = 备外部()
  const 环境 = 容器环境({ DSH_PROBE_WORK: 根, DSH_PROBE_OUT: 外部.根, DSH_PROBE_FILE: 外部.文件 }, 根)
  const 果 = await 跑探针(启动器, ['--cwd', 根, '--', node副本, '--input-type=module', '-e', 探针引导()], 环境, 毫秒)
  const 事 = 果.事实
  const 判 = 判档('容器', 事)
  const 可用 = 果.成了 && 判.可用 === true
  if (!果.成了) {
    缺口们.push('探针没报上来：' + (果.错 || '没输出'))
  } else {
    缺口们.push(...判.缺口们)
  }
  try {
    rmSync(工作区, { recursive: true, force: true })
    rmSync(外部.根, { recursive: true, force: true })
  } catch { /* 清不掉就算了 */ }
  return {
    档: '容器',
    可用,
    事实: 事,
    缺口们,
    输出: 果.输出 ?? '',
    原因: 可用 ? '容器探针全过：挡写、读不到外部、断网' : ('容器不可用：' + (缺口们.join('；') || '事实不全')),
  }
}

/**
 * 受限令牌档探测：起一次受限进程，看它挡没挡住写。
 * 断网不作可用性判据——那要靠防火墙规则（针对插件专用 node 副本），
 * 规则不在就只标缺口，不算这一档不可用。
 */
export async function 探受限令牌({ 毫秒 = 45000 } = {}) {
  const 启动器 = join(这里, '启动器-受限令牌.exe')
  const 缺口们 = []
  if (!existsSync(启动器)) {
    return { 档: '受限令牌', 可用: false, 事实: {}, 缺口们: ['启动器-受限令牌.exe 不在'], 原因: '执行器缺失' }
  }
  const 专用 = 专用node路径()
  const 有专用 = existsSync(专用)
  if (!有专用) {
    缺口们.push('插件专用 node 副本不在——防火墙规则只挡那个 exe，这一档挡不住网')
  }
  const node = 有专用 ? 专用 : process.execPath

  const 工作区 = 备临时('工作区')
  const 外部 = 备外部()
  const 环境 = 容器环境({ DSH_PROBE_WORK: 工作区, DSH_PROBE_OUT: 外部.根, DSH_PROBE_FILE: 外部.文件 }, 工作区)
  const 果 = await 跑探针(启动器, ['--cwd', 工作区, '--', node, '--input-type=module', '-e', 探针引导()], 环境, 毫秒)
  const 事 = 果.事实
  // 受限令牌档的子进程本来就不该直接写盘——写盘由父进程裁决代劳（加载.js:93）。
  // 所以「工作区写不进」是这一档的正常表现，不是缺口；判据只看挡没挡住写、读放没放开。
  const 判 = 判档('受限令牌', 事)
  const 可用 = 果.成了 && 判.可用 === true
  if (!果.成了) {
    缺口们.push('探针没报上来：' + (果.错 || '没输出'))
  } else {
    缺口们.push(...判.缺口们)
  }
  try {
    rmSync(工作区, { recursive: true, force: true })
    rmSync(外部.根, { recursive: true, force: true })
  } catch { /* 清不掉就算了 */ }
  return {
    档: '受限令牌',
    可用,
    事实: 事,
    缺口们,
    输出: 果.输出 ?? '',
    原因: 可用 ? '受限令牌探针过：挡写' : ('受限令牌不可用：' + (缺口们.join('；') || '事实不全')),
  }
}

/** 放行档：直接起，什么都不挡。最后的兜底，所以它永远「可用」。 */
export async function 探放行({ 毫秒 = 30000 } = {}) {
  const 工作区 = 备临时('工作区')
  const 外部 = 备外部()
  const 环境 = { ...process.env, DSH_PROBE_WORK: 工作区, DSH_PROBE_OUT: 外部.根, DSH_PROBE_FILE: 外部.文件 }
  const 果 = await 跑探针(process.execPath, ['--input-type=module', '-e', 探针引导()], 环境, 毫秒)
  try {
    rmSync(工作区, { recursive: true, force: true })
    rmSync(外部.根, { recursive: true, force: true })
  } catch { /* 清不掉就算了 */ }
  return {
    档: '放行',
    可用: 果.成了,
    事实: 果.事实,
    缺口们: ['无隔离：什么都挡不住'],
    输出: 果.输出 ?? '',
    原因: 果.成了 ? '放行档可用（兜底：本次无隔离）' : '放行档都起不来：' + (果.错 || '没输出'),
  }
}

/**
 * 探一档：按档名分派。
 */
export async function 探一档(档, 选项 = {}) {
  if (档 === '容器') return await 探容器(选项)
  if (档 === '受限令牌') return await 探受限令牌(选项)
  return await 探放行(选项)
}

/**
 * 探测缓存（2026-12-13）：一台机器上档位不会一分钟变一次，探一次记五分钟。
 * 免得每挂一个插件就重探一遍——探容器要起真容器，慢。
 */
const 探缓存表 = new Map()
const 探缓存毫秒 = 5 * 60 * 1000
export async function 探缓存(档, 选项 = {}) {
  const 旧 = 探缓存表.get(档)
  if (旧 !== undefined && 选项.重探 !== true && Date.now() - 旧.于 < 探缓存毫秒) return 旧.果
  const 果 = await 探一档(档, 选项)
  探缓存表.set(档, { 于: Date.now(), 果 })
  return 果
}

/**
 * 退档链（2026-12-13）：从强到弱，一档一档试。
 * 探(档) → { 可用, 原因 }；起(档) → 布尔。
 * 探不过就跳过；探过了却起不来，也退下一档。
 * 每一档都记进「走过」，界面才说得清「为什么退到这一档」。
 */
export async function 走退档链({ 档们 = 链档们, 探, 起 } = {}) {
  const 走过 = []
  for (const 档 of 档们) {
    const 探果 = await 探(档)
    if (探果?.可用 !== true) {
      走过.push({ 档, 结果: '不可用', 原因: String(探果?.原因 ?? '探针没过') })
      continue
    }
    const 成了 = await 起(档)
    if (成了 === true) {
      走过.push({ 档, 结果: '成了', 原因: String(探果?.原因 ?? '') })
      return { 档, 原因: String(探果?.原因 ?? ''), 走过, 失败: false }
    }
    走过.push({ 档, 结果: '起不来', 原因: '这一档探针过了，但插件没就绪' })
  }
  return { 档: null, 原因: '没有一档成得了', 走过, 失败: true }
}

/**
 * 三档可用性快照（2026-12-13）：界面要能回答「这台机器上哪几档能用」。
 * 不阻塞：第一次调用时后台去探，界面先看到「探测中」，几秒后刷新成真结果。
 */
let 快照缓存 = null
let 快照于 = 0
let 快照活 = null

export async function 档位快照({ 等 = false } = {}) {
  if (快照缓存 !== null && Date.now() - 快照于 < 5 * 60 * 1000) return 快照缓存
  if (快照活 === null) {
    快照活 = (async () => {
      const 探们 = []
      for (const 档 of 档位们) {
        const 果 = await 探缓存(档)
        探们.push({
          档,
          可用: 果?.可用 === true,
          原因: String(果?.原因 ?? ''),
          缺口们: Array.isArray(果?.缺口们) ? 果.缺口们 : [],
        })
      }
      快照缓存 = { 探们, 于: Date.now() }
      快照于 = Date.now()
      快照活 = null
      return 快照缓存
    })()
    快照活.catch(() => { 快照活 = null })
  }
  if (等 === true) return await 快照活
  return { 探们: [], 探测中: true }
}

/**
 * 选档：从强到弱探，第一个可用的就是它。
 * 每一档都探过了，所以「为什么退到这一档」有据可查。
 */
export async function 选档({ 顺序 = 链档们, 强制 = null } = {}) {
  const 探测们 = []
  if (强制 !== null) {
    const 探 = 强制 === '容器' ? await 探容器() : 强制 === '受限令牌' ? await 探受限令牌() : await 探放行()
    探测们.push(探)
    return { 档: 探.可用 ? 强制 : null, 原因: 探.原因, 探测们 }
  }
  for (const 档 of 顺序) {
    const 探 = 档 === '容器' ? await 探容器() : 档 === '受限令牌' ? await 探受限令牌() : await 探放行()
    探测们.push(探)
    if (探.可用) return { 档, 原因: 探.原因, 探测们 }
  }
  return { 档: null, 原因: '没有一档探针通过（放行档要人显式指定，不自动兜底）', 探测们 }
}