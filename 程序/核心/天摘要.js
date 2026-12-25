/**
 * 天摘要（2026-12-13 新增）。
 *
 * 干什么：把「事件摘要」（L1 块）按天合并成「天摘要」——一天一条，叙述式，带原话和当时什么味。
 * 这是记忆页时间线的数据源。
 *
 * 为什么单独立一个模块，不挂在折叠链上：
 *   · 折叠链管的是「上下文窗口里摘要太多怎么办」，扳机是总量满十二万 token；
 *   · 天摘要管的是「记忆页今天那条记什么」，一天一条、到点就产。
 *   绑一起的结果：折叠链没到线，天摘要也永远不产（2026-12-13 实情：表层总量才 4698 token）。
 *
 * 原料用 L1 事件摘要，不重读茅房原文：L1 已经消化过一遍，有日期、有叙述、有原话。
 *
 * 用户的四条规矩（2026-12-13）：
 *   一、第二天合前一天。今天的那份等明天——今天还没过完，合了就是半截。
 *   二、一天空着就跳过。没开电脑的那天本来就没有 L1 块，自然没条目，不补空天。
 *   三、每条上面写死日期。时间线按日期排，一天一条，日期是唯一的主键。
 *   四、绝不跨天混。不同天的段落事件只能合成各自那天的一条——混了整条时间线就乱。
 *
 * 只增不改茅房。时间线.jsonl 是派生文件，天摘要那几条允许重写（补充：那天后来又压了新段），
 * 手工写的那 22 条一个字不碰。
 */

import { readFileSync, writeFileSync, existsSync, appendFileSync } from 'node:fs'
import { 时间线文件, 日志目录 } from '../核心/路径.js'
import { 静默 } from '../核心/日志.js'

/** 一天一条天摘要的目标字数（跟折叠链的 L2 一档差不多）。 */
export const 目标字数 = [400, 520]

/** 登记册里最多取多少块当天素材（防一天压了二十段把提示词撑爆）。 */
const 最多块 = 12

/** 一次最多补几天（积了好几天没开电脑时，一次全合要调好几次模型，会把这一轮拖死）。 */
const 一次最多几天 = 3

/**
 * 一块属于哪一天。
 * 只认 dateFrom——那是被压掉的原文的真实日期。
 * 没有真实日期的块一律不认：宁可不合成，也不写一个猜出来的日期（用户第三条：日期不能错）。
 * @returns {string|null} YYYY-MM-DD
 */
export function 天键(r) {
  const d = String(r?.dateFrom ?? '').match(/(\d{4}-\d{2}-\d{2})/)
  return d ? d[1] : null
}

/** 读摘要块登记册。读不到就当空。 */
function 读登记册(options) {
  try {
    const 文件 = String(options?.summaryRegistryFile ?? (日志目录(options.archiveRoot) + '\\摘要块注册.json'))
    if (!existsSync(文件)) return []
    const j = JSON.parse(readFileSync(文件, 'utf8'))
    return Array.isArray(j) ? j : []
  } catch (e) {
    静默(e, '天摘要')
    return []
  }
}

/** 读时间线全部条目（按文件里的先后顺序）。 */
function 读时间线(options) {
  try {
    const 文件 = String(options?.timelineFile ?? 时间线文件(options.archiveRoot))
    if (!existsSync(文件)) return []
    return readFileSync(文件, 'utf8')
      .split('\n')
      .filter((l) => l.trim() !== '')
      .map((l) => { try { return JSON.parse(l) } catch { return null } })
      .filter(Boolean)
  } catch (e) {
    静默(e, '天摘要')
    return []
  }
}

/**
 * 读登记册里 L1（事件摘要）块，按天分组。
 * 同一块跨了几天，归它开始那天（dateFrom）。绝不跨天混——分组就是按天切的。
 * @returns {Map<string, Array<object>>} 天 → 块们（同一天按 seq 从早到晚）
 */
export function 按天分块(options) {
  const 分组 = new Map()
  for (const r of 读登记册(options)) {
    // 只认 L1 事件摘要。L2/L3 是折叠产物（天/周摘要），本来就不该再合一遍。
    if (Number(r?.layer) !== 1) continue
    const 天 = 天键(r)
    if (天 === null) continue
    if (!分组.has(天)) 分组.set(天, [])
    分组.get(天).push(r)
  }
  for (const 块们 of 分组.values()) {
    块们.sort((a, b) => (Number(a.seqFrom ?? 0) - Number(b.seqFrom ?? 0)))
  }
  return 分组
}

/**
 * 某天写过天摘要了吗？
 * 判定看「来源」字段：只有自动生成的天摘要算数，手工那 22 条不算。
 * @returns {boolean}
 */
