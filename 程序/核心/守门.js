// 守门：越界要点头（2026-11-30）
//
// 我们做不出真沙箱，那就做「凭什么动别处得你点头」。
// 工具要碰地盘（工作篮）和允许根以外的地方，就先问审批服务；批了才放行一次。
//
// 2026-12-12 加了「可写根」：允许根管读（读随便），可写根管写。
// 写操作（write_file / edit_file，以及看起来在写的命令）落在可写根之外，也要点头。
// 没设可写根时这一层整段不生效，行为跟以前一模一样。
//
// 这层只做两件事：挑出「像地盘外的路径」，和把「批准一次」记成一张会过期的放行条。
// 问谁、怎么问，交给 审批.js——那儿才是服务。这样聊天之外（定时、自主）也能问同一套。

import { resolve } from 'node:path'
import { 归一写路径, 同路径 } from './路径范围.js'
import { 真实路径, 在真根内 } from './真实路径.js'
import { 审批服务, 结果 } from './审批.js'
import { 静默, 报一次 } from './日志.js'
import { 有通行证, 通行证留痕 } from './通行证状态.js'
import { 有可写根, 在可写根内, 是只读 } from './可写根.js'
import { 记审计 } from './审计.js'
import { 默认环境 } from './环境.js'

/** 记一条放行（批准之后调）。 */
export function 记放行(路径们, 毫秒 = 60000, 环 = 默认环境) {
  const 到 = Date.now() + 毫秒
  for (const p of 路径们 ?? []) 环.放行簿.set(String(p).toLowerCase(), 到)
}

/** 这个路径是不是刚被批过。 */
export function 已放行(路径, 环 = 默认环境) {
  const 键 = String(路径).toLowerCase()
  const 到 = 环.放行簿.get(键)
  if (到 === undefined) return false
  if (Date.now() > 到) {
    环.放行簿.delete(键)
    return false
  }
  return true
}

/** 清空放行簿（测试用）。 */
export function 清放行(环 = 默认环境) {
  环.放行簿.clear()
}

/** 哪些参数是「路径类」：只扫这些，别扫正文。 */
const 路径类键 = ['path', '路径', 'url', '网址', 'command', '命令', 'cwd', 'from', 'to', '起', '止', '目录', 'out', 'file', '文件']

/**
 * 从工具参数里把「路径类」的串摘出来拼成一段文本。
 * 只扫路径类参数：正文里提到某个路径不算越界（心跳写日志时踩过这个坑）。
 */
function 扫路径类串(参数) {
  const 串们 = []
  const 走 = (值, 键) => {
    if (typeof 值 === 'string') {
      if (键 === '' || 路径类键.includes(键)) 串们.push(值)
      return
    }
    if (Array.isArray(值)) { for (const x of 值) 走(x, 键); return }
    if (值 !== null && typeof 值 === 'object') {
      for (const [k, v] of Object.entries(值)) 走(v, k)
    }
  }
  走(参数, '')
  return 串们.join('\n')
}

/**
 * 从一段文本里认出所有像路径的片段，返回解析后的绝对路径。
 * 只认真正的盘符路径：前面不能紧挨着字母（否则 URL 里的 "http://" 会被当成 p:\ 盘路径），
 * 冒号后面也不能是 "//"（那是协议，不是路径）。2026-12-02 修。
 */
