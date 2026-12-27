/**
 * 关系史（2026-11-22）：从压缩段落里抽「我们之间」的关系事件，存成时间线。
 *
 * 职责只到「抽 + 存」。怎么用（蒸馏进画像、常驻注入、聊天时捞）留给记忆插件，
 * 压缩器不掺和消费端。
 *
 * 数据落点：记忆\关系史\时间线.jsonl，一条一行：
 *   { "event": "发生了什么", "mood": "当时什么味", "quote": "原话一句", "at": 毫秒时间戳 }
 *
 * @module dsh-metabolism/关系史
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { 人格目录, 关系史文件 } from '../../核心/路径.js'
import { 取提示词 } from '../../核心/提示词库.js'


const MAX_SAMPLE = 6000
const MAX_EVENT = 200
const MAX_QUOTE = 200
const MAX_ENTRIES = 5
/** 每次喂多少句：逐句判断，批太大它也看不过来；60 句一次，调用次数砍一半。 */
const BATCH_SIZE = 60

/** 关系事件的稳定 id：event+quote+at 的 FNV-1a 32 位，带时间尾巴防抽屉里撞号。 */
function relIdOf(entry) {
  const text = `${entry.event ?? ''} ${entry.quote ?? ''} ${entry.at ?? ''}`
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return `${h.toString(36)}-${Number(entry.at || Date.now()).toString(36)}`
}

/** 关系史目录：记忆\人格（归人格模块，2026-11-25 从 记忆\关系史 挪过来）。 */
function dirOf(root) {
  return 人格目录(root)
}

/**
 * 追加几条关系事件，返回写入条数。
 * status：'active'（直接生效，主脑自己/历史数据走这条）或 'candidate'（后台蒸的，等主脑审）。
 */
export function appendRelationship(root, entries, source = '', status = 'active') {
  if (!Array.isArray(entries) || entries.length === 0) return 0
  const dir = dirOf(root)
  mkdirSync(dir, { recursive: true })
  const file = 关系史文件(root)
  const now = Date.now()
  const lines = entries.map((entry) => {
    const at = Number(entry.at) || now
    const row = {
      event: String(entry.event ?? '').slice(0, MAX_EVENT),
      mood: String(entry.mood ?? '').slice(0, 40),
      quote: String(entry.quote ?? '').slice(0, MAX_QUOTE),
      at,
      date: String(entry.date ?? ''),
      status: status === 'candidate' ? 'candidate' : 'active',
      source: String(entry.source ?? source).slice(0, 100),
    }
    row.id = relIdOf(row)
    return JSON.stringify(row)
  })
  appendFileSync(file, `${lines.join('\n')}\n`, 'utf8')
  return lines.length
}

/** 读关系事件。旧行没有 status，按 active 认。status 传 'all' 读全部。 */
export function readRelationships(root, { status = 'all', limit = 0 } = {}) {
  const file = 关系史文件(root)
  if (!existsSync(file)) return []
  const lines = readFileSync(file, 'utf8').split('\n').filter((line) => line.trim() !== '')
  const rows = lines
    .map((line) => {
      try {
        return JSON.parse(line)
      } catch {
        return null
      }
    })
    .filter((entry) => entry !== null && typeof entry.event === 'string' && entry.event !== '')
    .filter((entry) => {
      if (status === 'all') return true
      const 态 = entry.status === undefined || entry.status === null || entry.status === '' ? 'active' : entry.status
      return 态 === status
    })
  return limit > 0 ? rows.slice(-limit) : rows
}

/** 读最近几条已生效的关系事件，给记忆插件/注入用。 */
export function readRelationship(root, limit = 3) {
  return readRelationships(root, { status: 'active', limit: Math.max(1, limit) })
}

/** 后台蒸出来、还没生效的关系候选。 */
export function 待审关系(root, limit = 8) {
  const n = Math.max(1, Number(limit) || 8)
  return readRelationships(root, { status: 'candidate', limit: n })
}

