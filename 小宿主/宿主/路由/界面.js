// 宿主 · 路由 · 界面插件（2026-12-04 从 server.js 抽出来）
// 界面插件目录：清单、开关、文件。全从插件目录出，关掉的插件不下发。
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

export function 注册界面(表, 依赖) {
  const { 插件目录, readBody } = 依赖

  表.登记('/ui-plugin', async (req, res, url) => {
    try {
      const 名 = decodeURIComponent(String(url?.pathname ?? '').replace(/^\/ui-plugin\/?/, ''))
      if (名 === 'toggle' && req.method === 'POST') {
        const body = await readBody(req).catch(() => ({}))
        const 谁 = String(body?.名 ?? '')
        let 开关 = {}
        try { 开关 = JSON.parse(readFileSync(join(插件目录, '开关.json'), 'utf8')) } catch { 开关 = {} }
        开关[谁] = 开关[谁] === false
        writeFileSync(join(插件目录, '开关.json'), JSON.stringify(开关, null, 2) + '\n', 'utf8')
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: true, 名: 谁, 启用: 开关[谁] }))
        return
      }
      if (名 === '' || 名 === '清单.json') {
        let 清单 = []
        try { 清单 = JSON.parse(readFileSync(join(插件目录, '清单.json'), 'utf8')) } catch { 清单 = [] }
        let 开关 = {}
        try { 开关 = JSON.parse(readFileSync(join(插件目录, '开关.json'), 'utf8')) } catch { 开关 = {} }
        const 出 = (Array.isArray(清单) ? 清单 : []).map((x) => ({ ...x, 启用: 开关[x.名] !== false }))
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify(出))
        return
      }
      const 文件 = join(插件目录, 名)
      if (!existsSync(文件)) {
        res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '没有这个插件文件' }))
        return
      }
      const 是清单 = String(文件).toLowerCase().endsWith('.json')
      res.writeHead(200, {
        'content-type': 是清单 ? 'application/json; charset=utf-8' : 'text/javascript; charset=utf-8',
        'cache-control': 'no-store',
      })
      res.end(readFileSync(文件))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  }, { 前缀: true })
}