function 认路径(文, 地盘) {
  const 出 = []
  const 串 = String(文 ?? '')
  for (const m of 串.matchAll(/(?<![A-Za-z0-9])([A-Za-z]:[\\/](?!\/)[^\s"`;,|)>]*)/g)) {
    出.push(resolve(m[1]))
  }
  for (const m of 串.matchAll(/(\.\.[\\/][^\s"`;,|)>]*)/g)) {
    出.push(resolve(地盘, m[1]))
  }
  return [...new Set(出)]
}

/** 从工具参数里挑出「可能是路径」的片段（全部，不筛越界）。 */
export function 挑全部路径(参数, { 地盘 }) {
  return 认路径(扫路径类串(参数), 地盘)
}

/**
 * 从工具参数里挑出「像地盘外、允许根外」的片段。
 * 2026-12-24：允许根可以是一串（角色只许动自己那几个目录），落在任意一个里都算在内。
 */
export function 挑外部路径(参数, { 地盘, 允许根 }) {
  const 根们 = (Array.isArray(允许根) ? 允许根 : [允许根]).filter((r) => typeof r === 'string' && r !== '')
  // 2027-01-03：按真实路径判，不按字面判。
  // 实测：工作篮\link 是指向 logs 的 junction，字面在工作篮里、真实目标在根外——
  // 按字面判等于放过它。8.3 短名（CHANGE~1.MD）同理。
  const 根表 = [地盘, ...根们].filter((r) => typeof r === 'string' && r.trim() !== '')
  return 挑全部路径(参数, { 地盘 }).filter((p) => !在真根内(p, 根表))
}

// ---------- 写闸（2026-12-12） ----------

/** 这两个工具本身就是写：目标落在可写根外就要点头。 */
const 写工具 = new Set(['write_file', 'edit_file'])
/** 命令：只有「看起来在写」时才查，不然跑测试、读代码天天弹卡。 */
const 命令工具 = new Set(['run_command', 'run_background'])

/**
 * 命令里「像在写」的迹象。只认一眼就能认出来的写法，不做语法分析。
 * 认不出来的（node -e 里调 fs 写、python -c 里 open(..., 'w')）会漏过去——这是已知缺口。
 */
const 写迹象 = [
  /\b(set-content|add-content|out-file|new-item|remove-item|move-item|copy-item|rename-item|clear-content|expand-archive|compress-archive)\b/i,
  /\b(del|erase|rm|rd|rmdir|move|copy|ren|rename|mkdir|md|attrib|icacls|takeown|fsutil|robocopy|xcopy)\b/i,
  /\bgit\s+(checkout|switch|reset|clean|apply|commit|merge|rebase|stash|restore|rm|mv|add)\b/i,
  /\b(npm|pnpm|yarn)\s+(install|i|add|remove|rm|uninstall|update|ci|publish)\b/i,
  /\b(npm|pnpm|yarn)\s+run\s+build\b/i,
  /\b(pip|pip3|cargo|go)\s+(install|uninstall|get|build|add)\b/i,
  />{1,2}\s*['"]?[A-Za-z]:[\\/]/,
  /\btee\b/i,
]

/** 这段文本看起来像不像在写东西。 */
export function 像在写(文本) {
  const 文 = String(文本 ?? '')
  if (文 === '') return false
  return 写迹象.some((re) => re.test(文))
}

/** 命令里常见的环境变量先展开再扫（跟 工具-命令.js 同一套口径）。 */
function 展开环境(文) {
  return String(文 ?? '')
    .replace(/\$env:USERPROFILE/gi, process.env.USERPROFILE ?? '')
    .replace(/%USERPROFILE%/gi, process.env.USERPROFILE ?? '')
    .replace(/\$env:APPDATA/gi, process.env.APPDATA ?? '')
    .replace(/%APPDATA%/gi, process.env.APPDATA ?? '')
    .replace(/\$env:LOCALAPPDATA/gi, process.env.LOCALAPPDATA ?? '')
    .replace(/%LOCALAPPDATA%/gi, process.env.LOCALAPPDATA ?? '')
    .replace(/\$env:TEMP/gi, process.env.TEMP ?? '')
    .replace(/%TEMP%/gi, process.env.TEMP ?? '')
}

/**
 * 写工具这次要动哪儿（2026-12-31）。
 * 认路径 只认盘符绝对路径和 ..\ 片段：写工具的 path 参数要是个不带 .. 的相对路径，
 * 以前整条认不出来，写闸等于没开——实测 edit_file 用相对路径能不经审批改到源码目录。
 * 现在把 path/路径/file/文件 这几个参数按地盘归一（跟 工作台/write_file 同一口径），一起进写闸。
 */
function 挑写工具路径(参数, { 地盘 }) {
  const 出 = 挑全部路径(参数, { 地盘 })
  for (const 键 of ['path', '路径', 'file', '文件']) {
    const 值 = 参数?.[键]
    if (typeof 值 !== 'string') continue
    const 全 = 归一写路径(值, 地盘)
    if (全 !== '') 出.push(全)
  }
  return [...new Set(出)]
}

/** 这个工具这次要写的地方，哪些落在可写根外面。没开写闸就是空。 */
function 挑写越界(工具名, 参数, { 地盘 }, 环) {
  // 只读档（2027-01-01）：没设可写根名单时写闸整段不生效——
  // 但只读档恰恰要拦住所有写，所以只读时这一段照样走
  //（所有写路径都算越界，由 在可写根内 返回 false 判出来）。
  if (!有可写根(环) && !是只读(环)) return []
  const 名 = String(工具名)
  let 路径们 = []
  if (写工具.has(名)) {
    路径们 = 挑写工具路径(参数, { 地盘 })
  } else if (命令工具.has(名)) {
    const 命令 = String(参数?.command ?? 参数?.命令 ?? '')
    if (!像在写(命令)) return []
    路径们 = 认路径(展开环境(命令), 地盘)
  } else {
    return []
  }
  return 路径们.filter((p) => !在可写根内(p, 环))
}

/**
 * 做一只守门函数给工具服务用。
 * @param {object} 选项 { 地盘, 允许根, 审批 } —— 审批 是审批服务实例；不给就自己造一个（没人应答）
 * @returns {function} (工具名, 参数) => true | 拒绝理由
 */
export function 做守门({ 地盘, 允许根, 审批, 环境: 环 = 默认环境 }) {
  const 审批器 = 审批 ?? new 审批服务()
  // 只读不问（2026-12-07）：读程序文件也要人点，等于把查代码的路堵死了。
  // 这些工具只读，放行；写、删、跑命令照旧过闸。
  const 只读工具 = new Set(['read_file', 'list_dir', 'find_files', 'search_text', 'read_document', 'read_audio', 'list_skills', 'read_skill', 'recall_memory'])
  return async function 守(工具名, 参数) {
    if (只读工具.has(String(工具名))) return true
    // MCP 是外来代码（2026-12-21）：每次调用都问，通行证不豁免、不进只读白名单。
    // 放在路径扫描之前——不管参数里有没有路径，调外部工具这件事本身就要点头。
    if (String(工具名).startsWith('mcp__')) {
      const 路径们 = 挑全部路径(参数 ?? {}, { 地盘 })
      const 判 = await 审批器.问({ 工具: 工具名, 路径们, 原因: '要调外部 MCP 工具 ' + 工具名 })
      if (判 === 结果.允许一次) {
        记放行(路径们, 60000, 环)
        return { 放行: true, 已批准: 路径们 }
      }
      if (判 === 结果.拒绝) return `被拦住了：用户没批，${工具名} 没调。要调它先跟用户说清为什么需要。`
      if (判 === 结果.取消) return `被拦住了：等太久没人点，${工具名} 没调。等用户在的时候再试。`
      return `被拦住了：现在没人能批（页面没开或者策略是不问），${工具名} 没调。`
    }
    // 可执行也照判（2026-12-11 改）：以前 .exe/.cmd/.bat/.com 一律豁免，理由是「跑程序不是写文件」。
    // 但沙箱管得住往哪写，管不住跑什么——带一条地盘外 .cmd 的绝对路径，就能绕开这道闸。
    // 现在只按「它在哪」判：地盘和允许根里的可执行照常放过，外面的跟别的路径一样要点头。
    const 可疑 = 挑外部路径(参数 ?? {}, { 地盘, 允许根 })
    // 写闸（2026-12-12）：写落在可写根外面也要点头。没设可写根就是空，不影响老行为。
    const 写越界 = 挑写越界(工具名, 参数 ?? {}, { 地盘 }, 环)
    // 2026-12-24：已经批过的，这次不用再问一遍。
    // 以前守门自己不查放行簿——批过一次，同一条路径再写还要再弹一张卡（实测确认）。
    // 工具层（安全检查）本来就查放行簿，两层口径不一致才闹出重复审批。
    const 要问的 = [...new Set([...可疑, ...写越界])].filter((p) => !已放行(p, 环))
    if (要问的.length === 0) return true
    // 真实目标披露（2027-01-03）：字面在根里、真实指向根外的（junction、8.3 短名），
    // 得说清它到底落在哪儿——不然用户批的是「工作篮里的文件」，实际动的是外面那个。
    const 真身们 = 要问的
      .map((p) => { try { return { 字: p, 真: 真实路径(p) } } catch (e) { return { 字: p, 真: p } } })
      .filter((x) => x.真 !== x.字 && !同路径(x.真, x.字))

    // 审批要说清「要干什么」（2026-12-07 用户提）：只报路径，等于让人瞎批。
    // 从参数里摘一句意图：命令取前 140 字，写文件取目标加首行，其余取路径。
    let 意图 = ''
    if (可疑.length > 0) {
      try {
        const 参 = 参数 ?? {}
        const 命令 = String(参.command ?? 参.命令 ?? '')
        const 目标 = String(参.path ?? 参.路径 ?? 参.file ?? 参.文件 ?? '')
        const 内容 = String(参.content ?? 参.new_string ?? '')
        if (命令 !== '') 意图 = '要跑命令：' + 命令.replace(/\s+/g, ' ').slice(0, 140)
        else if (目标 !== '' && 内容 !== '') 意图 = '要写 ' + 目标 + '，开头是：' + 内容.replace(/\s+/g, ' ').slice(0, 80)
        else if (目标 !== '') 意图 = '要动 ' + 目标
        else 意图 = '要碰地盘外的这几处：' + 可疑.join('、')
      } catch (e) { 静默(e, '守门') }
    }
    if (写越界.length > 0) {
      const 写话 = '要往可写根外面写：' + 写越界.join('、')
      意图 = 意图 === '' ? 写话 : 写话 + '；' + 意图
    }
    if (真身们.length > 0) {
      意图 = (意图 === '' ? '' : 意图 + '；') + '这些路径实际指向：' + 真身们.map((x) => x.真).join('、')
    }
    // 放宽披露（2027-01-02）：命令批了以后，它要动的路径要是落在「地盘 + 沙箱额外根」外面，
    // 这一趟会整个不套沙箱跑（工具-命令.js → 后台任务.js --放宽）。
    // 这件事得写进卡里：不然用户点的是「读这个文件」，实际批的是「这条命令以你的权限裸跑」。
    if (要问的.length > 0 && 命令工具.has(String(工具名))) {
      const 沙箱根们 = [地盘, ...(Array.isArray(环?.沙箱?.额外根) ? 环.沙箱.额外根 : [])]
      const 会放宽 = 要问的.filter((p) => !在真根内(p, 沙箱根们))
      if (会放宽.length > 0) {
        意图 = (意图 === '' ? '' : 意图 + '；') + '这一趟会以你的权限运行（不套沙箱）：' + 会放宽.join('、')
      }
    }

    // 通行证期间不弹卡（2026-12-12）：通行证是用户亲手给的权利，
    // 有通行证时越界直接放行，不去打扰人；但每一笔都留痕——放行不等于没记录。
    // 没有通行证（默认）时这里整段跳过，行为跟以前一模一样。
    if (有通行证()) {
      记放行(要问的, 60000, 环)
      通行证留痕({ 动作: '通行证放行', 工具: String(工具名), 路径们: 要问的, 原因: 意图 })
      // 凭据跟「允许一次」一样交下去（2026-12-13）：通行证期间不弹卡，
      // 但工作台那一层也得知道「这批已经放行了」，否则它会另开一张 ask 卡——
      // 跟「一次写弹两张卡」是同一个病根。
      return { 放行: true, 已批准: 要问的 }
    }

    // 完全权限（2026-12-25）：用户亲手把文件沙箱切到了「完全权限」（沙箱开=false，
    // 而且这个根的沙箱是设过的——默认环境那份「开:false」只是没设过的底，不算）。
    // 那就是「别问了」：放行，但每一笔留痕，放行不等于没记录。
    // 审批策略「从不」压过它——那是用户明说「一律拒」。
    if (环?.沙箱?.已设 === true && 环.沙箱.开 === false && 审批器.看策略?.() !== '从不') {
      记放行(要问的, 60000, 环)
      // 放行不等于没记录：审计没写下来要留信号（2026-12-31），不然「完全权限」期间出了事查不到。
      if (记审计(环.审计路, { 事: '完全权限放行', 工具: String(工具名), 路径们: 要问的, 原因: 意图 }) !== true) {
        报一次(new Error('完全权限放行的审计没写下来：' + String(环.审计路 ?? '（没有审计路）')), '守门-审计')
      }
      return { 放行: true, 已批准: 要问的 }
    }

    const 判 = await 审批器.问({ 工具: 工具名, 路径们: 要问的, 原因: 意图 })

    if (判 === 结果.允许一次) {
      记放行(要问的, 60000, 环)
      // 2026-12-13：批过哪几条要显式交回去。工作台那一层还要再判一次越界，
      // 以前它不知道父层刚批过，于是在同一个动作上又问一遍（一次写弹两张卡）。
      // 现在把「已批准」跟着这次调用走，工作台见到就不再问。
      return { 放行: true, 已批准: 要问的 }
    }
    if (判 === 结果.拒绝) {
      return `被拦住了：用户没批，${工具名} 没动 ${要问的.join('、')}。可以直接跟用户说这条被拒了，再说一句为什么需要——但别换个写法绕。`
    }
    if (判 === 结果.取消) {
      return `被拦住了：等太久没人点，${工具名} 没动 ${要问的.join('、')}。等用户在的时候再试。`
    }
    return `被拦住了：现在没人能批（页面没开或者策略是不问），${工具名} 没动 ${要问的.join('、')}。`
  }
}
