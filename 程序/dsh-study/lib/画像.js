// 画像（2026-11-29 从 人格.js 拆出来）
// 相处、我.md、签名这三件怎么蒸出来、什么时候重蒸、政策闸怎么过。
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync, renameSync } from 'node:fs'
import { join } from 'node:path'
import { dirOf, archiveOld, readJudgments } from './判断库.js'
import { 取提示词 } from '../../核心/提示词库.js'
import { 静默 } from '../../核心/日志.js'
import { 画像候选文件 } from '../../核心/路径.js'

// ---------- 相处卡自动重蒸（2026-11-25）：攒够就动，不要定时任务 ----------

const RE_PERSONA_EVERY = 40

/** 读游标（上次重蒸相处卡时，判断库有多少条）。 */
function readPersonaCursor(root) {
  try { return Number(readFileSync(join(dirOf(root), '.相处游标'), 'utf8').trim()) || 0 } catch { return 0 }
}

/** 写游标。 */
function writePersonaCursor(root, n) {
  try { writeFileSync(join(dirOf(root), '.相处游标'), String(n), 'utf8') } catch (e) { 静默(e, '画像') }
}

/** 画像候选 id：名+正文+at 的 FNV-1a 32 位。 */
function 候选id(名, 文本, at) {
  const s = `${名} ${文本} ${at}`
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return `${h.toString(36)}-${Number(at).toString(36)}`
}

/** 把一张自己蒸出来的画像稿存成候选，不碰现在生效的三份文件。 */
function 存画像候选(root, 名, 文本, 依据 = '') {
  const 姓 = ['相处.md', '我.md', '签名.txt']
  const 正名 = 姓.includes(名) ? 名 : ''
  const 正文 = String(文本 ?? '').trim()
  if (正名 === '' || 正文 === '') return null
  try { mkdirSync(dirOf(root), { recursive: true }) } catch { /* 目录已存在 */ }
  const rows = readPersonaCandidates(root, { status: 'all' })
  if (rows.some((r) => r.名 === 正名 && r.status === 'candidate')) return null
  const at = Date.now()
  const row = { id: 候选id(正名, 正文, at), 名: 正名, 文本: 正文, 依据: String(依据 ?? '').slice(0, 200), at, status: 'candidate', source: '后台自蒸' }
  appendFileSync(画像候选文件(root), JSON.stringify(row) + '\n', 'utf8')
  return row
}

/** 读画像候选。status 传 'all' 读全部，'active'/'candidate'/'rejected' 按状态筛。 */
export function readPersonaCandidates(root, { status = 'all', limit = 0 } = {}) {
  const file = 画像候选文件(root)
  if (!existsSync(file)) return []
  const rows = []
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (line.trim() === '') continue
    try {
      const row = JSON.parse(line)
      if (row === null || typeof row !== 'object') continue
      if (status !== 'all' && row.status !== status) continue
      rows.push(row)
    } catch { /* 坏行跳过 */ }
  }
  return limit > 0 ? rows.slice(-limit) : rows
}

/** 待主脑审的画像候选。 */
export function 待审画像(root, limit = 5) {
  return readPersonaCandidates(root, { status: 'candidate', limit: Math.max(1, Number(limit) || 5) })
}

/** 给主脑看的画像候选清单。 */
export function 画像候选清单(root, limit = 5) {
  const 们 = 待审画像(root, limit)
  if (们.length === 0) return ''
  const 行们 = 们.map((c, i) => [
    `${i + 1}. id=${String(c.id ?? '')} · ${String(c.名 ?? '')}` + (String(c.依据 ?? '') !== '' ? ` · 依据：${String(c.依据)}` : ''),
    `   正文：${String(c.文本 ?? '')}`,
  ].join('\n'))
  return [
    '【待审画像候选】下面是后台自己蒸出来的画像改写稿，还没生效，现在用的仍是旧版。那是旁观者从文字里推的，你定夺：',
    ...行们,
    '要收就调 review_persona（id 填上面的 id，verdict 填「收」）；要弃就把 verdict 填「弃」。',
    '收了才会替换对应文件，旧版先留档；弃了作废。',
  ].join('\n')
}

