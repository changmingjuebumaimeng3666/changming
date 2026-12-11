import { 静默 } from '../../../程序/核心/日志.js'
// 宿主 · 路由 · 压缩（2026-12-04 从 server.js 抽出来）
// 手动收一段：不等到阈值，按一次最多十二万从最老的收，保底八万。
export function 注册压缩(表, 依赖) {
  const { 取会话, 取选项, 判模型, 压一轮, 计量, 存账本, 设轮在跑, 取上次提示, 发出去 } = 依赖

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
    const 会话 = 取会话()
    const 选项 = 取选项()
    const 真数 = Number(typeof 取上次提示 === 'function' ? 取上次提示() : 0) || 0
    const 手动选项 = { ...选项, 手动: true, thresholdTokens: 0, 实测提示: 真数 > 0 ? 真数 : 选项.实测提示 }
    const 前的字数 = 会话.surfaceEvents().length
    // 摘要额度抬到 20000（2026-12-06）：思考会把额度吃光，6000 时模型回了两次空正文，只能留指针
    const 写摘要模型 = (s, u) => 判模型(s, u, 20000)
    在收 = true
    上次 = { 状态: '在收', 起于: new Date().toISOString() }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true, 开始: true, 说明: '已经开收，用 /compact/status 查结果' }))
    压一轮(会话, 手动选项, (lv, m) => console.log('[手动收] ' + m), 写摘要模型)
      .then((r) => {
        存账本(会话)
        设轮在跑(false)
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
      .finally(() => { 在收 = false })
  })

  表.登记('/compact/status', async (req, res) => {
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true, 在收, 上次 }))
  })
}
