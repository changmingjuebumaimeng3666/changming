// 宿主 · 路由 · 插件（2026-12-04 从 server.js 抽出来）
// 看根上挂了什么、哪个能力开没开。改开关要落进 配置.json，重启也记得。
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { 静默 } from '../../../程序/核心/日志.js'

export function 注册插件(表, 依赖) {
  const { ROOT, 看体检, 看能力们, 拨能力, readBody } = 依赖

  表.登记('/plugins', async (req, res) => {
    try {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 服务们: 看体检(), 能力们: 看能力们() }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/plugins/toggle', async (req, res) => {
    try {
      const body = await readBody(req).catch(() => ({}))
      const 名 = String(body?.名 ?? '')
      const 开 = body?.开 === true
      if (拨能力(名, 开) !== true) throw new Error('没有这个能力：' + 名)
      try {
        const 路 = join(ROOT, '配置.json')
        const 配 = JSON.parse(readFileSync(路, 'utf8').replace(/^\uFEFF/, ''))
        const 表们 = { ...(配.能力开关 ?? {}) }
        表们[名] = 开
        配.能力开关 = 表们
        writeFileSync(路, JSON.stringify(配, null, 2), 'utf8')
      } catch (e) {
        // 2026-12-31：写不进 配置.json 就别报成功——以前这里吞掉错误还回 ok:true，
        // 界面说「切好了」，重启以后开关其实没落盘。
        静默(e, '插件')
        res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '开关没存进 配置.json：' + String(e?.message ?? e) + '。这次没切成，重启后还是原来的样子。' }))
        return
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true }))
    } catch (e) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })
}
