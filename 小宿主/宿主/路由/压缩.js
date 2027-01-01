import { 静默 } from '../../../程序/核心/日志.js'
import { 装配 } from '../../../程序/核心/提示词.js'
import { 造稳定段 } from '../../../程序/核心/装配.js'
import { 取压缩态 } from '../../../程序/核心/压缩.js'
import { 造主脑审摘要 } from '../../../程序/核心/主脑摘要.js'
// 宿主 · 路由 · 压缩（2026-12-04 从 server.js 抽出来）
// 手动收一段：不等到阈值，按一次最多十二万从最老的收，保底八万。
export function 注册压缩(表, 依赖) {
  const { 取会话, 取选项, 判模型, 压一轮, 计量, 存账本, 取轮状态, 占轮锁, 放轮锁, 取上次提示, 发出去, 调模型稳, 取根 } = 依赖
  const 看压缩态 = (会话) => { try { return 取压缩态(会话) } catch (e) { 静默(e, '压缩'); return null } }

  // 手动收改成「点了就回、后台收」（2026-12-06）：
  // 以前同步等它收完，一次几十秒到几分钟，命令行那头等到超时，界面上就成了「工具中断」。
  let 上次 = null
  let 在收 = false

  表.登记('/compact', async (req, res) => {
    if (在收) {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 开始: false, 说明: '上一回收还在跑', 上次 }))
      return
    }
    // 单轮锁（2026-12-12）：手动收跟心跳一样不许插队——有一轮在跑，界面按的 /compact 先不收。
    // 例外：模型在回合里按的 compact_now（带 in_turn=1）。那是这一轮自己要的，
    // 锁本来就握在这一轮手里，照收；收完绝不能去动锁——
    // 以前 .then 里那句 设轮在跑(false) 会把正在跑的那一轮的锁提前放掉。
    const 回合内 = (() => {
      try {
        return new URL(req?.url ?? '/', 'http://127.0.0.1').searchParams.get('in_turn') === '1'
      } catch (e) { 静默(e, '压缩'); return false }
    })()
    const 轮 = typeof 取轮状态 === 'function' ? (取轮状态() ?? {}) : {}
    const 有轮 = 轮.有轮在跑 === true
    if (有轮 && !回合内) {
      const 秒 = Number(轮.开始于) > 0 ? Math.max(1, Math.round((Date.now() - Number(轮.开始于)) / 1000)) : 0
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({
        ok: true,
        开始: false,
        上次,
        说明: '现在有一轮在跑' + (秒 > 0 ? '（第 ' + 秒 + ' 秒）' : '') + '，先不收；等这一轮落地再收。',
      }))
      return
    }
    // 没轮在跑才自己占锁；回合内来的不占（锁是那一轮的），收完也就不放。
    // 2027-01-01：占锁领令牌，收尾凭令牌放——别人的锁一个字节都不动。
    let 我的锁 = null
    if (!回合内) {
      我的锁 = 占轮锁()
      if (我的锁 === null) {
        // 抢锁没抢上：有人刚好在这一刻开了轮，先不收。
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: true, 开始: false, 上次, 说明: '现在有一轮刚开，先不收；等这一轮落地再收。' }))
        return
      }
    }
    在收 = true
    上次 = { 状态: '在收', 起于: new Date().toISOString() }

    try {
      const 会话 = 取会话()
      const 选项 = 取选项()
      const 真数 = Number(typeof 取上次提示 === 'function' ? 取上次提示() : 0) || 0
      const 手动选项 = { ...选项, 手动: true, 两拍: true, thresholdTokens: 0, 实测提示: 真数 > 0 ? 真数 : 选项.实测提示 }
      const 前的字数 = 会话.surfaceEvents().length
      // 摘要额度抬到 20000（2026-12-06）：思考会把额度吃光，6000 时模型回了两次空正文，只能留指针
      const 写摘要模型 = (s, u) => 判模型(s, u, 20000)
      // 摘要机只读被压那一段写候选，主脑只看同一段原文和候选审稿（2026-12-27）。
      // 调模型静只是不把正文推进对话流——审稿卡片照样出，你看得见它的决断。
      // 稳定段现拼现用：空闲手动收也要带最新的人格/工具/地盘，不能拿上一轮残留在全局里的。
      let 最新稳定 = ''
      try {
        const 根 = typeof 取根 === 'function' ? 取根() : null
        if (根) 最新稳定 = 造稳定段({ 选项, ctx: 根, log: (lv, m) => console.log('[手动收] ' + m) })
      } catch (e) { 静默(e, '压缩') }
      if (最新稳定 === '') {
        try { 最新稳定 = 装配().稳定 } catch (e) { 静默(e, '压缩') }
      }
      const 审稿 = 造主脑审摘要({
        调模型静: typeof 调模型稳 === 'function' ? (msgs, tools) => 调模型稳(msgs, tools, 8000, () => {}) : null,
        稳定: 最新稳定,
        archiveRoot: 选项.archiveRoot,
        通知: 发出去,
      })
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 开始: true, 说明: '已经开收，用 /compact/status 查结果' }))
      压一轮(会话, 手动选项, (lv, m) => console.log('[手动收] ' + m), 写摘要模型, 审稿)
        .then((r) => {
          存账本(会话)
          // 手动收也走两拍：挂账 → 摘要机候选 → 主脑审 → 定稿，下一轮开头才替换表层。
          if (r && r.待压 === true) {
            const 态 = 看压缩态(会话)
            if (r.摘要稿 === true) {
              上次 = { 状态: '稿好', 阶段: '已定稿', 起: r.start, 止: r.end, 稿字: 态?.稿字 ?? 0, 写者: 态?.写者 ?? '', 审者: 态?.审者 ?? '', 前: 前的字数, 止于: new Date().toISOString() }
              try { if (typeof 发出去 === 'function') 发出去({ kind: 'compact', 阶段: '摘要稿', 压缩态: 态 }) } catch (e) { 静默(e, '压缩') }
            } else if (r.终态 === '弃稿') {
              上次 = { 状态: '弃稿', 阶段: '弃稿终态', 说明: '主脑两次弃稿，原文保留，需要人工处理', 起: r.start, 止: r.end, 前: 前的字数, 止于: new Date().toISOString() }
              try { if (typeof 发出去 === 'function') 发出去({ kind: 'compact', 阶段: '弃稿', 压缩态: 态 }) } catch (e) { 静默(e, '压缩') }
            } else {
              上次 = { 状态: '稿没成', 阶段: 态?.阶段 ?? '待写候选', 说明: '待压已记下，摘要候选或审稿还没定稿；下一轮会再试', 前: 前的字数, 止于: new Date().toISOString() }
              try { if (typeof 发出去 === 'function') 发出去({ kind: 'compact', 阶段: '挂账', 压缩态: 态 }) } catch (e) { 静默(e, '压缩') }
            }
            return
          }
          if (r && r.file) {
            上次 = { 状态: '成', 归档: r.file, 条: r.count, 前: 前的字数, 止于: new Date().toISOString() }
            // 收完广播一张卡（2026-12-06）：跟心跳走同一条全局通道，不绑在某条流上
            try { if (typeof 发出去 === 'function') 发出去({ kind: 'compact', 成: true, 归档: String(r.file), 条: Number(r.count) || 0, token: Number(r.tokens) || 0 }) } catch (e) { 静默(e, '压缩') }
            // 同时写进账本（2026-12-06）：刷新页面还能看见这张卡
            try { 会话.append('compact/记录', { 成: true, 条: Number(r.count) || 0, 归档: String(r.file), token: Number(r.tokens) || 0 }) } catch (e) { 静默(e, '压缩') }
          }
          else {
            上次 = { 状态: '没成', 说明: '没到线或收不动（多半是时间闸或保底挡着）', 止于: new Date().toISOString() }
            // 没成也记账（2026-12-06）：不然账本里查不到，等于静默失败
            try { if (typeof 发出去 === 'function') 发出去({ kind: 'compact', 成: false, 说明: 上次.说明 }) } catch (e) { 静默(e, '压缩') }
            try { 会话.append('compact/记录', { 成: false, 说明: 上次.说明 }) } catch (e) { 静默(e, '压缩') }
          }
        })
        .catch((e) => {
          上次 = { 状态: '失败', 错误: String(e?.message ?? e), 止于: new Date().toISOString() }
          try { if (typeof 发出去 === 'function') 发出去({ kind: 'compact', 成: false, 说明: '失败：' + 上次.错误 }) } catch (e) { 静默(e, '压缩') }
          try { 会话.append('compact/记录', { 成: false, 说明: '失败：' + 上次.错误 }) } catch (e) { 静默(e, '压缩') }
        })
        .finally(() => {
          在收 = false
          // 只放自己占的那把锁；回合内来的（compact_now）锁是那一轮的，一个字都不动。
          if (我的锁) 放轮锁(我的锁.令牌)
        })
    } catch (e) {
      // 起手就炸了（取会话、压一轮本身抛了）：锁和「在收」都得还回去，不能留个死锁。
      在收 = false
      if (我的锁) 放轮锁(我的锁.令牌)
      上次 = { 状态: '失败', 错误: String(e?.message ?? e), 止于: new Date().toISOString() }
      try {
        if (!res.headersSent) {
          res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
          res.end(JSON.stringify({ ok: false, 错误: 上次.错误 }))
        }
      } catch (e2) { 静默(e2, '压缩') }
    }
  })

  表.登记('/compact/status', async (req, res) => {
    let 态 = null
    try { 态 = 取压缩态(取会话()) } catch (e) { 静默(e, '压缩') }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true, 在收, 上次, 压缩态: 态 }))
  })
}