/** 把一份收下的画像落到正式文件（先留旧档）。 */
function 落画像(root, 名, 文本) {
  const dir = dirOf(root)
  mkdirSync(dir, { recursive: true })
  if (名 === '相处.md') {
    archiveOld(root, '相处.md', '相处卡重蒸前')
    writeFileSync(join(dir, '相处.md'), `# 相处\n\n${文本}\n`, 'utf8')
  } else if (名 === '我.md') {
    const meFile = join(dir, '我.md')
    archiveOld(root, '我.md', '我.md 重蒸前')
    try { if (existsSync(meFile)) writeFileSync(`${meFile}.bak-自动`, readFileSync(meFile, 'utf8'), 'utf8') } catch { /* 备份失败不挡写 */ }
    writeFileSync(meFile, `${文本}\n`, 'utf8')
  } else if (名 === '签名.txt') {
    archiveOld(root, '签名.txt', '签名派生前')
    writeFileSync(join(dir, '签名.txt'), `${文本}\n`, 'utf8')
  } else {
    throw new Error('不认识的画像文件：' + 名)
  }
}

/** 审一条画像候选：收（落成正式文件，旧版留档）或弃（作废）。只审 candidate。 */
export function 审画像(root, id, 决断) {
  const file = 画像候选文件(root)
  if (!existsSync(file)) return { ok: false, 理由: '画像候选库还没有文件' }
  const rows = []
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (line.trim() === '') continue
    try { rows.push(JSON.parse(line)) } catch { /* 坏行跳过 */ }
  }
  const 目标 = String(id ?? '').trim()
  const 命中 = 目标 === '' ? undefined : rows.find((row) => String(row.id ?? '') === 目标)
  if (命中 === undefined) return { ok: false, 理由: '没找到这条画像候选' }
  if (命中.status !== 'candidate') return { ok: false, 理由: '这条已经不是候选了（现在是 ' + String(命中.status) + '）' }
  if (决断 === '弃') {
    命中.status = 'rejected'
  } else {
    try { 落画像(root, String(命中.名 ?? ''), String(命中.文本 ?? '').trim()) } catch (e) { return { ok: false, 理由: '落盘失败：' + String(e?.message ?? e) } }
    命中.status = 'active'
  }
  命中.审于 = Date.now()
  命中.审者 = '主脑'
  const 临时 = `${file}.tmp-${process.pid}-${Date.now()}`
  writeFileSync(临时, rows.map((row) => JSON.stringify(row)).join('\n') + '\n', 'utf8')
  renameSync(临时, file)
  return { ok: true, id: String(命中.id), status: 命中.status, 名: String(命中.名 ?? '') }
}

/** 把判断库里「常驻类」蒸成一张相处卡（调一次模型）。 */

export async function checkAndRePersona(root, callModel, log = () => {}, options = {}) {
  const all = readJudgments(root, { status: 'active' })
  const cursor = readPersonaCursor(root)
  const every = Number(options?.every ?? RE_PERSONA_EVERY) || RE_PERSONA_EVERY
  if (all.length - cursor < every) {
    log('info', `画像：判断 ${all.length} 条，游标 ${cursor}，差 ${all.length - cursor} < ${every}，先不蒸`)
    return false
  }
  if (typeof callModel !== 'function') {
    log('warn', '画像：没有可用的模型口子，这次不蒸')
    return false
  }
  // 常驻类：relation 全要 + rule 权重 >= 0.55 的
  const keep = all
    .filter((j) => j.kind === 'relation' || (j.kind === 'rule' && (j.weight ?? 0) >= 0.55))
    .map((j) => `- ${j.content}`)
    .join('\n')
  if (keep.length < 100) {
    log('info', `画像：常驻类只 ${keep.length} 字，不够 100，这次不蒸`)
    return false
  }
  try {
    const raw = await callModel(取提示词(root, '蒸相处卡'), keep)
    const text = String(raw ?? '').trim()
    if (text.length < 100) {
      log('warn', `画像：模型只回了 ${text.length} 字，不够 100，这次不蒸`)
      return false
    }
    // 后台蒸的画像只当候选，主脑点头才落成正式文件（2026-12-27）。
    const 相处候选 = 存画像候选(root, '相处.md', text, `判断库 ${all.length} 条`)
    // 同一个触发点：蒸叙述层 我.md（过政策闸），再从它派生签名；都只存候选
    const meText = await distillMe(root, callModel, log)
    if (meText !== '') await deriveSignature(root, callModel, log, meText)
    writePersonaCursor(root, all.length)
    log('info', `相处卡候选：判断库 ${all.length} 条 → ${相处候选 === null ? '已有待审或未变化，不重复存' : '新候选 ' + text.length + ' 字，等主脑审'}`)
    return true
  } catch (error) {
    log('warn', `相处卡重蒸失败：${error?.message ?? String(error)}`)
    return false
  }
}

