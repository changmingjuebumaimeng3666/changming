// 宿主 · 路由 · 对话（2026-12-04 从 server.js 抽出来）
// 停止、答题、审批，以及聊天这一大块。
// 规矩：这一域不直接碰外部变量，所有状态都从依赖里取、往依赖里设。
import { resolve, join } from 'node:path'
import { existsSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { 开一轮, 关一轮 } from '../../../程序/核心/请求.js'
import { 在根内 } from '../../../程序/核心/路径范围.js'
import { 静默 } from '../../../程序/核心/日志.js'
import { 取压缩态 } from '../../../程序/核心/压缩.js'

// 附件只收「自己的地盘」里的（2026-12-11，第三方审计）：以前只判"存在且是文件"，
// 任何路径都能塞进上下文、绕过守门。桌面/下载/图片/文档保留，是给拖拽用的。
const 用户主 = homedir()
function 算附件根们(工作篮) {
  // 2026-12-11 晚：用户要能直接从任何本地盘拖文件进来，所以本机所有盘都放开。
  // 单机单人，这是他的取舍；要收紧就把下面的盘符去掉，只留前几个。
  const 盘们 = []
  for (const 字 of 'CDEFGHIJKLMNOPQRSTUVWXYZ') {
    try {
      if (existsSync(字 + ':\\')) 盘们.push(字 + ':\\')
    } catch (e) { 静默(e, '对话') }
  }
  return [
    工作篮,
    resolve(工作篮, '..'), // 项目根（家、程序、临时都在下面）
    join(用户主, 'Desktop'),
    join(用户主, 'Downloads'),
    join(用户主, 'Pictures'),
    join(用户主, 'Documents'),
    ...盘们,
  ]
}

export function 注册对话(表, 依赖) {
  const {
    取轮状态, 设叫停, 设轮在跑, 设本轮中断, 答问题, 答审批, readBody,
    工作篮, 设推送, 取根, 取会话, 取选项, 存账本,
    跑一轮, 干活, 调模型稳, 清配对, 判模型,
    取用量, 取上次提示, 设上次提示, 设最近注入, 设上次清单,
    算这一轮, 记一笔, 默认单价, 取真家根, 日志们,
  } = 依赖
  const { warn, info, 日志错 } = 日志们

  表.登记('/stop', async (req, res) => {
    const { 有轮在跑, 本轮中断 } = 取轮状态()
    if (!有轮在跑) {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 说明: '现在没有在跑的一轮，不用叫停' }))
      return
    }
    设叫停(true)
    // 2026-12-11 改：以前这里两秒后自己复位，跑工具的时候等于没叫停（工具一跑就是几十秒）。
    // 旗子留着，跑到这一轮结束才落；下一轮开头本来就会复位（/chat 里 设叫停(false)）。
    try { 本轮中断?.abort() } catch (e) { 静默(e, '对话') }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true, 说明: '这一轮松手了' }))
  })

  表.登记('/answer', async (req, res) => {
    try {
      const body = await readBody(req).catch(() => ({}))
      const id = String(body?.id ?? '')
      if (答问题(id, body?.答案) === false) {
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 说明: '这个问题已经答过或者过期了' }))
        return
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/approve', async (req, res) => {
    try {
      const body = await readBody(req).catch(() => ({}))
      const id = String(body?.id ?? '')
      if (答审批(id, body?.允许 === true) === false) {
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 说明: '这张待批已经过期或者答过' }))
        return
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 说明: body?.允许 === true ? '允许这一次' : '拒绝' }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/chat', async (req, res) => {
    // 2026-12-25：轮里每 1.5 秒把账本刷一次盘。
    // 以前账本一轮结束才写一次——卡住那一轮（宿主被重启、被崩掉）整段对话全丢。
    // 现在边跑边存，丢的最多一秒半。
    let 落盘钟 = null
    const 收落盘钟 = () => {
      if (落盘钟 === null) return
      try { clearInterval(落盘钟) } catch (e) { 静默(e, '对话') }
      落盘钟 = null
    }
    try {
      // 2026-12-11 单轮锁（第三方审计）：同一时刻只许一轮。两个页面并发会共用会话与账本。
      // 2026-12-11 补：卡死的锁要能自己开。工具挂着不收尾时，锁会一直不放，
      // 人就再也发不出话（今天踩过：409 一直来）。超过十分钟没收尾，强制放开并记一笔。
      const 轮状态 = 取轮状态?.() ?? {}
      if (轮状态.有轮在跑 === true) {
        const 多久 = Number(轮状态.开始于) > 0 ? Date.now() - Number(轮状态.开始于) : 0
        if (多久 > 10 * 60 * 1000) {
          warn('单轮锁：上一轮挂了 ' + Math.round(多久 / 60000) + ' 分钟没收尾，强制放开')
          设轮在跑(false)
        } else {
          const 秒 = Math.max(1, Math.round(多久 / 1000))
          res.writeHead(409, { 'content-type': 'application/json; charset=utf-8' })
          res.end(JSON.stringify({ ok: false, 错误: '上一轮还在收尾（第 ' + 秒 + ' 秒），等它落地再发；要是一直不走，点停止，再不行就重启' }))
          return
        }
      }
      // 先把锁占住、把取消信号挂上，再读请求体；读完再上锁会放两个同时到达的请求进来。
      设轮在跑(true)
      设叫停(false)
      const 本轮控制器 = new AbortController()
      设本轮中断?.(本轮控制器)
      const body = await readBody(req)
      const messages = Array.isArray(body.messages) ? body.messages : []
      const last = messages[messages.length - 1]
      const 你说 = last && last.role === 'user' ? String(last.content ?? '') : ''
      // 干活档位（2026-12-23）：'work' 走任务闭环（改文件必验证），否则走对话轮
      const mode = body?.mode === 'work' ? 'work' : 'chat'
      // 目标模式（2026-12-24）：独立第三档。mode 的取值一个不动（chat / work），
      // 只多认一个 目标 字段——现有字段和语义都不改，老页面照发老请求一样能用。
      const 目标 = body?.目标 === true
      // 拖进来的附件（2026-12-04 修）：Electron 给的是真实路径（可能在桌面）。
      // 2026-12-11 收口：只认地盘与桌面/下载/图片/文档，别的路径一律不收（审计 P1-1）。
      const 附件根们 = 算附件根们(工作篮)
      const 图片们 = (Array.isArray(body?.图片们) ? body.图片们 : [])
        .map((x) => String(x ?? ''))
        .filter((x) => x !== '')
        .filter((x) => {
          try {
            const 全 = resolve(x)
            if (!existsSync(全) || !statSync(全).isFile()) return false
            return 附件根们.some((根) => 在根内(全, 根))
          } catch { return false }
        })
        .slice(0, 6)

      res.writeHead(200, {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-cache',
        connection: 'keep-alive',
      })

      // 新的一轮（锁和取消信号已在读请求前进来了）
      开一轮('对话')
      const 推事件 = (obj) => {
        try { res.write('data: ' + JSON.stringify(obj) + '\n\n') } catch (e) { 静默(e, '对话') }
      }
      let 推过正文字数 = 0
      const 推 = (kind, delta) => {
        if (kind === 'text') 推过正文字数 += String(delta ?? '').length
        try {
          res.write(`data: ${JSON.stringify({ kind, delta })}\n\n`)
        } catch {
          // 写不出去就算了
        }
      }

      const 日志 = (lv, m) => {
        try {
          if (lv === 'warn') warn(String(m))
          else if (lv === 'error') 日志错(String(m))
          else info(String(m))
        } catch {
          console.log('[' + lv + '] ' + m)
        }
      }
      // 这一轮期间，工具可以往页面要点头
      设推送(推事件)
      const 用量前 = { ...取用量() }
      try { 取用量().末次提示 = 0 } catch (e) { 静默(e, '对话') }
      const 起钟 = Date.now()
      // 用户说话了：心跳让路，下次往后推
      try { 取根()?.heartbeat?.让路() } catch (e) { 静默(e, '对话') }
      const 会话 = 取会话()
      落盘钟 = setInterval(() => { try { 存账本(会话) } catch (e) { 静默(e, '对话') } }, 1500)
      // 实测提示得跟着这一轮走：开头用上次的真数决定修不修剪；主调用回来后
      // 末次提示已经是这一轮的新数，后置挂账必须认新数，不能拿压缩前的旧水位连挂两笔。
      const 取这轮实测 = () => {
        const 这轮真 = Number(取用量().末次提示) || 0
        return 这轮真 > 0 ? 这轮真 : Number(取上次提示()) || 0
      }
      const 选项这轮 = { ...取选项(), 存账本: () => 存账本(会话) }
      Object.defineProperty(选项这轮, '实测提示', { enumerable: true, get: 取这轮实测 })
      const 选项用 = 目标 ? { ...选项这轮, 子目标: true, 目标账本: true } : 选项这轮
      if (选项用 !== 选项这轮) Object.defineProperty(选项用, '实测提示', { enumerable: true, get: 取这轮实测 })
      const 结果 = await (mode === 'work' || 目标 ? 干活 : 跑一轮)(取根(), {
        该停: () => 取轮状态().叫停了 === true,
        你说,
        附件们: 图片们,
        // 2026-12-25：主对话的调用才许写 末次提示（水位真数）——判模型那些小调用不带这个开关。
        调模型: (msgs, tools) => 调模型稳(清配对(msgs), tools, 4000, (kind, delta) => 推(kind, delta), 本轮控制器.signal, { 记末次: true }),
        // 静默通道：压缩时主脑自己写摘要走这条，不往页面推流（摘要不是回复）。
        调模型静: (msgs, tools) => 调模型稳(清配对(msgs), tools, 8000, () => {}, 本轮控制器.signal),
        判模型,
        // 目标档：走子目标循环（拆计划 → 逐步打勾），并且把计划落进账本，刷新后还在。
        // 不传 目标账本 的话子目标模式照旧只给子代理用，主脑这条路不会开。
        选项: 选项用,
        log: 日志,
        通知: 推事件,
      })
      收落盘钟()
      存账本(会话)
      // 模型挂了或一个字没吐时，流里是空的，兜底话得补送
      if (推过正文字数 === 0 && String(结果?.回复 ?? '') !== '') {
        推('text', String(结果.回复))
      }
      // 这一轮要是压了，推一张卡出来
      try {
        const 压 = 结果?.压果
        const 态 = 取压缩态(会话)
        if (压 && typeof 压 === 'object' && 压.file) {
          推事件({ kind: 'compact', 成: true, 归档: String(压.file), 条: Number(压.count) || 0, token: Number(压.tokens) || 0, 压缩态: 态 })
        } else {
          推事件({ kind: 'compact', 阶段: '状态', 压缩态: 态 })
        }
      } catch (e) { 静默(e, '对话') }
      // 软线提醒
      try {
        const 表 = 会话.surfaceEvents()
        let 字数 = 0
        for (const e of 表) 字数 += (e.data?.message?.content ?? e.data?.content ?? []).reduce((a, b) => a + String(b?.text ?? '').length, 0)
        const 估 = Math.round(字数 / 1.6)
        const 软线 = Number(取选项().softTokens ?? 500000)
        if (估 >= 软线) {
          推事件({ kind: 'nudge', 估, 软线, 硬线: Number(取选项().thresholdTokens ?? 550000) })
        }
      } catch (e) { 静默(e, '对话') }
      // 这一轮注入了什么：名字和字数
      try {
        const 清单 = 结果?.提示清单 ?? []
        设最近注入(清单)
        设上次清单(Array.isArray(清单) ? 清单 : [])
        推事件({ kind: 'prompt', 清单 })
        会话.append('prompt/记录', { 清单 })
      } catch (e) {
        warn('提示清单记录失败：' + (e?.message ?? e))
      }
      // 这一轮花了多少、缓存命中多少、上下文多大
      try {
        const 用 = 取用量()
        const 提示 = 用.提示 - 用量前.提示
        const 完成 = 用.完成 - 用量前.完成
        const 命中 = 用.命中 - 用量前.命中
        const 毫秒 = Date.now() - 起钟
        try {
          const 这轮 = 算这一轮({ 提示, 完成, 缓存命中率: 提示 === 0 ? 0 : Math.round((命中 / 提示) * 100) })
          记一笔(取真家根(), { 元: 这轮.元, 轮: 会话.allEvents().filter((e) => e.type === 'user/message').length })
        } catch (e) {
          warn('花费记账失败：' + (e?.message ?? e))
        }
        let 上下文 = Number(用.末次提示) > 0 ? Number(用.末次提示) : 0
        if (上下文 === 0) {
          for (const e of 会话.surfaceEvents()) 上下文 += Math.ceil(String((e.data?.message?.content ?? []).map((b) => b?.text ?? '').join('')).length / 1.6)
        }
        try {
          会话.append('usage/记录', {
            提示, 完成, 命中, 毫秒, 上下文,
            记下提示: 设上次提示(Number(上下文) || 取上次提示()),
            轮: 会话.allEvents().filter((e) => e.type === 'user/message').length,
          })
        } catch (e) {
          warn('用量记录失败：' + (e?.message ?? e))
        }
        推事件({
          kind: 'usage',
          提示, 完成, 命中,
          缓存命中率: 提示 > 0 ? Math.round((命中 / 提示) * 100) : 0,
          速度: 完成 > 0 && 毫秒 > 0 ? Math.round((完成 / 毫秒) * 1000) : 0,
          上下文,
          轮: 会话.allEvents().filter((e) => e.type === 'user/message').length,
          毫秒,
        })
      } catch (e) { 静默(e, '对话') }

      // 提示清单和用量是上面那次存账本之后才 append 的，这里再存一次，别等下一轮（2026-12-12）
      try { 存账本(会话) } catch (e) { 静默(e, '对话') }

      设推送(null)
      设轮在跑(false)
      设本轮中断?.(null)
      关一轮()
      res.write('data: [DONE]\n\n')
      res.end()
    } catch (error) {
      console.error('[chat] ' + (error?.message ?? error) + '\n' + (error?.stack ?? ''))
      收落盘钟()
      // 这一轮崩了，也别把已经发生的事丢了：先把账本存下去（2026-12-12）。
      // 以前这里直接回错误页，用户那句话和已经跑完的工具结果就只留在内存里。
      try { 存账本?.(取会话()) } catch (e) { 静默(e, '对话') }
      设推送(null)
      设轮在跑(false)
      设本轮中断?.(null)
      关一轮()
      if (!res.headersSent) {
        res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ error: String(error?.message ?? error) }))
      } else {
        res.write(`data: ${JSON.stringify({ kind: 'error', delta: String(error?.message ?? error) })}\n\n`)
        res.end()
      }
    }
  })
}
