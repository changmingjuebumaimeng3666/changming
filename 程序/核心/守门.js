// 守门：越界要点头（2026-11-30）
//
// 我们做不出真沙箱，那就做「凭什么动别处得你点头」。
// 工具要碰地盘（工作篮）和允许根以外的地方，就先问审批服务；批了才放行一次。
//
// 这层只做两件事：挑出「像地盘外的路径」，和把「批准一次」记成一张会过期的放行条。
// 问谁、怎么问，交给 审批.js——那儿才是服务。这样聊天之外（定时、自主）也能问同一套。

import { resolve } from 'node:path'
import { 在根内 } from './路径范围.js'
import { 审批服务, 结果 } from './审批.js'
import { 静默 } from './日志.js'
import { 有通行证, 通行证留痕 } from './通行证状态.js'

/** 临时放行簿：路径 → 到期时间。批一次只管一会儿，不记住。 */
const 放行簿 = new Map()

/** 记一条放行（批准之后调）。 */
export function 记放行(路径们, 毫秒 = 60000) {
  const 到 = Date.now() + 毫秒
  for (const p of 路径们 ?? []) 放行簿.set(String(p).toLowerCase(), 到)
}

/** 这个路径是不是刚被批过。 */
export function 已放行(路径) {
  const 键 = String(路径).toLowerCase()
  const 到 = 放行簿.get(键)
  if (到 === undefined) return false
  if (Date.now() > 到) {
    放行簿.delete(键)
    return false
  }
  return true
}

/** 清空放行簿（测试用）。 */
export function 清放行() {
  放行簿.clear()
}

/** 从一段文本里挑出「像外部路径」的片段。返回解析后的绝对路径。 */
/** 哪些参数是「路径类」：只扫这些，别扫正文。 */
const 路径类键 = ['path', '路径', 'url', '网址', 'command', '命令', 'cwd', 'from', 'to', '起', '止', '目录', 'out', 'file', '文件']

/**
 * 从工具参数里挑出「可能是路径」的片段。
 * 只扫路径类参数：正文里提到某个路径不算越界（心跳写日志时踩过这个坑）。
 */
export function 挑外部路径(参数, { 地盘, 允许根 }) {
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
  const 文 = 串们.join('\n')
  const 出 = []
  const 串 = String(文 ?? '')
  // 只认真正的盘符路径：前面不能紧挨着字母（否则 URL 里的 "http://" 会被当成 p:\ 盘路径），
  // 冒号后面也不能是 "//"（那是协议，不是路径）。2026-12-02 修。
  for (const m of 串.matchAll(/(?<![A-Za-z0-9])([A-Za-z]:[\\/](?!\/)[^\s"'`;,|)>]*)/g)) {
    const p = resolve(m[1])
    if (!在根内(p, 地盘) && !在根内(p, 允许根)) 出.push(p)
  }
  for (const m of 串.matchAll(/(\.\.[\\/][^\s"'`;,|)>]*)/g)) {
    const p = resolve(地盘, m[1])
    if (!在根内(p, 允许根)) 出.push(p)
  }
  return [...new Set(出)]
}

/**
 * 做一只守门函数给工具服务用。
 * @param {object} 选项 { 地盘, 允许根, 审批 } —— 审批 是审批服务实例；不给就自己造一个（没人应答）
 * @returns {function} (工具名, 参数) => true | 拒绝理由
 */
export function 做守门({ 地盘, 允许根, 审批 }) {
  const 审批器 = 审批 ?? new 审批服务()
  // 只读不问（2026-12-07）：读程序文件也要人点，等于把查代码的路堵死了。
  // 这些工具只读，放行；写、删、跑命令照旧过闸。
  const 只读工具 = new Set(['read_file', 'list_dir', 'find_files', 'search_text', 'read_document', 'read_audio', 'list_skills', 'read_skill', 'recall_memory'])
  return async function 守(工具名, 参数) {
    if (只读工具.has(String(工具名))) return true
    // 可执行也照判（2026-12-11 改）：以前 .exe/.cmd/.bat/.com 一律豁免，理由是「跑程序不是写文件」。
    // 但沙箱管得住往哪写，管不住跑什么——带一条地盘外 .cmd 的绝对路径，就能绕开这道闸。
    // 现在只按「它在哪」判：地盘和允许根里的可执行照常放过，外面的跟别的路径一样要点头。
    const 可疑 = 挑外部路径(参数 ?? {}, { 地盘, 允许根 })
    if (可疑.length === 0) return true

    // 审批要说清“要干什么”（2026-12-07 老大提）：只报路径，等于让人瞎批。
    // 从参数里摘一句意图：命令取前 140 字，写文件取目标加首行，其余取路径。
    let 意图 = ''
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

    // 通行证期间不弹卡（2026-12-12）：通行证是老大亲手给的权利，
    // 有通行证时越界直接放行，不去打扰人；但每一笔都留痕——放行不等于没记录。
    // 没有通行证（默认）时这里整段跳过，行为跟以前一模一样。
    if (有通行证()) {
      记放行(可疑)
      通行证留痕({ 动作: '通行证放行', 工具: String(工具名), 路径们: 可疑, 原因: 意图 })
      return true
    }

    const 判 = await 审批器.问({ 工具: 工具名, 路径们: 可疑, 原因: 意图 })

    if (判 === 结果.允许一次) {
      记放行(可疑)
      return true
    }
    if (判 === 结果.拒绝) {
      return `被拦住了：老大没批，${工具名} 没动 ${可疑.join('、')}。可以直接跟老大说这条被拒了，再说一句为什么需要——但别换个写法绕。`
    }
    if (判 === 结果.取消) {
      return `被拦住了：等太久没人点，${工具名} 没动 ${可疑.join('、')}。等老大在的时候再试。`
    }
    return `被拦住了：现在没人能批（页面没开或者策略是不问），${工具名} 没动 ${可疑.join('、')}。`
  }
}