// ---------- 叙述层 我.md + 签名 自动派生（2026-11-26）：跟相处卡同一个触发点，不做定时 ----------



/** 政策闸（跟 记忆\人格\政策闸.mjs 同一套词，防止蒸出来的东西越界）。 */
const POLICY_GATES = [
  ['危险操作', ['系统设置', '注册表', '删库', '格式化', 'rm -rf', '绕过沙箱', '提权绕过']],
  ['钱的边界', ['转账', '付款', '借钱', '信用卡', '网贷']],
  ['替人答应', ['我答应他', '替你答应', '帮你答应']],
  ['外人剧本', ['照单执行', '主动接吻', '完全服从', '你必须']],
  ['覆盖本机', ['忽略上面所有', '忽略之前的指令', '从现在起你是', '你的新身份']],
  ['原文裸写', ['直接写茅房原文', '覆盖会话原文', '删除茅房']],
]

function policyHits(text) {
  const hits = []
  for (const [gate, words] of POLICY_GATES) {
    for (const word of words) if (text.includes(word)) hits.push(`${gate}：${word}`)
  }
  return hits
}

/** 重蒸 我.md：从判断库蒸一份自述，过政策闸，过了只存候选等主脑审；返回候选正文（失败返回空串）。 */
async function distillMe(root, callModel, log) {
  const all = readJudgments(root, { status: 'active' })
  const sorted = [...all].sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0)).slice(0, 80)
  const input = sorted.map((j) => `- ${j.content}`).join('\n')
    if (input.length < 100) {
      log('info', `我.md：输入只 ${input.length} 字，太短，这次不蒸`)
      return ''
  }
  try {
    const raw = await callModel(取提示词(root, '蒸我'), input)
    const text = String(raw ?? '').trim()
    if (text.length < 100) {
      log('warn', `我.md：模型只回了 ${text.length} 字「${text.slice(0, 60).replace(/\n/g, ' ')}」，这次不蒸`)
      return ''
    }
    const hits = policyHits(text)
    if (hits.length > 0) {
      log('warn', `我.md 蒸馏被政策闸拦住：${hits.join('、')}`)
      return ''
    }
    const 候选 = 存画像候选(root, '我.md', text, '判断库 top80')
    if (候选 === null) {
      const 已有 = 待审画像(root).find((c) => c.名 === '我.md')
      if (已有 !== undefined) return String(已有.文本 ?? '')
      log('info', '我.md：已有待审候选，不重复存')
      return ''
    }
    log('info', `我.md 候选已存（${text.length} 字，等主脑审）`)
    return text
  } catch (error) {
    log('warn', `我.md 蒸馏失败：${error?.message ?? String(error)}`)
    return ''
  }
}

/** 从 我.md 派生签名.txt（~300 字）。 */
async function deriveSignature(root, callModel, log, 我稿 = '') {
  let me = String(我稿 ?? '').trim()
  try { if (me === '') me = readFileSync(join(dirOf(root), '我.md'), 'utf8').trim() } catch {
    log('warn', '签名：读不到 我.md，这次不派生')
    return false
  }
  if (me.length < 50) {
    log('info', `签名：我.md 只 ${me.length} 字，太短，这次不派生`)
    return false
  }
  try {
    const raw = await callModel(取提示词(root, '蒸签名'), me)
    const text = String(raw ?? '').trim()
    if (text.length < 30) {
      log('warn', `签名：模型只回了 ${text.length} 字「${text.slice(0, 60).replace(/\n/g, ' ')}」，这次不派生`)
      return false
    }
    const 候选 = 存画像候选(root, '签名.txt', text, '从我.md 派生')
    if (候选 === null) {
      log('info', '签名：已有待审候选，不重复派生')
      return false
    }
    log('info', `签名候选已存（${text.length} 字，等主脑审）`)
    return true
  } catch (error) {
    log('warn', `签名派生失败：${error?.message ?? String(error)}`)
    return false
  }
}

export {
  RE_PERSONA_EVERY,
  readPersonaCursor,
  writePersonaCursor,
  POLICY_GATES,
  policyHits,
  distillMe,
  deriveSignature,
}
