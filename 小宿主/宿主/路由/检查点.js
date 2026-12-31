// 宿主 · 路由 · 检查点（2026-12-27）
// 页面和主脑确认框共用：列点、看详情、手动打点、预览退回、确认退回。
import {
  列点, 取点, 手动打点, 预览退, 确认退, 答检查点询问, 看状态, 清旧, 试算关键, 改清单,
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

// 错误分类（2026-12-31）：按错误自带的 code 分，不再靠猜消息里的字。
// 以前用一条正则扫「又变了/令牌/过期/不同/变化」，凡沾这几个字的都映射 409——
// 「不同」「变化」太泛，正常的路径不对之类的错误也被报成冲突，语义不准。
// 核心层现在给冲突类错误带 code: 'conflict'；这里只认 code，认不出就按 400 算。
function 报错(e) {
  const m = String(e?.message ?? e)
  const 码 = String(e?.code ?? '')
  if (码 === 'conflict') return { code: 409, error: m }
  if (码 === 'notfound') return { code: 404, error: m }
  return { code: 400, error: m }
}

// 退回没全部完成时给调用方的人话：说清成了几项、败了几项、败在哪几个文件。
function 退回未成话(r) {
  if (r?.cancelled === true) return '已取消，文件一点没动'
  const 败 = Array.isArray(r?.failures) ? r.failures : []
  const 头 = String(r?.message ?? '退回没有全部完成')
  if (败.length === 0) return 头
  const 明细 = 败.slice(0, 3).map((f) => {
    const 名 = String(f?.path ?? '').split(/[\\/]/).pop() || String(f?.path ?? '')
    return `${名}：${String(f?.error ?? '未知原因')}`
  })
  const 尾 = 败.length > 3 ? `；另有 ${败.length - 3} 项失败` : ''
  return `${头}（${明细.join('；')}${尾}）`
}

export function 注册检查点(表, 依赖) {
  const { readBody, 取轮状态 } = 依赖
  // 模块级的这些函数走全局单例（宿主启动时设好）。测试或别的根可以传自己的检查点实例进来，
  // 不传就照旧用单例——并行跑测试时几个文件会互相抢那个单例，令牌表就认错了。
  // 2026-12-31：以前只有 确认退 能替换（那是为了测「部分失败」那条路）。
  // 现在整套都能换：依赖.检查点 给一份实例，路由全走它——这样其余分支（列点、打点、预览、
  // 清理）也都能在测试里真跑一遍，不用去抢全局单例。
  const 实例 = 依赖.检查点 ?? null
  const 退确认 = 依赖.确认退 ?? 实例?.确认退 ?? 确认退
  const 列点用 = 实例?.列点 ?? 列点
  const 取点用 = 实例?.取点 ?? 取点
  const 手动用 = 实例?.手动打点 ?? 手动打点
  const 预览用 = 实例?.预览退 ?? 预览退
  const 答询问用 = 实例?.答检查点询问 ?? 答检查点询问
  const 状态用 = 实例?.看状态 ?? 看状态
  const 清理用 = 实例?.清旧 ?? 清旧
  const 试算用 = 实例?.试算关键 ?? 试算关键
  const 改清单用 = 实例?.改清单 ?? 改清单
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
      let 全 = await 列点用()
      // 检查点是宿主级文件安全网：留多久由「保留份数 / 保留天数」说了算，不绑会话。
      // 2026-12-31：宿主会话号按天生成（kernel-YYYY-MM-DD），默认按会话筛会让昨天的点第二天「消失」。
      // 所以只有显式要求（仅本会话=1）才筛；页面和顶部浮层都拿全部，消息小签自己在前端按会话筛。
      if (仅本会话 && 会话 !== '') 全 = 全.filter((p) => p.session === 会话 || p.session === '')
      if (['auto', 'manual', 'safety', 'cmd'].includes(类)) 全 = 全.filter((p) => p.kind === 类)
      const 态 = await 状态用()
      回(res, 200, { ok: true, points: 全.slice(0, 限).map(摘要点), total: 全.length, bytes: 态.对象字节, limits: 态.配置, enabled: 态.开 })
    } catch (e) { 回(res, 500, { ok: false, error: String(e?.message ?? e) }) }
  })

  表.登记('/checkpoints/item', async (req, res, url0) => {
    try {
      const url = url0 ?? new URL(req.url ?? '/', 'http://127.0.0.1')
      const id = String(url.searchParams.get('id') ?? '').trim()
      if (id === '') return 回(res, 400, { ok: false, error: '缺 id' })
      const 点 = await 取点用(id)
      回(res, 200, { ok: true, point: 点 })
    } catch (e) { const x = 报错(e); 回(res, x.code, { ok: false, error: x.error }) }
  })

  表.登记('/checkpoints/status', async (req, res) => {
    try {
      const 态 = await 状态用()
      回(res, 200, { ok: true, ...态, busy: 忙() })
    } catch (e) { 回(res, 500, { ok: false, error: String(e?.message ?? e) }) }
  })

  表.登记('/checkpoints/create', async (req, res) => {
    if (req.method !== 'POST') return 回(res, 405, { ok: false, error: '用 POST' })
    if (忙()) return 回(res, 409, { ok: false, error: '现在有一轮在跑，等它停下再打点' })
    try {
      const b = await readBody(req)
      const r = await 手动用({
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
      const 态 = await 状态用()
      const 明确 = b?.forceExternal === true || b?.强制外部覆盖 === true || b?.forceExternal === false || b?.强制外部覆盖 === false
      const 强制 = b?.forceExternal === true || b?.强制外部覆盖 === true ||
        (!明确 && 态.配置?.强制覆盖外部改动默认 === true)
      const r = await 预览用(String(b?.id ?? ''), { 强制外部覆盖: 强制 })
      回(res, 200, r)
    } catch (e) { const x = 报错(e); 回(res, x.code, { ok: false, error: x.error }) }
  })

  表.登记('/checkpoints/restore', async (req, res) => {
    if (req.method !== 'POST') return 回(res, 405, { ok: false, error: '用 POST' })
    if (忙()) return 回(res, 409, { ok: false, error: '现在有一轮在跑，等它停下再退回' })
    try {
      const b = await readBody(req)
      const r = await 退确认(String(b?.token ?? ''), {
        同意: true, 强制: b?.forceExternal === true || b?.强制外部覆盖 === true || b?.强制 === true, 来源: 'ui',
      })
      // 2026-12-31：顶层 ok 跟真实结果走。退回是逐项的——十项成九项也是没退完；
      // 以前这里恒回 ok:true，任何按契约判断成败的调用方（脚本、未来的自动化）都会把「部分失败」读成成功。
      // 仍回 200：退回确实执行过了，这是一份业务结果，不是服务器错误；
      // 明细留在 result 里给界面逐条列，error 给一句人话。
      const 成 = r?.ok !== false
      回(res, 200, { ok: 成, result: r, ...(成 ? {} : { error: 退回未成话(r) }) })
    } catch (e) { const x = 报错(e); 回(res, x.code, { ok: false, error: x.error }) }
  })

  表.登记('/checkpoints/decide', async (req, res) => {
    if (req.method !== 'POST') return 回(res, 405, { ok: false, error: '用 POST' })
    try {
      const b = await readBody(req)
      const 成了 = 答询问用(String(b?.token ?? b?.令牌 ?? ''), b?.agree === true || b?.同意 === true)
      if (!成了) return 回(res, 404, { ok: false, error: '确认已经过期或已经答过' })
      回(res, 200, { ok: true })
    } catch (e) { 回(res, 400, { ok: false, error: String(e?.message ?? e) }) }
  })

  // 关键文件清单（2026-12-31）：两条路——一条只试算（不写），一条改写。
  // 白名单最大的坑是写错了还默默不保护，所以先试算：这条图样到底认到几个文件，当场说清。
  function 取清单们(b) {
    const 们 = Array.isArray(b?.关键文件) ? b.关键文件 : (Array.isArray(b?.patterns) ? b.patterns : [])
    return 们
  }
  表.登记('/checkpoints/whitelist/check', async (req, res) => {
    if (req.method !== 'POST') return 回(res, 405, { ok: false, error: '用 POST' })
    try {
      const b = await readBody(req)
      const 试算 = await 试算用({ 模式们: 取清单们(b) })
      回(res, 200, { ok: true, 试算 })
    } catch (e) { 回(res, 400, { ok: false, error: String(e?.message ?? e) }) }
  })
  表.登记('/checkpoints/whitelist', async (req, res) => {
    if (req.method !== 'POST') return 回(res, 405, { ok: false, error: '用 POST' })
    try {
      const b = await readBody(req)
      const r = await 改清单用({ 清单: 取清单们(b) })
      回(res, 200, { ok: true, 清单: r.清单, 试算: r.试算, 跳过: r.跳过 ?? [] })
    } catch (e) { const x = 报错(e); 回(res, x.code, { ok: false, error: x.error }) }
  })

  表.登记('/checkpoints/cleanup', async (req, res) => {
    if (req.method !== 'POST') return 回(res, 405, { ok: false, error: '用 POST' })
    try { 回(res, 200, { ok: true, ...(await 清理用()) }) } catch (e) { 回(res, 500, { ok: false, error: String(e?.message ?? e) }) }
  })
}
