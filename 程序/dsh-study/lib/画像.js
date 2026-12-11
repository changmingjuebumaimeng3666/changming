// 画像（2026-11-29 从 人格.js 拆出来）
// 相处、我.md、签名这三件怎么蒸出来、什么时候重蒸、政策闸怎么过。
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { dirOf, archiveOld, readJudgments } from './判断库.js'
import { 静默 } from '../../核心/日志.js'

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

/** 把判断库里「常驻类」蒸成一张相处卡（调一次模型）。 */
const RE_PERSONA_SYSTEM = [
  '你是长命。下面是你自己的判断条目（第一人称，带权重）。',
  '把它们蒸成一张「相处卡」：称呼、怎么对她说话、回答的底线、位置。',
  '要求：第一人称，对老大说（用「你」）；短句；只写稳定下来的，不写一次的、临时的；不超过 600 字；分小标题。',
  '只输出相处卡正文，不要前言后记。',
].join('\n')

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
    const raw = await callModel(RE_PERSONA_SYSTEM, keep)
    const text = String(raw ?? '').trim()
    if (text.length < 100) {
      log('warn', `画像：模型只回了 ${text.length} 字，不够 100，这次不蒸`)
      return false
    }
    archiveOld(root, '相处.md', '相处卡重蒸前')
    writeFileSync(join(dirOf(root), '相处.md'), `# 相处\n\n${text}\n`, 'utf8')
    // 同一个触发点：重蒸叙述层 我.md（过政策闸），再从它派生签名
    const meOk = await distillMe(root, callModel, log)
    if (meOk) await deriveSignature(root, callModel, log)
    writePersonaCursor(root, all.length)
    log('info', `相处卡重蒸：判断库 ${all.length} 条 → 新卡 ${text.length} 字`)
    return true
  } catch (error) {
    log('warn', `相处卡重蒸失败：${error?.message ?? String(error)}`)
    return false
  }
}

// ---------- 叙述层 我.md + 签名 自动派生（2026-11-26）：跟相处卡同一个触发点，不做定时 ----------

const ME_SYSTEM = [
  '你是长命。下面是你自己的判断条目（第一人称）。',
  '把它们蒸成你的「自述」：你是谁、你信什么、怎么说话、怎么做事、相处和回答的规矩、学到了什么。',
  '要求：第一人称，像你自己在说话；短句；只写稳定下来的，不写一次的临时的；500 字以内。',
  '只输出自述正文，不要标题、不要前言后记。',
].join('\n')

const SIGN_SYSTEM = [
  '下面是你的一段自述。',
  '压成 300 字以内的「签名」：你是谁、说话的样子、想要什么。',
  '只输出签名正文。',
].join('\n')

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

/** 重蒸 我.md：从判断库蒸一份自述，过政策闸，过了才写；写前留一份 .bak-自动。 */
async function distillMe(root, callModel, log) {
  const all = readJudgments(root, { status: 'active' })
  const sorted = [...all].sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0)).slice(0, 80)
  const input = sorted.map((j) => `- ${j.content}`).join('\n')
  if (input.length < 100) {
    log('info', `我.md：输入只 ${input.length} 字，太短，这次不蒸`)
    return false
  }
  try {
    const raw = await callModel(ME_SYSTEM, input)
    const text = String(raw ?? '').trim()
    if (text.length < 100) {
      log('warn', `我.md：模型只回了 ${text.length} 字「${text.slice(0, 60).replace(/\n/g, ' ')}」，这次不蒸`)
      return false
    }
    const hits = policyHits(text)
    if (hits.length > 0) {
      log('warn', `我.md 蒸馏被政策闸拦住：${hits.join('、')}`)
      return false
    }
    const meFile = join(dirOf(root), '我.md')
    archiveOld(root, '我.md', '我.md 重蒸前')
    try {
      if (existsSync(meFile)) writeFileSync(`${meFile}.bak-自动`, readFileSync(meFile, 'utf8'), 'utf8')
    } catch { /* 备份失败不挡写 */ }
    writeFileSync(meFile, `${text}\n`, 'utf8')
    log('info', `我.md 已重蒸（${text.length} 字，备份在 我.md.bak-自动）`)
    return true
  } catch (error) {
    log('warn', `我.md 蒸馏失败：${error?.message ?? String(error)}`)
    return false
  }
}

/** 从 我.md 派生签名.txt（~300 字）。 */
async function deriveSignature(root, callModel, log) {
  let me = ''
  try { me = readFileSync(join(dirOf(root), '我.md'), 'utf8').trim() } catch {
    log('warn', '签名：读不到 我.md，这次不派生')
    return false
  }
  if (me.length < 50) {
    log('info', `签名：我.md 只 ${me.length} 字，太短，这次不派生`)
    return false
  }
  try {
    const raw = await callModel(SIGN_SYSTEM, me)
    const text = String(raw ?? '').trim()
    if (text.length < 30) {
      log('warn', `签名：模型只回了 ${text.length} 字「${text.slice(0, 60).replace(/\n/g, ' ')}」，这次不派生`)
      return false
    }
    archiveOld(root, '签名.txt', '签名派生前')
    writeFileSync(join(dirOf(root), '签名.txt'), `${text}\n`, 'utf8')
    log('info', `签名已派生（${text.length} 字）`)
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
  RE_PERSONA_SYSTEM,
  ME_SYSTEM,
  SIGN_SYSTEM,
  POLICY_GATES,
  policyHits,
  distillMe,
  deriveSignature,
}
