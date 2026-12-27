/**
 * 书房（dsh-study）· 人格插件（2026-11-25）
 *
 * 跟茅房（dsh-metabolism）分工：
 *   茅房：存原文、压缩、摘要、原文水合。
 *   书房：从原文蒸判断、重算权重、重蒸相处卡、人格水合、开头注入。
 *
 * 四个入口：
 *   1. agent/pre-step   → 开头注入（每会话一次）+ 人格水合（每轮）
 *   2. session/event    → compaction/end 后随压蒸 + 权重 + 相处卡
 *
 * 数据落点：记忆\人格\（宪法.md、我.md、签名.txt、相处.md、判断.jsonl、关系史.jsonl）
 *
 * @module dsh-study
 */
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readFileSync, appendFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import {
  appendJudgments, extractJudgments, hydratePersona, checkAndRePersona, personaBoot, supersedeConflicts,
} from './lib/人格.js'
import { recalcWeights } from './lib/权重.js'
import { appendRelationship, extractRelationship } from './lib/关系史.js'
import { maybeDistillRelationCards } from './lib/关系卡.js'
import { 开关文件, 归档根, 日志目录 } from '../核心/路径.js'

export const name = 'dsh-study'
export const description = '书房：从茅房原文里蒸出判断、偏好、相处模式和做事方式，存成带来源的条目。'
// 要调模型（随压蒸、重蒸相处卡、抽关系史），必须声明注入 llm，否则 ctx.llm 拿不到
export const inject = ['llm']