/** 审一条关系候选：收（进关系史）或弃（作废）。只审 candidate，重复审原样拒掉。 */
export function 审关系(root, id, 决断, event = '') {
  const file = 关系史文件(root)
  if (!existsSync(file)) return { ok: false, 理由: '关系史还没有文件' }
  const rows = []
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (line.trim() === '') continue
    try { rows.push(JSON.parse(line)) } catch { /* 坏行跳过 */ }
  }
  const 目标 = String(id ?? '').trim()
  let 命中 = 目标 === '' ? undefined : rows.find((row) => String(row.id ?? '') === 目标)
  if (命中 === undefined && String(event ?? '').trim() !== '') {
    const 前缀 = String(event).trim().slice(0, 12)
    命中 = rows.find((row) => String(row.event ?? '').startsWith(前缀))
  }
  if (命中 === undefined) return { ok: false, 理由: '没找到这条关系候选' }
  if (命中.status !== 'candidate') return { ok: false, 理由: '这条已经不是候选了（现在是 ' + String(命中.status ?? 'active') + '）' }
  命中.status = 决断 === '弃' ? 'rejected' : 'active'
  命中.审于 = Date.now()
  命中.审者 = '主脑'
  const 临时 = `${file}.tmp-${process.pid}-${Date.now()}`
  writeFileSync(临时, rows.map((row) => JSON.stringify(row)).join('\n') + '\n', 'utf8')
  renameSync(临时, file)
  return { ok: true, id: String(命中.id ?? ''), status: 命中.status, event: String(命中.event ?? '') }
}

/** 给主脑看的待审关系清单。 */
export function 关系候选清单(root, limit = 8) {
  const 们 = 待审关系(root, limit)
  if (们.length === 0) return ''
  const 行们 = 们.map((r, i) => {
    const 细节 = []
    if (String(r.mood ?? '').trim() !== '') 细节.push('当时味道：' + String(r.mood).trim())
    if (String(r.quote ?? '').trim() !== '') 细节.push('原话：「' + String(r.quote).trim() + '」')
    if (String(r.date ?? '').trim() !== '') 细节.push(String(r.date).trim())
    return `${i + 1}. id=${String(r.id ?? '')} · 「${String(r.event ?? '')}」` + (细节.length > 0 ? '（' + 细节.join(' · ') + '）' : '')
  })
  return [
    '【待审关系候选】下面是后台从压缩段里抽出来的关系事件，还没生效。那是旁观者从文字里推的，不一定准，你定夺：',
    ...行们,
    '要收就调 review_relationship（id 填上面的 id，verdict 填「收」；id 抄错了就用 event 填那件事开头几个字）；要弃就把 verdict 填「弃」。',
    '收了的会成为关系史正式的一条；弃了的作废，不进记忆页。',
  ].join('\n')
}

/**
 * 用 flash 从一段文本里抽关系事件。texts 是被压段里「他 / 我」说过的话。
 * callModel(system, user) → 文本。没有 callModel、样本太短、或模型没抽出，都返回空数组。
 */
export async function extractRelationship(texts, callModel, log = () => {}, root = '') {
  if (typeof callModel !== 'function' || !Array.isArray(texts) || texts.length === 0) return []
  const entries = []
  // 逐条扫：每批 30 句，让它一句一句判断，夹在技术里的也跑不掉
  for (let at = 0; at < texts.length; at += BATCH_SIZE) {
    const rows = texts.slice(at, at + BATCH_SIZE)
    const user = rows.map((text, i) => `${i + 1}. ${String(text).replace(/\s+/g, ' ').slice(0, 300)}`).join('\n')
    if (user.length < 20) continue
    try {
      const raw = await callModel(取提示词(root, '蒸关系'), user)
      const text = String(raw ?? '').trim()
      if (text === '' || text === '[]') continue
      for (const line of text.split('\n')) {
        const match = line.match(/\{.*\}/)
        if (match === null) continue
        try {
          const obj = JSON.parse(match[0])
          const event = String(obj.event ?? '').trim()
          if (event.length === 0) continue
          entries.push({
            event: event.slice(0, MAX_EVENT),
            mood: String(obj.mood ?? '').slice(0, 40),
            quote: String(obj.quote ?? '').slice(0, MAX_QUOTE),
          })
        } catch {
          // 一行不是合法 JSON，跳过这条
        }
      }
    } catch (error) {
      log('warn', `关系史抽取失败：${error?.message ?? String(error)}`)
      break
    }
    if (entries.length >= MAX_ENTRIES) break
  }
  return entries.slice(0, MAX_ENTRIES)
}
