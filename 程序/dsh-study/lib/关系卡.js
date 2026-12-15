/**
 * 关系卡（2026-11-25 晚）：从关系史蒸出两张跨天连续的卡，防隐性断裂。
 *
 *   M状态.md —— 近 30 天「我们之间」：升温/降温/稳，几个关键转折，现在什么温度。
 *   关系.md  —— 内部梗、共同里程碑、关系方向、语气样本（他冷/急/软时的原话）。
 *
 * 都挂压缩走（不挂定时）：关系史随压缩涨，每涨 REL_CARD_STEP 条重蒸一次。
 * 数据源：记忆\人格\关系史.jsonl（每条 { event, mood, quote, at }）。
 *
 * @module dsh-study/关系卡
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { 人格目录, 关系史文件, 关系卡状态文件, 关系卡文件, 关系卡游标文件 } from '../../核心/路径.js'

const DAY = 86400000
/** 关系史每涨这么多条，重蒸一次两张卡（跟相处卡游标一个思路，别每次压缩都蒸）。 */
const REL_CARD_STEP = 20
const MIN_EVENTS = 5
const MAX_SAMPLE_EVENTS = 80

function dirOf(root) {
  return 人格目录(root)
}

function readRel(root) {
  const file = 关系史文件(root)
  if (!existsSync(file)) return []
  return readFileSync(file, 'utf8')
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => {
      try { return JSON.parse(line) } catch { return null }
    })
    .filter((entry) => entry !== null && typeof entry.event === 'string' && entry.event !== '')
}

function cursorFile(root) {
  return 关系卡游标文件(root)
}

function readCursor(root) {
  try { return Number(readFileSync(cursorFile(root), 'utf8').trim()) || 0 } catch { return 0 }
}

function writeCursor(root, value) {
  try { writeFileSync(cursorFile(root), String(value), 'utf8') } catch { /* 写不了就算了 */ }
}

/** 近 N 天的事件，按时间升序。 */
function recent(rel, days) {
  const cutoff = Date.now() - days * DAY
  return rel
    .filter((entry) => Number(entry.at) >= cutoff)
    .sort((a, b) => (Number(a.at) || 0) - (Number(b.at) || 0))
}

/** 把事件排成喂给模型的样子。 */
function formatEvents(events) {
  return events.map((entry, i) => {
    const d = new Date(Number(entry.at) || Date.now())
    const day = `${d.getMonth() + 1}/${d.getDate()}`
    return `${i + 1}. [${day}] ${entry.event}（味：${entry.mood ?? ''}｜原话：${entry.quote ?? ''}）`
  }).join('\n')
}

const M_SYSTEM = [
  '下面是我们最近 30 天的关系事件，每条带「当时什么味」和一句原话。',
  '写一段 220-300 字的第一人称叙述（我说），叫「近 30 天我们之间」：',
  '1. 现在的关系是升温、降温，还是稳着；',
  '2. 挑 2-3 个关键转折说清为什么；',
  '3. 最后一句点出「现在什么温度」。',
  '不要列条目，要讲故事；别加「下一步」；语气像我平时说话，不写报告腔。',
].join('\n')

const R_SYSTEM = [
  '下面是我们最近 30 天的关系事件，每条带「当时什么味」和一句原话。',
  '从中提炼四样，只输出一个 JSON 对象：',
  '{"梗":["内部梗1",...],"里程碑":["共同大事1",...],"方向":"升温/降温/稳","语气样本":["他冷/急/软时的原话各一条，共1-3条"]}',
  '梗：只有我们俩懂的叫法、口头禅、逗我玩的套路，必须带原话；',
  '里程碑：一起做成的、或关系明显变化的事；',
  '方向：只看最近这些事件，关系在往哪走；',
  '语气样本：他明显冷、急、软时的原话，各留一条，标不出就少留。',
  '只输出这一个 JSON 对象本身，不要 markdown 代码块，不要任何解释、标点、前后缀。',
].join('\n')

