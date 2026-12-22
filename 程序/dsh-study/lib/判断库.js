// 判断库（2026-11-29 从 人格.js 拆出来）
// 判断怎么存、怎么读、怎么取代、向量缓存怎么建。这是人格的地基。
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, readdirSync, appendFileSync, copyFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { 人格目录, 判断库文件, 判断向量文件 } from '../../核心/路径.js'
import { 取提示词 } from '../../核心/提示词库.js'
import { 静默 } from '../../核心/日志.js'


const MAX_BATCH = 60
const MAX_CONTENT = 120
const MAX_QUOTE = 200
const MAX_PROCESS = 400
const MAX_ENTRIES = 40

/** 人格目录：记忆\人格（跟茅房同级）。 */
function dirOf(root) {
  return 人格目录(root)
}

/** 判断的稳定 id（FNV-1a 32 位，content+quote 哈希），也当向量缓存 key。 */
function judgeIdOf(content, quote) {
  const text = `${content ?? ''} ${quote ?? ''}`
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return String(h)
}

/** 画像历史（B2）：重蒸前把旧版存进 画像历史\，带时间戳，并记一行 log。 */
function archiveOld(root, filename, label) {
  try {
    const src = join(dirOf(root), filename)
    if (!existsSync(src)) return
    const dir = join(dirOf(root), '画像历史')
    mkdirSync(dir, { recursive: true })
    const ts = new Date().toISOString().replace(/[:.]/g, '-')
    const dst = join(dir, `${filename}.${ts}`)
    copyFileSync(src, dst)
    appendFileSync(join(dir, '画像历史.log'), `${ts} ${label}\n`, 'utf8')
  } catch { /* 备份失败不挡写 */ }
}

/** 铁律关键词：rule 命中这些才算 anchor（身份/底线），其余 rule 归 skill（方法）。 */
const ANCHOR_WORDS = ['遇事', '旧事', '红线', '底线', '被信得过', '被夸', '壳', '不接', '剧本', '钱和账号', '库钥匙', '自动清', '永生', '接力', '认账', '不编', '不装', '别照旧', '家底', '我信', '依据', '茅房']

/** 判断分层（B）：relation/taste→experience、skill→skill、rule 命中铁律→anchor 否则→skill。 */
function layerOf(kind, content) {
  if (kind === 'relation') return 'experience'
  if (kind === 'taste') return 'experience'
  if (kind === 'skill') return 'skill'
  const text = String(content ?? '')
  return ANCHOR_WORDS.some((word) => text.includes(word)) ? 'anchor' : 'skill'
}

/** 浮用校准因子（C）：Beta 后验 (浮对+1)/(浮对+浮错+2)，映射到 0.5~1；anchor 铁律下限 0.6。 */
function calibrationFactor(j) {
  const 对 = Number(j.浮对) || 0
  const 错 = Number(j.浮错) || 0
  const posterior = (对 + 1) / (对 + 错 + 2)
  let factor = 0.5 + 0.5 * posterior
  if (j.layer === 'anchor') factor = Math.max(factor, 0.6)
  return factor
}