/** 本地覆盖：插件目录里的 本地配置.json（不进包）。 */
function localOverrides() {
  try {
    const parsed = JSON.parse(readFileSync(new URL('./本地配置.json', import.meta.url), 'utf8'))
    return parsed !== null && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

/** 茅房根目录（人格库在它旁边的 人格\）。 */
function defaultArchiveRoot() {
  const local = localOverrides()
  const fromLocal = typeof local.archiveRoot === 'string' ? local.archiveRoot.trim() : ''
  if (fromLocal.length > 0) return fromLocal
  const fromEnv = typeof process.env.DSH_METABOLISM_HOME === 'string' ? process.env.DSH_METABOLISM_HOME.trim() : ''
  if (fromEnv.length > 0) return fromEnv
  const base = process.env.DSH_PROFILE_DIR || process.env.DSH_HOME || homedir()
  return 归档根(base)
}

/** 开关文件：跟茅房共用一个（代谢日志\开关.json），读不到就用默认（全关）。 */
function readSwitches(archiveRoot) {
  const candidates = []
  // 按配置的茅房目录算最稳：茅房隔壁就是 代谢日志
  if (typeof archiveRoot === 'string' && archiveRoot.trim().length > 0) {
    candidates.push(开关文件(archiveRoot))
  }
  const base = process.env.DSH_METABOLISM_HOME
  if (base !== undefined && base.length > 0) candidates.push(join(base, '..', '代谢日志', '开关.json'))
  if (process.env.DSH_PROFILE_DIR !== undefined) candidates.push(join(process.env.DSH_PROFILE_DIR, '代谢日志', '开关.json'))
  for (const file of candidates) {
    try {
      const parsed = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
      if (parsed !== null && typeof parsed === 'object') return parsed
    } catch {
      // 下一个
    }
  }
  return {}
}

function resolveConfig(config) {
  const source = config !== null && typeof config === 'object' ? config : {}
  const root = typeof source.archiveRoot === 'string' && source.archiveRoot.trim().length > 0
    ? source.archiveRoot.trim()
    : defaultArchiveRoot()
  return { enabled: source.enabled !== false, archiveRoot: root }
}

/** 从事件里取正文（只取 text 块）。 */
function textOf(event) {
  const blocks = event?.data?.message?.content ?? event?.data?.content
  if (!Array.isArray(blocks)) return null
  const joined = blocks.filter((b) => b?.type === 'text').map((b) => String(b.text ?? '')).join(' ').trim()
  return joined.length > 0 ? joined : null
}

/** 系统注入类文本，跳过。 */
function isInjected(text) {
  if (typeof text !== 'string' || text.length === 0) return true
  const head = text.slice(0, 60)
  return /^<engram_profile|^<骨架|^<时间线|^【|^Time sampled|^<path>|^<recalled-context|^Current runtime context|^The following information describes|^This is an automatically generated checkpoint/.test(head)
}

/** 找这次压缩的摘要事件（跟茅房同源）。 */
function findSummary(session, endEvent) {
  const id = String(endEvent?.data?.compactionId ?? '')
  if (id === '') return undefined
  const nodes = session?.surface?.nodes ?? []
  for (let index = nodes.length - 1; index >= 0; index -= 1) {
    const event = session.eventAt(nodes[index])
    if (event?.type === 'compaction/summary' && String(event.data?.compactionId) === id) return event
  }
  return undefined
}

export function apply(ctx, config) {
  const options = resolveConfig(config)
  const log = (level, message) => {
    const logger = ctx.logger
    if (logger && typeof logger[level] === 'function') logger[level](message)
    // 同时写一份到文件，方便排查（ctx.logger 有时看不到）
    try {
      const 根 = String(options.archiveRoot ?? '')
      if (根 === '') return
      const line = `[${new Date().toISOString()}] ${level} ${message}\n`
      appendFileSync(join(日志目录(根), 'study.log'), line, 'utf8')
    } catch { /* 写不了就算了 */ }
  }
  const seen = globalThis[Symbol.for('dsh-study.seen')] ??= new Set()

  // 每轮：人格水合。真正的注入挪到 pre-step 里 await 完，保证在模型开口之前。
  // 之前放在 user/message 的 setTimeout 里，flash 判断要 2-4 秒，注入老是落在回复之后。
  const pendingHydrate = new Map()
  const lastClockKey = new Map()

  ctx.on('agent/pre-step', async ({ agent }, next) => {
    if (!options.enabled) return next()
    const session = agent?.session
    const key = String(session?.id ?? '')
    if (key === '') return next()
    // 时钟（2026-11-28）：每小时注一次「现在几点」，防把上午当晚上、把昨天说成前天。
    try {
      const now = new Date()
      const pad2 = (v) => String(v).padStart(2, '0')
      const clockKey = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())} ${pad2(now.getHours())}`
      if (lastClockKey.get(key) !== clockKey) {
        lastClockKey.set(key, clockKey)
        const week = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()]
        session.append('user/message', {
          id: randomUUID(), role: 'user',
          content: [{ type: 'text', text: `【现在】${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())} 周${week} ${pad2(now.getHours())}:${pad2(now.getMinutes())}（这是此刻的真实时间，别猜）` }],
          source: { kind: 'clock-inject' },
        }, { surfaceOp: 'append' })
      }
    } catch (error) {
      log('warn', `[书房] 时钟注入失败：${error?.message ?? error}`)
    }
    if (pendingHydrate.get(key) !== true) return next()
    pendingHydrate.set(key, false)
    try {
      const m = readSwitches(options.archiveRoot)
      if (m.personaHydrate === true && m.personaHydrateDryRun !== true) {
        // 水合判断：用 flash，走 tool calling 拿结构化结果（收不到就退回文本；空返回重试一次）
        const judge = async (system, user) => {
          const header = typeof session?.requestHeader === 'function' ? session.requestHeader() : undefined
          const config = header?.config
          const provider = m.summaryProvider || config?.provider
          const model = m.summaryModel || config?.model
          if (typeof log === 'function') log('info', `水合判断模型：${provider}/${model}`)
          if (provider === undefined || model === undefined) throw new Error('没有可用的模型配置')
          const attempt = async () => {
            let text = ''
            let toolArgs = ''
            const kinds = new Set()
            const request = {
              provider,
              model,
              messages: [
                { role: 'system', content: [{ type: 'text', text: system }] },
                { role: 'user', content: [{ type: 'text', text: user }] },
              ],
              tools: [{
                name: 'report',
                description: '把判断结果结构化报出来。必须调用这个工具，把编号填进 used。',
                parameters: {
                  type: 'object',
                  properties: {
                    used: { type: 'array', items: { type: 'number' }, description: '用上/保留的编号列表，一个没有就空数组' },
                    drill: { type: 'number', description: '要下钻原文的候选编号，不用就 -1' },
                  },
                  required: ['used'],
                },
              }],
              maxTokens: 2000,
              sessionId: session?.id,
              purpose: 'persona-hydrate-judge',
            }
            const stream = ctx.llm.stream(request)
            for await (const chunk of stream) {
              if (chunk?.type) kinds.add(chunk.type)
              if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') text += chunk.text
              else if (chunk?.type === 'tool-call-delta' && typeof chunk.argumentsDelta === 'string') toolArgs += chunk.argumentsDelta
              else if (chunk?.type === 'tool-call' && typeof chunk.arguments === 'string') toolArgs = chunk.arguments
            }
            return { text, toolArgs, kinds: [...kinds] }
          }
          let r = await attempt()
          if (r.toolArgs === '' && r.text.trim() === '') {
            if (typeof log === 'function') log('warn', `水合判断：空返回（chunk 类型 ${r.kinds.join(',') || '无'}），重试一次`)
            r = await attempt()
          }
          if (r.toolArgs !== '') {
            if (typeof log === 'function') log('info', `水合判断：收到工具参数 ${r.toolArgs.slice(0, 80)}`)
            return r.toolArgs
          }
          if (typeof log === 'function') log('warn', `水合判断：没收到工具参数，退回文本（${r.text.slice(0, 40)}｜chunk 类型 ${r.kinds.join(',') || '无'}）`)
          return r.text
        }
        // 超时放宽（2026-12-05）：向量首次加载慢，12 秒常常不够，日志里连着两次「水合超时」就是它。
        const 超时毫秒 = Math.max(5000, Number(options?.hydrateTimeoutMs) || 25000)
        const ph = await Promise.race([
          hydratePersona(session, { ...m, archiveRoot: options.archiveRoot }, log, judge),
          new Promise((resolve) => setTimeout(() => { log('warn', '[书房] 水合超时（' + Math.round(超时毫秒 / 1000) + 's），跳过注入'); resolve(null) }, 超时毫秒)),
        ])
        if (typeof ph === 'string' && ph !== '') {
          session.append('user/message', {
            id: randomUUID(), role: 'user',
            content: [{ type: 'text', text: ph }],
            source: { kind: 'persona-hydrate-inject' },
          }, { surfaceOp: 'append' })
        }
      }
    } catch (error) {
      log('warn', `[书房] 水合失败：${error?.message ?? error}`)
    }
    return next()
  })

  // 消息进来就：先做开头注入（每会话一次）→ 再水合。
  // 必须在系统消息之后再写：宿主规定 system/message 必须是第一个，抢在前面写会把会话写坏。
  ctx.on('session/event', (session, event) => {
    if (!options.enabled) return
    if (event?.type === 'user/message') {
      const src = String(event?.data?.source?.kind ?? '')
      if (!src.includes('inject')) {
        const m = readSwitches(options.archiveRoot)
        // 标记「这轮该水合」，真正的注入在 pre-step 里 await 完再做
        pendingHydrate.set(String(session.id ?? ''), true)
        // 开头注入：等真实用户消息落地以后再 append，保证它在系统消息后面
        if (m.personaBoot !== false && m.personaBootDryRun !== true) {
          setTimeout(() => {
            try {
              const boot = personaBoot(session, { ...m, archiveRoot: options.archiveRoot }, log)
              if (typeof boot === 'string' && boot !== '') {
                session.append('user/message', {
                  id: randomUUID(), role: 'user',
                  content: [{ type: 'text', text: boot }],
                  source: { kind: 'persona-boot-inject' },
                }, { surfaceOp: 'append' })
              }
            } catch (error) {
              log('warn', `[书房] 开头注入失败：${error?.message ?? error}`)
            }
          }, 10)
        }
      }
    }
  })

  // 压缩落地后：随压蒸 + 权重 + 相处卡 + 关系史
  ctx.on('session/event', (session, event) => {
    if (!options.enabled) return
    // 直接听 compaction/summary：它自带 shadowedSeqs。
    // 不要等 compaction/end 再回表层找摘要——压完那条常常已经不在 surface 里，找不到就整条链哑火。
    if (event?.type !== 'compaction/summary') return
    const id = String(event.data?.compactionId ?? '')
    if (id === '') return
    if (seen.has(id)) return
    seen.add(id)

    const m = readSwitches(options.archiveRoot)
    if (m.personaDistill === false) return
    const seqs = Array.isArray(event.data?.shadowedSeqs) ? event.data.shadowedSeqs : []
    const texts = []
    const times = []
    let used = 0
    for (const seq of seqs) {
      const shadowed = session.eventAt(seq)
      if (shadowed === undefined) continue
      const text = textOf(shadowed)
      if (text === null || isInjected(text)) continue
      if (used + text.length > 6000) break
      used += text.length
      texts.push(text.slice(0, 500))
      const t = Number(shadowed.time)
      if (Number.isFinite(t) && t > 0) times.push(t)
    }
    if (texts.length === 0) return
    // 真实日期（2026-11-28）：这批原文里最早那天，不是压缩日；随压蒸写判断/关系时带上
    const pad2 = (v) => String(v).padStart(2, '0')
    const dayOfMs = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}` }
    const batchDate = times.length > 0 ? dayOfMs(Math.min(...times)) : ''

    const source = `${m.day ?? ''} seq ${event.data?.shadowedRange?.start ?? ''}-${event.data?.shadowedRange?.end ?? ''}`
    const picker = async (system, user) => {
      const header = typeof session?.requestHeader === 'function' ? session.requestHeader() : undefined
      const config = header?.config
      const provider = m.summaryProvider || config?.provider
      const model = m.summaryModel || config?.model
      if (provider === undefined || model === undefined) throw new Error('没有可用的模型配置')
      const parts = []
      const request = {
        provider,
        model,
        messages: [
          { role: 'system', content: [{ type: 'text', text: system }] },
          { role: 'user', content: [{ type: 'text', text: user }] },
        ],
        maxTokens: 4000,
        sessionId: session?.id,
        purpose: 'persona-distill',
      }
      const stream = ctx.llm.stream(request)
      for await (const chunk of stream) {
        if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') parts.push(chunk.text)
      }
      return parts.join('')
    }

    void extractJudgments(texts, picker, log, options.archiveRoot)
      .then(async (entries) => {
        if (entries.length > 0) {
          const n = appendJudgments(options.archiveRoot, entries.map((e) => ({ ...e, date: batchDate })), source)
          log('info', `[书房] 随压蒸：${n} 条判断`)
          // 推翻检测：新判断若推翻同主题旧判断，旧的退役（随后 recalc 会把它的权重归 0）
          try {
            const retired = await supersedeConflicts(options.archiveRoot, entries, picker, log)
            if (retired > 0) log('info', `[书房] 推翻：${retired} 条旧判断退役`)
          } catch (error) {
            log('warn', `[书房] 推翻检测失败：${error?.message ?? error}`)
          }
        }
        try { recalcWeights(options.archiveRoot, log) } catch (error) {
          log('warn', `[书房] 权重重算失败：${error?.message ?? error}`)
        }
        // 人格链的后台蒸馏（2026-12-22 用户定：掐掉）。
        // 相处.md / 我.md / 签名.txt 以后由主脑自己在心跳里写——它在场写出来的那份才是它自己的，
        // 旁观者蒸出来的是从文字里推出来的，不是它的判断。要开这个后台，
        // 在 家\记忆\代谢日志\开关.json 里写 { "personaChainDistill": true }。
        if (m.personaChainDistill === true) {
          void checkAndRePersona(options.archiveRoot, picker, log, { every: m.personaEvery }).catch(() => {})
        }
        void extractRelationship(texts, picker, log, options.archiveRoot)
          .then((rels) => { if (rels.length > 0) appendRelationship(options.archiveRoot, rels.map((r) => ({ ...r, date: batchDate })), source, 'candidate') })
          .catch(() => {})
        // 关系卡（M状态 + 关系）改用摘要那档 flash（2026-11-29 改：原来用会话 pro，太烧钱）
        const cardPicker = async (system, user) => {
          const header = typeof session?.requestHeader === 'function' ? session.requestHeader() : undefined
          const config = header?.config
          const provider = m.summaryProvider || config?.provider
          const model = m.summaryModel || config?.model
          if (provider === undefined || model === undefined) throw new Error('没有可用的模型配置')
          const parts = []
          const request = {
            provider,
            model,
            messages: [
              { role: 'system', content: [{ type: 'text', text: system }] },
              { role: 'user', content: [{ type: 'text', text: user }] },
            ],
            maxTokens: 4000,
            sessionId: session?.id,
            purpose: 'relation-card',
          }
          const stream = ctx.llm.stream(request)
          for await (const chunk of stream) {
            if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') parts.push(chunk.text)
          }
          return parts.join('')
        }
        void maybeDistillRelationCards(options.archiveRoot, cardPicker, log)
      })
      .catch((error) => log('warn', `[书房] 随压蒸失败：${error?.message ?? error}`))
  })

  log('info', `[书房] 已加载：archiveRoot=${options.archiveRoot}`)
}