export function 写过天了(天, options) {
  return 那条天摘要(天, options) !== null
}

/** 时间线里那条天摘要（如果有）。 */
function 那条天摘要(天, options) {
  let 找到 = null
  for (const e of 读时间线(options)) {
    if (String(e?.date ?? '') === 天 && String(e?.来源 ?? '') === '天摘要') 找到 = e
  }
  return 找到
}

/**
 * 写一条天摘要。
 * 同一天已经有天摘要了，就地改那一条（不追加第二条——一天一条，日期是主键）；
 * 没有就追加到文件末尾。手工那 22 条永远不碰。
 * @param {object} 条 字段跟那 22 条手工的一样
 * @param {object} options
 * @returns {{ok:boolean, id?:string, 错误?:string}}
 */
export function 写天摘要(条, options) {
  const 文件 = String(options?.timelineFile ?? 时间线文件(options.archiveRoot))
  const 天 = String(条?.date ?? '')
  const 旧的 = 那条天摘要(天, options)
  const id = 旧的?.id ?? `T-${天.replace(/-/g, '')}`
  const 正文 = { ...条, id, 来源: '天摘要' }
  try {
    if (旧的 === null) {
      appendFileSync(文件, `${JSON.stringify(正文)}\n`, 'utf8')
      return { ok: true, id, 新写: true }
    }
    // 已有：把那一条换掉，其余原样保留（手工条目一个字不动）
    const 行们 = 读时间线(options)
    const 新的 = 行们.map((e) => (String(e?.date ?? '') === 天 && String(e?.来源 ?? '') === '天摘要' ? 正文 : e))
    writeFileSync(文件, 新的.map((e) => JSON.stringify(e)).join('\n') + '\n', 'utf8')
    return { ok: true, id, 新写: false }
  } catch (error) {
    return { ok: false, 错误: String(error?.message ?? error) }
  }
}

/**
 * 把当天的 L1 块拼成给模型的素材。
 * 每块前面标日期和 seq 区间——模型要靠这个知道先后。
 */
function 拼素材(块们) {
  return 块们.slice(0, 最多块).map((r, i) => {
    const 头 = `【第 ${i + 1} 段】${r.dateFrom ?? '?'} ~ ${r.dateTo ?? '?'}（seq ${r.seqFrom ?? '?'}–${r.seqTo ?? '?'}）`
    return `${头}\n${String(r.body ?? '').trim()}`
  }).join('\n\n')
}

/** 从模型回文里抠出 JSON。模型有时候会包一层代码围栏，有时候前面带一句话。 */
export function 抠JSON(文) {
  const s = String(文 ?? '').trim()
  if (s === '') return null
  const 起 = s.indexOf('{')
  const 止 = s.lastIndexOf('}')
  if (起 < 0 || 止 <= 起) return null
  try {
    const j = JSON.parse(s.slice(起, 止 + 1))
    return (j !== null && typeof j === 'object') ? j : null
  } catch {
    return null
  }
}

/** 提示词：一天一条天摘要。 */
function 系统词() {
  return [
    '你在给一段日子写纪念册。一天一条，不多不少。',
    '',
    '材料是某一天几段对话的摘要，从早到晚排好。要写出五样东西：',
    '· title  一句话标题（不超过 20 字），说清那天最要紧的一件事',
    '· we     用户说过的话、你们之间发生的事。要带上原话（用 \u300c\u300d 包住），不许编',
    '· what   那天做了什么、定了什么、推进了什么。要具体，别写「讨论了很多」这种空话',
    '· feel   当时什么味。像人话，不像形容词标签',
    '· topics 3 到 6 个话题标签，每个不超过 6 个字，用来检索',
    '',
    '规矩：只写材料里有的；材料没提的不许补；原话必须是材料里出现过的；',
    '不要写「我们讨论了代码」这种流水账，要写「你把折叠链改成调模型」这种具体的。',
    '全部材料都来自同一天，不要写到别的日子的事。',
    '',
    '只输出一个 JSON 对象，五个键齐全，不要输出别的。',
  ].join('\n')
}

/**
 * 合成一天的天摘要。
 * @param {string} 天 YYYY-MM-DD
 * @param {Array<object>} 块们 当天的 L1 块（已按天分组，不跨天）
 * @param {function} callModel async (system, user, maxTokens) => 文本
 * @returns {Promise<object|null>} 天摘要字段对象；失败回 null
 */