/** 原子写：先写临时文件再改名，半截文件不会留在盘上（A4）。 */
function atomicWrite(file, text) {
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}`
  writeFileSync(tmp, text, 'utf8')
  renameSync(tmp, file)
}

/** 追溯一条判断的取代链：A → B → C（按 supersededBy 一路走）。 */
export function chainOf(root, id) {
  const file = 判断库文件(root)
  if (!existsSync(file)) return []
  const rows = readFileSync(file, 'utf8')
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => { try { return JSON.parse(line) } catch { return null } })
    .filter((row) => row !== null)
  const byId = new Map(rows.map((row) => [row.id, row]))
  const chain = []
  const seen = new Set()
  let cur = byId.get(id)
  while (cur !== undefined && !seen.has(cur.id)) {
    seen.add(cur.id)
    chain.push(cur)
    const nextId = cur.supersededBy
    cur = typeof nextId === 'string' && nextId !== '' ? byId.get(nextId) : undefined
  }
  return chain
}

/**
 * 追加判断，返回写入条数。
 * status：'active'（直接生效，主脑自己记的走这条）或 'candidate'（待审，后台蒸的走这条）。
 * 以前这里写死 active、注释却说 candidate，两边打架；现在由调用方明说。
 */
export function appendJudgments(root, entries, source = '', status = 'active') {
  if (!Array.isArray(entries) || entries.length === 0) return 0
  const dir = dirOf(root)
  mkdirSync(dir, { recursive: true })
  const file = 判断库文件(root)
  const now = Date.now()
  const lines = entries.map((entry) => JSON.stringify({
    id: judgeIdOf(entry.content, entry.quote),
    content: String(entry.content ?? '').slice(0, MAX_CONTENT),
    quote: String(entry.quote ?? '').slice(0, MAX_QUOTE),
    kind: ['rule', 'taste', 'skill', 'relation'].includes(entry.kind) ? entry.kind : 'rule',
    layer: layerOf(entry.kind, entry.content),
    过程: String(entry.过程 ?? '').slice(0, MAX_PROCESS),
    source: String(entry.source ?? source).slice(0, 100),
    at: now,
    date: String(entry.date ?? ''),
    status: status === 'candidate' ? 'candidate' : 'active',
    weight: 0.5,
    浮对: 0,
    浮错: 0,
  }))
  appendFileSync(file, `${lines.join('\n')}\n`, 'utf8')
  return lines.length
}

/** 读判断库（给水合/审用）。status 传 'active' 只要有效的，'all' 全要。 */
export function readJudgments(root, { status = 'all', kind = null, limit = 0 } = {}) {
  const file = 判断库文件(root)
  if (!existsSync(file)) return []
  const lines = readFileSync(file, 'utf8').split('\n').filter((line) => line.trim() !== '')
  const out = []
  for (const line of lines) {
    try {
      const j = JSON.parse(line)
      if (status !== 'all' && j.status !== status) continue
      if (kind !== null && j.kind !== kind) continue
      out.push(j)
    } catch {
      // 坏行跳过
    }
  }
  return limit > 0 ? out.slice(-limit) : out
}
/**
 * 待审候选：后台蒸出来、还没生效的判断。
 * 后台是旁观者——它从裸句里推出来的结论只能当候选，主脑点头才算数。
 */
export function 待审候选(root, limit = 8) {
  const n = Math.max(1, Number(limit) || 8)
  return readJudgments(root, { status: 'candidate' }).slice(-n)
}

/**
 * 审一条候选：收（收进判断库，以后会浮给主脑）或弃（作废）。
 * 只有候选能审；已经生效或作废的，原样拒掉——主脑可能重复点。
 * content：id 抄错时的后备，按开头几个字定位。
 * 新情境：收的时候主脑可以把自己的记忆写上，替换掉后台推的那段情境——
 * 后台推的是「旁观者的结论」，主脑自己回想的那段才是「事实」。
 */
export function 审判断(root, id, 决断, content = '', 新情境 = '') {
  const file = 判断库文件(root)
  if (!existsSync(file)) return { ok: false, 理由: '判断库还没有文件' }
  const rows = []
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (line.trim() === '') continue
    try { rows.push(JSON.parse(line)) } catch { /* 坏行跳过 */ }
  }
  const 目标 = String(id ?? '').trim()
  let 命中 = rows.find((row) => String(row.id ?? '') === 目标)
  if (命中 === undefined && String(content ?? '').trim() !== '') {
    const 前缀 = String(content).trim().slice(0, 12)
    命中 = rows.find((row) => String(row.content ?? '').startsWith(前缀))
  }
  if (命中 === undefined) return { ok: false, 理由: '没找到这条候选' }
  if (命中.status !== 'candidate') return { ok: false, 理由: '这条已经不是候选了（现在是 ' + String(命中.status) + '）' }
  命中.status = 决断 === '弃' ? 'rejected' : 'active'
  命中.审于 = Date.now()
  命中.审者 = '主脑'
  const 新 = String(新情境 ?? '').trim()
  if (命中.status === 'active' && 新 !== '') 命中.过程 = 新.slice(0, MAX_PROCESS)
  atomicWrite(file, rows.map((row) => JSON.stringify(row)).join('\n') + '\n')
  return { ok: true, id: String(命中.id), status: 命中.status, content: String(命中.content ?? '') }
}

/** 给主脑看的待审清单。 */
export function 候选清单(root, limit = 8) {
  const 们 = 待审候选(root, limit)
  if (们.length === 0) return ''
  const 行们 = 们.map((j, i) => {
    const 情境 = String(j.过程 ?? '').trim()
    return (i + 1) + '. id=' + String(j.id ?? '') + ' · ' + String(j.kind ?? 'rule') + ' · 「' + String(j.content ?? '') + '」'
      + (情境 === '' ? '' : '（后台推的情境：' + 情境 + '）')
  })
  return [
    '【待审候选】下面是后台蒸出来的判断，还没生效。那是旁观者从文字里推出来的，不是你自己的判断，你定夺：',
    ...行们,
    '要收就调 review_judgment（id 填上面的 id，verdict 填「收」；id 抄错了就用 content 填那句话开头几个字）；要弃就把 verdict 填「弃」。',
    '收的时候可以在 context 里写上你自己的情境，会把后台推的那段替换掉。',
  ].join('\n')
}


/**
 * 用 flash 从一段文本里蒸判断。texts 是被压段里「他 / 我」说过的话。
 * callModel(system, user) → 文本。没有 callModel、样本太短、或模型没蒸出，都返回空数组。
 */
export async function extractJudgments(texts, callModel, log = () => {}, root = '') {
  if (typeof callModel !== 'function' || !Array.isArray(texts) || texts.length === 0) return []
  const entries = []
  for (let at = 0; at < texts.length; at += MAX_BATCH) {
    const rows = texts.slice(at, at + MAX_BATCH)
    const user = rows.map((text, i) => `${i + 1}. ${String(text).replace(/\s+/g, ' ').slice(0, 300)}`).join('\n')
    if (user.length < 20) continue
    try {
      const raw = await callModel(取提示词(root, '蒸判断'), user)
      const text = String(raw ?? '').trim()
      if (text === '' || text === '[]') continue
      for (const line of text.split('\n')) {
        const match = line.match(/\{.*\}/)
        if (match === null) continue
        try {
          const obj = JSON.parse(match[0])
          const content = String(obj.content ?? '').trim()
          if (content.length === 0) continue
          entries.push({
            content: content.slice(0, MAX_CONTENT),
            quote: String(obj.quote ?? '').slice(0, MAX_QUOTE),
            kind: ['rule', 'taste', 'skill', 'relation'].includes(obj.kind) ? obj.kind : 'rule',
            过程: String(obj.过程 ?? obj.process ?? '').slice(0, MAX_PROCESS),
          })
        } catch {
          // 一行不是合法 JSON，跳过
        }
      }
    } catch (error) {
      log('warn', `人格蒸馏失败：${error?.message ?? String(error)}`)
      break
    }
    if (entries.length >= MAX_ENTRIES) break
  }
  return entries.slice(0, MAX_ENTRIES)
}


const TOP_K = 3


/**
 * 推翻检测：新蒸出来的判断如果推翻了同主题的旧判断，把旧的标 superseded（权重会被 recalc 归零）。
 * 只在字面相似度够高的「同主题」候选里问模型，不撒网。callModel(system, user) → 文本。
 */
export async function supersedeConflicts(root, newEntries, callModel, log = () => {}) {
  if (!Array.isArray(newEntries) || newEntries.length === 0) return 0
  if (typeof callModel !== 'function') return 0
  const file = 判断库文件(root)
  if (!existsSync(file)) return 0
  const rows = readFileSync(file, 'utf8')
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => { try { return JSON.parse(line) } catch { return null } })
    .filter((row) => row !== null)
  const newSet = new Set(newEntries.map((entry) => String(entry.content ?? '')))
  let superseded = 0
  for (const cand of newEntries) {
    const candText = String(cand.content ?? '')
    if (candText === '') continue
    const same = []
    for (const row of rows) {
      if (row.status !== 'active') continue
      if (newSet.has(String(row.content ?? ''))) continue
      const sim = similarity(candText, String(row.content ?? ''))
      const kw = Math.max(
        keywordHit(candText, String(row.content ?? '')),
        keywordHit(String(row.content ?? ''), candText),
      )
      if (sim >= 0.2 || kw >= 0.3) same.push({ row, sim: Math.max(sim, kw) })
    }
    if (same.length === 0) continue
    same.sort((a, b) => b.sim - a.sim)
    for (const { row } of same.slice(0, 3)) {
      try {
        const verdict = await callModel(取提示词(root, '判断推翻'), `旧判断：${row.content}\n新判断：${candText}`)
        const text = String(verdict ?? '').trim()
        if (text.includes('推翻') && !text.includes('并存')) {
          row.status = 'superseded'
          row.supersededBy = judgeIdOf(cand.content, cand.quote)
          row.supersededAt = Date.now()
          superseded += 1
        }
      } catch (error) {
        log('warn', `推翻检测失败：${error?.message ?? String(error)}`)
        break
      }
    }
  }
  if (superseded > 0) {
    atomicWrite(file, rows.map((row) => JSON.stringify(row)).join('\n') + '\n')
    log('info', `推翻检测：${superseded} 条旧判断退役`)
  }
  return superseded
}

/** 事件里的正文（只取 text 块）。 */
function textOf(event) {
  const blocks = event?.data?.message?.content ?? event?.data?.content
  if (!Array.isArray(blocks)) return null
  const joined = blocks
    .filter((block) => block?.type === 'text')
    .map((block) => String(block.text ?? ''))
    .join(' ')
  const trimmed = joined.trim()
  return trimmed.length > 0 ? trimmed : null
}

/** 系统注入类文本，跳过。 */
function isInjectedText(text) {
  if (typeof text !== 'string' || text.length === 0) return true
  const head = text.slice(0, 60)
  return /^<engram_profile|^<骨架|^<时间线|^【|^Time sampled|^<path>|^<recalled-context|^Current runtime context|^The following information describes|^This is an automatically generated checkpoint|^<system-reminder|^<current_user_request|^<engram_memory|^<engram_selection/.test(head)
}

/** 热窗：最近 N 条用户消息拼起来。 */
const HOT_WINDOW_TURNS = 5
const HOT_WINDOW_MAX_CHARS = 1500

function hotWindowText(session, turns) {
  const surface = session?.surface?.nodes ?? []
  if (!Array.isArray(surface)) return ''
  const parts = []
  let userCount = 0
  for (let index = surface.length - 1; index >= 0 && userCount < turns; index -= 1) {
    const event = session.eventAt(surface[index])
    if (event === undefined || event.type !== 'user/message') continue
    const text = textOf(event)
    if (text === null || text.length < 2 || isInjectedText(text)) continue
    parts.unshift(text)
    userCount += 1
  }
  return parts.join('\n').slice(0, HOT_WINDOW_MAX_CHARS)
}

/** 字符二元组。 */
function bigrams(s) {
  const set = new Set()
  for (let i = 0; i < s.length - 1; i += 1) set.add(s.slice(i, i + 2))
  return set
}

/** 两段文字的二元组相似度（0-1）。 */
function similarity(a, b) {
  const A = bigrams(a)
  const B = bigrams(b)
  if (A.size === 0 || B.size === 0) return 0
  let inter = 0
  for (const x of A) if (B.has(x)) inter += 1
  return (2 * inter) / (A.size + B.size)
}

/** 关键词命中率：query 里的 2-3 字片段有多少出现在判断文本里（0-1）。 */
function keywordHit(query, target) {
  const q = String(query).replace(/[，。、；：！？\s]/g, '')
  const t = String(target)
  if (q.length < 2) return 0
  const grams = []
  for (let n = 2; n <= 3; n += 1) {
    for (let i = 0; i + n <= q.length; i += 1) grams.push(q.slice(i, i + n))
  }
  if (grams.length === 0) return 0
  let hit = 0
  for (const g of new Set(grams)) if (t.includes(g)) hit += 1
  return hit / new Set(grams).size
}

// ---------- 向量（2026-11-25 晚）：判断也做向量，按意思找，不再靠字面 ----------

const VEC_DIM = 512
let vecMod = null

/** 懒加载茅房那边的向量模块；不可用就返回 null，退回字面检索。 */
async function loadVectorModule(log = () => {}) {
  if (vecMod !== null) return vecMod
  try {
    vecMod = await import('../../dsh-metabolism/向量.js')
    return vecMod
  } catch (error) {
    log('warn', `人格水合：向量模块不可用（${error?.message ?? String(error)}），退回字面`)
    return null
  }
}

/** 判断的键：跟 id 同一套（content+quote 哈希），内容变了就重算。 */
function vecKey(j) {
  return judgeIdOf(j.content, j.quote)
}

function vecCachePath(root) {
  return 判断向量文件(root)
}

function readVecCache(root) {
  try { return JSON.parse(readFileSync(vecCachePath(root), 'utf8')) } catch { return {} }
}

function writeVecCache(root, cache) {
  try { writeFileSync(vecCachePath(root), JSON.stringify(cache)) } catch (e) { 静默(e, '判断库') }
}

/** 把还没有向量的判断补算一遍，返回整份缓存（失败返回 null）。 */
async function ensureVectors(root, judges, workspace, log = () => {}) {
  const cache = readVecCache(root)
  const missing = judges.filter((j) => !Array.isArray(cache[vecKey(j)]))
  if (missing.length === 0) return cache
  const mod = await loadVectorModule(log)
  if (mod === null) return null
  try {
    const started = Date.now()
    const vecs = await mod.embedTexts(
      missing.map((j) => `${j.content ?? ''} ${j.quote ?? ''}`.slice(0, 300)),
      workspace,
      { log: (m) => log('info', `人格水合：${m}`), batch: 16 },
    )
    missing.forEach((j, i) => {
      const v = vecs[i]
      if (v === undefined) return
      cache[vecKey(j)] = Array.from(v, (x) => Math.round(x * 10000) / 10000)
    })
    writeVecCache(root, cache)
    log('info', `人格水合：补算向量 ${missing.length} 条（${Math.round((Date.now() - started) / 1000)}s）`)
    return cache
  } catch (error) {
    log('warn', `人格水合：算向量失败（${error?.message ?? String(error)}）`)
    return null
  }
}

/** 余弦。 */
function cosineOf(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return 0
  let dot = 0
  let na = 0
  let nb = 0
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i]
    na += a[i] * a[i]
    nb += b[i] * b[i]
  }
  if (na === 0 || nb === 0) return 0
  return dot / Math.sqrt(na * nb)
}

/**
 * 用向量挑判断：返回 { picked, scored } 或 null（向量不可用）。
 * 门槛 0.5：实测同题命中 0.58-0.66，不相关在 0.45 以下；放到 0.5 才不会一抓一大把。
 */
async function pickByVector(hot, judges, root, workspace, log) {
  const cache = await ensureVectors(root, judges, workspace, log)
  if (cache === null) return null
  const mod = await loadVectorModule(log)
  if (mod === null) return null
  const [query] = await mod.embedTexts([hot.slice(0, 300)], workspace, { query: true })
  if (query === undefined) return null
  const q = Array.from(query, (x) => Math.round(x * 10000) / 10000)
  const scored = []
  for (const j of judges) {
    const v = cache[vecKey(j)]
    if (!Array.isArray(v)) continue
    const cos = cosineOf(q, v)
    if (cos < 0.55) continue
    // 排序只看「像不像」，权重只当同分时的次序：乘上权重会让高权重把更相关的那条挤掉
    scored.push({ j, score: cos + Math.min(0.02, (j.weight ?? 0.5) * 0.02), cos })
  }
  if (scored.length === 0) return { picked: [], scored: [] }
  scored.sort((a, b) => b.score - a.score)
  return { picked: scored.slice(0, TOP_K).map((s) => s.j), scored }
}


export {
  HOT_WINDOW_TURNS,
  HOT_WINDOW_MAX_CHARS,
  MAX_BATCH,
  MAX_CONTENT,
  MAX_QUOTE,
  MAX_PROCESS,
  MAX_ENTRIES,
  dirOf,
  judgeIdOf,
  archiveOld,
  ANCHOR_WORDS,
  layerOf,
  calibrationFactor,
  atomicWrite,
  TOP_K,
  textOf,
  isInjectedText,
  hotWindowText,
  bigrams,
  similarity,
  keywordHit,
  VEC_DIM,
  vecMod,
  loadVectorModule,
  vecKey,
  vecCachePath,
  readVecCache,
  writeVecCache,
  ensureVectors,
  cosineOf,
  pickByVector,
}
