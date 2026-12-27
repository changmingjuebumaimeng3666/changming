// 宿主 · 路由 · 人格（2026-12-04 从 server.js 抽出来）
// 看人格四份、改宪法与人格档。只认白名单，写前先备份。
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { 静默 } from '../../../程序/核心/日志.js'

function 生效关系(j) {
  return j !== null && typeof j === 'object' && typeof j.event === 'string' && j.event !== ''
    && (j.status === undefined || j.status === null || j.status === '' || j.status === 'active')
}

export function 注册人格(表, 依赖) {
  const { 取人格目录, readBody } = 依赖
  const 白名单 = ['宪法.md', '我.md', '相处.md', '签名.txt']

  表.登记('/persona', async (req, res) => {
    try {
      const 目 = 取人格目录()
      const 读一个 = (名) => {
        const p = join(目, 名)
        try {
          const 文 = readFileSync(p, 'utf8')
          const s = statSync(p)
          return { 在: true, 文本: 文, 字: 文.length, 改于: s.mtimeMs }
        } catch {
          return { 在: false, 文本: '', 字: 0, 改于: 0 }
        }
      }
      let 判断条数 = 0
      try {
        判断条数 = readFileSync(join(目, '判断.jsonl'), 'utf8').split('\n').filter((x) => x.trim() !== '').length
      } catch (e) { 静默(e, '人格') }
      let 关系条数 = 0
      try {
        关系条数 = readFileSync(join(目, '关系史.jsonl'), 'utf8').split('\n').filter((x) => x.trim() !== '')
          .map((x) => { try { return JSON.parse(x) } catch { return null } }).filter(生效关系).length
      } catch (e) { 静默(e, '人格') }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({
        ok: true,
        宪法: 读一个('宪法.md'),
        我: 读一个('我.md'),
        相处: 读一个('相处.md'),
        签名: 读一个('签名.txt'),
        关系: 读一个('关系.md'),
        判断条数,
        关系条数,
        目录: 目,
      }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/persona/save', async (req, res) => {
    try {
      const body = await readBody(req).catch(() => ({}))
      const 名 = String(body?.名 ?? '')
      const 文本 = String(body?.文本 ?? '')
      if (!白名单.includes(名)) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '不认这份：' + 名 }))
        return
      }
      if (文本.trim() === '') {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '不能存空的' }))
        return
      }
      const p = join(取人格目录(), 名)
      const 旧 = existsSync(p) ? readFileSync(p, 'utf8') : ''
      const 戳 = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
      let 备份 = ''
      if (旧 !== '') {
        备份 = p + '.bak-' + 戳
        writeFileSync(备份, 旧, 'utf8')
      }
      writeFileSync(p, 文本, 'utf8')
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 备份, 字: 文本.length, 说明: '存好了，下一轮生效' }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/persona/constitution', async (req, res) => {
    try {
      const body = await readBody(req).catch(() => ({}))
      const 新文 = String(body?.文本 ?? '')
      if (新文.trim() === '') {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '宪法不能是空的' }))
        return
      }
      const p = join(取人格目录(), '宪法.md')
      const 旧文 = existsSync(p) ? readFileSync(p, 'utf8') : ''
      const 戳 = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
      let 备份 = ''
      if (旧文 !== '') {
        备份 = p + '.bak-' + 戳
        writeFileSync(备份, 旧文, 'utf8')
      }
      writeFileSync(p, 新文, 'utf8')
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 备份, 字: 新文.length, 说明: '改了，下一轮就生效' }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/persona/judgments', async (req, res, url) => {
    try {
      const 目 = 取人格目录()
      const 行 = readFileSync(join(目, '判断.jsonl'), 'utf8').split('\n').filter((x) => x.trim() !== '')
      const 条 = 行.map((x) => { try { return JSON.parse(x) } catch { return null } }).filter(Boolean).reverse()
      const n = Math.max(1, Math.min(200, Number(url?.searchParams?.get('n')) || 50))
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 总数: 条.length, 条: 条.slice(0, n) }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })
  表.登记('/persona/relations', async (req, res, url) => {
    try {
      const 目 = 取人格目录()
      const 行 = readFileSync(join(目, '关系史.jsonl'), 'utf8').split('\n').filter((x) => x.trim() !== '')
      const 条 = 行.map((x) => { try { return JSON.parse(x) } catch { return null } }).filter(生效关系).reverse()
      const n = Math.max(1, Math.min(200, Number(url?.searchParams?.get('n')) || 50))
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 总数: 条.length, 条: 条.slice(0, n) }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })
}
