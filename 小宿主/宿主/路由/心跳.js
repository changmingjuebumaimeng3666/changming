// 宿主 · 路由 · 心跳（2026-12-04 从 server.js 抽出来）
// 看心跳状态、手动叫醒一次。心跳本体是根上的服务，这儿只管两扇门。
export function 注册心跳(表, 依赖) {
  const { 取根, 今天花了, 取真家根, 位置, 查余额, 心跳醒来 } = 依赖

  表.登记('/heartbeat', async (req, res) => {
    try {
      const 根 = 取根()
      const 看 = 根?.heartbeat?.看 ? 根.heartbeat.看() : null
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 心跳: 看, 今日花: 今天花了(取真家根()), 上限: Number(位置.心跳上限 ?? 6) }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/heartbeat/now', async (req, res) => {
    try {
      const 根 = 取根()
      if (!根?.heartbeat?.看 || 根.heartbeat.看().在跑 !== true) throw new Error('心跳还没起来')
      const 余额 = await 查余额()
      const 看 = 根.heartbeat.手动醒()
      const 果 = await 心跳醒来({ 第几次: 看.今日次数, 余额, 今日花: 今天花了(取真家根()) })
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 回了: String(果 ?? '').slice(0, 200) }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })
}