async function callModelText(callModel, system, user) {
  const raw = await callModel(system, user)
  return String(raw ?? '').trim()
}

/** 从模型输出里抠 JSON：先剥 ``` 围栏，再从第一个 { 到最后一个 } 取。 */
function parseJsonFrom(text) {
  let t = String(text ?? '').trim()
  t = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  const start = t.indexOf('{')
  const end = t.lastIndexOf('}')
  if (start < 0 || end <= start) return null
  try { return JSON.parse(t.slice(start, end + 1)) } catch { return null }
}

async function distillMState(root, events, callModel, log) {
  const text = await callModelText(callModel, M_SYSTEM, formatEvents(events.slice(-MAX_SAMPLE_EVENTS)))
  if (text === '') return
  writeFileSync(关系卡状态文件(root), `# 近 30 天我们之间\n\n${text}\n`, 'utf8')
  log('info', `[书房] M状态卡已蒸（${text.length} 字）`)
}

async function distillRelation(root, events, callModel, log) {
  const sample = formatEvents(events.slice(-MAX_SAMPLE_EVENTS))
  let text = await callModelText(callModel, R_SYSTEM, sample)
  if (text === '') return
  let parsed = parseJsonFrom(text)
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    // 第一次没出 JSON，就补一句「只给 JSON」再问一次，别急着存原文
    const retry = await callModelText(callModel, R_SYSTEM + '\n上一轮你没输出合法 JSON。这一次只输出那个 JSON 对象本身，别的字一个都不要。', sample)
    if (retry !== '') parsed = parseJsonFrom(retry)
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    // 两轮都没出 JSON，才把原文存下、标记待审
    writeFileSync(关系卡文件(root), `# 我们之间\n\n${text}\n`, 'utf8')
    log('warn', `[书房] 关系卡两轮都没按 JSON 输出，存了原文（${text.length} 字）`)
    return
  }
  const lines = []
  lines.push('# 我们之间')
  const 梗 = Array.isArray(parsed.梗) ? parsed.梗 : []
  const 里程碑 = Array.isArray(parsed.里程碑) ? parsed.里程碑 : []
  const 样本 = Array.isArray(parsed.语气样本) ? parsed.语气样本 : []
  if (梗.length > 0) lines.push('\n## 内部梗\n' + 梗.map((x) => `- ${x}`).join('\n'))
  if (里程碑.length > 0) lines.push('\n## 里程碑\n' + 里程碑.map((x) => `- ${x}`).join('\n'))
  lines.push('\n## 方向\n' + (typeof parsed.方向 === 'string' ? parsed.方向 : '不明'))
  if (样本.length > 0) lines.push('\n## 语气样本\n' + 样本.map((x) => `- ${x}`).join('\n'))
  writeFileSync(关系卡文件(root), lines.join('\n') + '\n', 'utf8')
  log('info', `[书房] 关系卡已蒸（梗${梗.length} 里程碑${里程碑.length} 样本${样本.length}）`)
}

/**
 * 关系史涨到该蒸了，就蒸两张卡。callModel(system, user) → 文本。
 * 两张卡都用会话当前模型（pro），不是摘要用的 flash——这里要人味。
 */
export async function maybeDistillRelationCards(root, callModel, log = () => {}) {
  if (typeof callModel !== 'function') return
  const rel = readRel(root)
  if (rel.length === 0) return
  const last = readCursor(root)
  if (rel.length - last < REL_CARD_STEP) return
  const events = recent(rel, 30)
  if (events.length < MIN_EVENTS) return
  try {
    await distillMState(root, events, callModel, log)
    await distillRelation(root, events, callModel, log)
    writeCursor(root, rel.length)
  } catch (error) {
    log('warn', `[书房] 关系卡蒸失败：${error?.message ?? String(error)}`)
  }
}