export async function 合成一天(天, 块们, callModel) {
  if (typeof callModel !== 'function') return null
  if (!Array.isArray(块们) || 块们.length === 0) return null
  const 素材 = 拼素材(块们)
  if (素材.trim() === '') return null

  const 问 = [
    `这一天是 ${天}。以下是这天的 ${Math.min(块们.length, 最多块)} 段摘要。`,
    '',
    素材,
    '',
    `写这一天的纪念册，JSON 输出，we 和 what 合计 ${目标字数[0]}–${目标字数[1]} 字左右。`,
  ].join('\n')

  let 回 = ''
  try {
    // 额度给 10000：输出五百来字，开思考的模型（deepseek-flash）思考能吃到五千多，
    // 6000 实盘里偶尔整笔被思考吃光、正文回空，天摘要就漏写了（2026-12-25）
    回 = String(await callModel(系统词(), 问, 10000) ?? '')
  } catch (e) {
    静默(e, '天摘要')
    return null
  }

  const j = 抠JSON(回)
  if (j === null) return null
  const 标题 = String(j.title ?? '').trim()
  const 我们 = String(j.we ?? '').trim()
  const 干了 = String(j.what ?? '').trim()
  const 味 = String(j.feel ?? '').trim()
  if (我们 === '' && 干了 === '') return null
  const 词们 = Array.isArray(j.topics)
    ? j.topics.map((x) => String(x ?? '').trim()).filter((x) => x !== '').slice(0, 6)
    : []
  const 起 = 块们[0]
  const 止 = 块们[块们.length - 1]
  // 这一段压出来的东西横跨了几天（2026-12-13）：最晚那天记下来。
  // 时间线上标一句「→12-05」，免得用户看见 12-03 那条，以为那天写到了 12-05。
  const 到们 = 块们.map((b) => String(b?.dateTo ?? '')).filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s)).sort()
  const 最晚 = 到们.length > 0 ? 到们[到们.length - 1] : 天
  return {
    date: 天,
    dateTo: 最晚 === 天 ? undefined : 最晚,
    title: 标题,
    we: 我们,
    what: 干了,
    feel: 味,
    topics: 词们,
    source: '事件摘要合并',
    anchors: [{ file: '', day: 天, fromSeq: 起?.seqFrom ?? 0, toSeq: 止?.seqTo ?? 0 }],
    素材块数: 块们.length,
  }
}

/**
 * 今天是哪天（本地）。
 */
function 今天() {
  const d = new Date()
  const p = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/**
 * 该补哪些天。
 * 规矩（用户定的四条）：
 *   一、只补已经过完的昨天及更早——今天还没过完，合出来是半截；
 *   二、一天空着（那天压根没有 L1 块）就跳过，不补空天；
 *   三、绝不跨天混——按天分组就是按天切的；
 *   四、已经合过的不再合，除非那天后来又压了新段（块数变多了才重写）。
 *
 * 第四条是省钱的关键：不然每轮都会调一次模型，一天白烧一次。
 * @returns {Array<string>} 天们，从早到晚
 */
export function 该补的天(options, 今天几号 = 今天()) {
  const 分组 = 按天分块(options)
  const 天们 = []
  for (const [天, 块们] of 分组) {
    // 今天及以后的先不管：今天还没过完，合出来是半截
    if (天 >= 今天几号) continue
    if (块们.length === 0) continue
    // 已经合过、块数也没变 → 不用再合
    const 旧的 = 那条天摘要(天, options)
    if (旧的 !== null && Number(旧的.素材块数 ?? 0) >= 块们.length) continue
    天们.push(天)
  }
  天们.sort()
  return 天们
}
/**
 * 补天摘要：把该合的天合出来，写进时间线。
 * 一天一次模型调用。已经有天摘要的天会重写（那天后来又压了新段，摘要要跟上）。
 * @param {object} options 选项（要 archiveRoot）
 * @param {function} callModel async (system, user, maxTokens) => 文本
 * @param {function} log
 * @returns {Promise<{补了几条:number, 天们:Array<string>, 错误?:string}>}
 */
export async function 补天摘要(options, callModel, log = () => {}) {
  const 候选 = 该补的天(options)
  if (候选.length === 0) return { 补了几条: 0, 天们: [] }
  // 只补积压最久的那几天：一次全合要调好几次模型，会把这一轮拖死
  const 要补 = 候选.slice(0, 一次最多几天)
  const 分组 = 按天分块(options)
  const 补的 = []
  for (const 天 of 要补) {
    const 条 = await 合成一天(天, 分组.get(天) ?? [], callModel)
    if (条 === null) {
      log('warn', `天摘要没写成：${天}（模型没给出可用正文）`)
      continue
    }
    const 果 = 写天摘要(条, options)
    if (!果.ok) {
      log('warn', `天摘要没写进去：${天}（${果.错误 ?? '不知道为啥'}）`)
      continue
    }
    补的.push(天)
    log('info', `天摘要写好了：${天}（${条.title || '没标题'}）`)
  }
  return { 补了几条: 补的.length, 天们: 补的 }
}
