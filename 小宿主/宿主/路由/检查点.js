// 宿主 · 路由 · 检查点（2026-12-27）
// 页面和主脑确认框共用：列点、看详情、手动打点、预览退回、确认退回。
import {
  列点, 取点, 手动打点, 预览退, 确认退, 答检查点询问, 看状态, 清旧,
} from '../../../程序/核心/检查点.js'
import { 静默 } from '../../../程序/核心/日志.js'

function 回(res, code, obj) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(obj))
}

function 摘要点(p) {
  const 跳 = Array.isArray(p.skipped) ? p.skipped : []
  const entries = Array.isArray(p.entries) ? p.entries : []
  return {
    id: p.id, seq: p.seq, kind: p.kind, title: p.title, createdAt: p.createdAt,
    session: p.session ?? '', anchorSeq: p.anchorSeq ?? null,
    fileCount: p.summary?.fileCount ?? entries.length,
    newCount: p.summary?.newCount ?? 0,
    totalBytes: p.summary?.totalBytes ?? 0,
    complete: p.complete !== false, trigger: p.trigger ?? '',
    skippedCount: 跳.length, restoreOf: p.restoreOf ?? null,
  }
}

function 报错(e) {
  const m = String(e?.message ?? e)
  const 冲 = /又变了|令牌|过期|已经用过|冲突|在跑|等它停|带强制|不同|变化/.test(m)
  return { code: 冲 ? 409 : 400, error: m }
}

export function 注册检查点(表, 依赖) {
  const { readBody, 取轮状态 } = 依赖
  const 忙 = () => {
    try { return 取轮状态?.()?.有轮在跑 === true } catch (e) { return false }
  }

  表.登记('/checkpoints/list', async (req, res, url0) => {
    try {
      const url = url0 ?? new URL(req.url ?? '/', 'http://127.0.0.1')
      const 会话 = String(url.searchParams.get('session') ?? '').trim()
      const 仅本会话 = url.searchParams.get('仅本会话') === '1'
      const 类 = String(url.searchParams.get('kind') ?? '').trim()
      const 限 = Math.max(1, Math.min(200, Number(url.searchParams.get('limit')) || 50))
      let 全 = await 列点()
      // 检查点是宿主级文件安全网：留多久由「保留份数 / 保留天数」说了算，不绑会话。
      // 2026-12-31：宿主会话号按天生成（kernel-YYYY-MM-DD），默认按会话筛会让昨天的点第二天「消失」。
      // 所以只有显式要求（仅本会话=1）才筛；页面和顶部浮层都拿全部，消息小签自己在前端按会话筛。
      if (仅本会话 && 会话 !== '') 全 = 全.filter((p) => p.session === 会话 || p.session === '')
      if (['auto', 'manual', 'safety'].includes(类)) 全 = 全.filter((p) => p.kind === 类)
      const 态 = await 看状态()
      回(res, 200, { ok: true, points: 全.slice(0, 限).map(摘要点), total: 全.length, bytes: 态.对象字节, limits: 态.配置, enabled: 态.开 })
    } catch (e) { 回(res, 500, { ok: false, error: String(e?.message ?? e) }) }
  })

  表.登记('/checkpoints/item', async (req, res, url0) => {
    try {
      const url = url0 ?? new URL(req.url ?? '/', 'http://127.0.0.1')
      const id = String(url.searchParams.get('id') ?? '').trim()
      if (id === '') return 回(res, 400, { ok: false, error: '缺 id' })
      const 点 = await 取点(id)
      回(res, 200, { ok: true, point: 点 })
    } catch (e) { const x = 报错(e); 回(res, x.code, { ok: false, error: x.error }) }
  })

  表.登记('/checkpoints/status', async (req, res) => {
    try {
      const 态 = await 看状态()
      回(res, 200, { ok: true, ...态, busy: 忙() })
    } catch (e) { 回(res, 500, { ok: false, error: String(e?.message ?? e) }) }
  })

  表.登记('/checkpoints/create', async (req, res) => {
    if (req.method !== 'POST') return 回(res, 405, { ok: false, error: '用 POST' })
    if (忙()) return 回(res, 409, { ok: false, error: '现在有一轮在跑，等它停下再打点' })
    try {
      const b = await readBody(req)
      const r = await 手动打点({
        名称: String(b?.name ?? b?.名称 ?? ''), 路径们: Array.isArray(b?.paths) ? b.paths : [],
        来源: 'ui', 会话号: String(b?.session ?? b?.会话号 ?? ''), 锚seq: b?.anchorSeq ?? null,
      })
      回(res, 200, { ok: true, point: 摘要点(r), skipped: r.skipped ?? [] })
    } catch (e) { 回(res, 400, { ok: false, error: String(e?.message ?? e) }) }
  })

  表.登记('/checkpoints/preview', async (req, res) => {
    if (req.method !== 'POST') return 回(res, 405, { ok: false, error: '用 POST' })
    if (忙()) return 回(res, 409, { ok: false, error: '现在有一轮在跑，等它停下再退回' })
    try {
      const b = await readBody(req)
      const 态 = await 看状态()
      const 明确 = b?.forceExternal === true || b?.强制外部覆盖 === true || b?.forceExternal === false || b?.强制外部覆盖 === false
      const 强制 = b?.forceExternal === true || b?.强制外部覆盖 === true ||
        (!明确 && 态.配置?.强制覆盖外部改动默认 === true)
      const r = await 预览退(String(b?.id ?? ''), { 强制外部覆盖: 强制 })
      回(res, 200, r)
    } catch (e) { const x = 报错(e); 回(res, x.code, { ok: false, error: x.error }) }
  })

  表.登记('/checkpoints/restore', async (req, res) => {
    if (req.method !== 'POST') return 回(res, 405, { ok: false, error: '用 POST' })
    if (忙()) return 回(res, 409, { ok: false, error: '现在有一轮在跑，等它停下再退回' })
    try {
      const b = await readBody(req)
      const r = await 确认退(String(b?.token ?? ''), {
        同意: true, 强制: b?.forceExternal === true || b?.强制外部覆盖 === true || b?.强制 === true, 来源: 'ui',
      })
      回(res, 200, { ok: true, result: r })
    } catch (e) { const x = 报错(e); 回(res, x.code, { ok: false, error: x.error }) }
  })

  表.登记('/checkpoints/decide', async (req, res) => {
    if (req.method !== 'POST') return 回(res, 405, { ok: false, error: '用 POST' })
    try {
      const b = await readBody(req)
      const 成了 = 答检查点询问(String(b?.token ?? b?.令牌 ?? ''), b?.agree === true || b?.同意 === true)
      if (!成了) return 回(res, 404, { ok: false, error: '确认已经过期或已经答过' })
      回(res, 200, { ok: true })
    } catch (e) { 回(res, 400, { ok: false, error: String(e?.message ?? e) }) }
  })

  表.登记('/checkpoints/cleanup', async (req, res) => {
    if (req.method !== 'POST') return 回(res, 405, { ok: false, error: '用 POST' })
    try { 回(res, 200, { ok: true, ...(await 清旧()) }) } catch (e) { 回(res, 500, { ok: false, error: String(e?.message ?? e) }) }
  })
}
