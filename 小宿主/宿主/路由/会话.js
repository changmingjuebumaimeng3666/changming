// 宿主 · 路由 · 会话（2026-12-04 从 server.js 抽出来）
// 列会话、看历史、新建/切换/改名/归档/删。只调账本模块，不直接碰根。
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { 投影历史 } from '../历史投影.js'
import { 最近说的 } from '../最近说的.js'
import { 静默 } from '../../../程序/核心/日志.js'
import { 取压缩态 } from '../../../程序/核心/压缩.js'

export function 注册会话(表, 依赖) {
  const { SESSIONS, 取当前号, 读会话元, 写会话元, 取会话, dayStr, 开会话, readBody, 存账本, 取轮状态 } = 依赖
  const 轮中 = () => 取轮状态?.()?.有轮在跑 === true
  const 拒轮中 = (res) => {
    res.writeHead(409, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: false, 错误: '上一轮还在跑，等它收尾再动会话' }))
  }

  表.登记('/sessions', async (req, res) => {
    const 出 = []
    const 当前号 = 取当前号()
    try {
      for (const 名 of readdirSync(SESSIONS)) {
        if (!名.endsWith('.jsonl')) continue
        const 号 = 名.slice(0, -6)
        const 全 = join(SESSIONS, 名)
        let 标题 = ''
        let 条 = 0
        try {
          const 行们 = readFileSync(全, 'utf8').split('\n')
          for (const l of 行们) {
            const s = l.trim()
            if (s === '') continue
            条 += 1
            if (标题 === '') {
              try {
                const e = JSON.parse(s)
                if (e.type === 'user/message') {
                  标题 = (e.data?.message?.content ?? e.data?.content ?? []).map((b) => b?.text ?? '').join('').slice(0, 40)
                }
              } catch (e) { 静默(e, '会话') }
            }
          }
        } catch (e) { 静默(e, '会话') }
        let 改 = 0
        try { 改 = statSync(全).mtimeMs } catch (e) { 静默(e, '会话') }
        const 元 = 读会话元(SESSIONS)[号] ?? {}
        出.push({
          号,
          标题: String(元.标题 ?? '') || 标题 || '（空会话）',
          自起标题: String(元.标题 ?? ''),
          条,
          改,
          归档: 元.归档 === true,
          当前: 号 === 当前号,
        })
      }
    } catch (e) { 静默(e, '会话') }
    出.sort((a, b) => (a.归档 === b.归档 ? b.改 - a.改 : a.归档 ? 1 : -1))
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ 会话们: 出, 当前号 }))
  })
  表.登记('/history', async (req, res) => {
    const 会话 = 取会话()
    const 果 = 投影历史(会话, dayStr)
    let 压缩态 = null
    try { 压缩态 = 取压缩态(会话) } catch (e) { 静默(e, '会话') }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ...果, 压缩态 }))
  })
  表.登记('/recent-sayings', async (req, res) => {
    // 右栏「最近说过」（2026-12-13）：真·对话记录，带时间戳，界面自己算「几分钟前」。
    // 以前那块读记忆时间线，停在 12-07 不动，看着像死的。
    try {
      const 会话 = 取会话()
      const 条 = 最近说的(会话, 3)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 条 }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })
  表.登记('/new', async (req, res) => {
    if (轮中()) { 拒轮中(res); return }
    const 号 = 'c-' + Date.now().toString(36)
    try {
      await 开会话(号)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 号 }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/switch', async (req, res) => {
    if (轮中()) { 拒轮中(res); return }
    const body = await readBody(req).catch(() => ({}))
    const 号 = String(body?.号 ?? '')
    if (号 === '' || 号.includes('..') || 号.includes('/') || 号.includes('\\')) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: '会话号不对' }))
      return
    }
    try {
      await 开会话(号)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 号 }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/rename', async (req, res) => {
    const body = await readBody(req).catch(() => ({}))
    const 号 = String(body?.号 ?? '')
    const 标题 = String(body?.标题 ?? '').slice(0, 60)
    if (号 === '') {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: '缺会话号' }))
      return
    }
    const 元 = 读会话元(SESSIONS)
    元[号] = { ...(元[号] ?? {}), 标题 }
    写会话元(SESSIONS, 元)
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true }))
  })

  表.登记('/archive', async (req, res) => {
    const body = await readBody(req).catch(() => ({}))
    const 号 = String(body?.号 ?? '')
    const 归档 = body?.归档 !== false
    if (号 === '') {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: '缺会话号' }))
      return
    }
    const 元 = 读会话元(SESSIONS)
    元[号] = { ...(元[号] ?? {}), 归档 }
    写会话元(SESSIONS, 元)
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true }))
  })
  表.登记('/edit', async (req, res) => {
    // 改任意一条：正文、思考都能改。改过的打标记，分得清原话和改过的话。
    if (轮中()) { 拒轮中(res); return }
    try {
      const body = await readBody(req).catch(() => ({}))
      const 会话 = 取会话()
      const seq = Number(body?.seq)
      const 原 = 会话.eventAt(seq)
      if (!原) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '没有这一条' }))
        return
      }
      if (原.type !== 'user/message' && 原.type !== 'assistant/message') {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '这条改不了' }))
        return
      }
      const 新数据 = JSON.parse(JSON.stringify(原.data ?? {}))
      新数据.改写 = { 原: 原.type, 时: Date.now() }
      const 改了 = []
      if (typeof body?.文本 === 'string') {
        新数据.message = 新数据.message ?? {}
        新数据.message.content = [{ type: 'text', text: body.文本 }]
        改了.push('正文')
      }
      if (typeof body?.思考 === 'string') {
        新数据.reasoning = body.思考
        改了.push('思考')
      }
      if (改了.length === 0) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '没给要改成什么' }))
        return
      }
      会话.append(原.type, 新数据, { surfaceOp: { op: 'replace', startSeq: seq, endSeq: seq } })
      存账本(会话)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 改了什么: 改了 }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/drop', async (req, res) => {
    // 从表层里删掉某条（或从这里到结尾）：账本不动，回放还在。
    if (轮中()) { 拒轮中(res); return }
    try {
      const body = await readBody(req).catch(() => ({}))
      const 会话 = 取会话()
      const seq = Number(body?.seq)
      if (!Number.isFinite(seq)) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '缺 seq' }))
        return
      }
      const 节点 = 会话.surface.nodes
      const 位 = 节点.indexOf(seq)
      if (位 < 0) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '这条不在表层里' }))
        return
      }
      const 给 = Array.isArray(body?.seqs) && body.seqs.length > 0 ? body.seqs.map(Number) : null
      const 删 = body?.到结尾 === true ? 节点.slice(位) : (给 ?? [seq])
      会话.append('删除/记录', { 删了: 删, 到结尾: body?.到结尾 === true }, { surfaceOp: { op: 'drop', seqs: 删 } })
      存账本(会话)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 删了: 删.length, 表层: 会话.surface.nodes.length }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })
}
