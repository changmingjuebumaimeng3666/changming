// 宿主 · 路由 · 内容（2026-12-04）
// 列目录、看文件、收拖进来的东西、把文档转成文字。只碰文件与插件服务，不碰对话。
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync, unlinkSync, createWriteStream } from 'node:fs'
import { resolve, join, sep } from 'node:path'
import { 在根内 } from '../../../程序/核心/路径范围.js'
import { 静默 } from '../../../程序/核心/日志.js'

export function 注册内容(表, 依赖) {
  const { 位置, 工作篮, 取根 } = 依赖

  表.登记('/list', async (req, res, url) => {
    try {
      const 根 = resolve(位置.允许根 ?? 位置.记忆根)
      let 要 = String(url?.searchParams?.get('path') ?? '').trim()
      if (要 === '') 要 = 根
      const 全 = resolve(要)
      // 2026-12-11 修（第三方审计）：原来用 startsWith 判范围，`E:\长命二号` 能混进来。统一走 在根内。
      if (!在根内(全, 根)) throw new Error('这个路径不在允许范围里')
      if (!existsSync(全)) throw new Error('找不到：' + 全)
      const 项们 = readdirSync(全, { withFileTypes: true })
        .filter((d) => !d.name.startsWith('.'))
        .map((d) => ({ 名: d.name, 目录: d.isDirectory() }))
        .sort((a, b) => (a.目录 === b.目录 ? a.名.localeCompare(b.名, 'zh') : a.目录 ? -1 : 1))
      const 上 = 全 === 根 ? '' : resolve(全, '..')
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ ok: true, 路径: 全, 根, 上: 在根内(上, 根) ? 上 : '', 项们: 项们.slice(0, 400) }))
    } catch (e) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/preview', async (req, res, url) => {
    try {
      const 要 = String(url?.searchParams?.get('path') ?? '')
      if (要 === '') throw new Error('没给路径')
      const 全 = resolve(要)
      // 2026-12-11 修（第三方审计）：这里原来完全不判范围，任意文件都能读出来。收口到允许根。
      const 根 = resolve(位置.允许根 ?? 位置.记忆根)
      if (!在根内(全, 根)) throw new Error('这个路径不在允许范围里')
      if (!existsSync(全)) throw new Error('找不到：' + 全)
      const 大小 = statSync(全).size
      const 名 = 全.split('\\').pop()
      const 尾 = String(名).toLowerCase()
      // 2026-12-24（C 右栏预览）：图片不走文本读取，回 种:'image' 让前端用 <img> 拉 /file
      if (/\.(png|jpe?g|gif|webp|bmp)$/.test(尾)) {
        if (大小 > 20 * 1024 * 1024) throw new Error('图片太大（超过 20MB），先别看')
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: true, 路径: 全, 名, 种: 'image', 字节: 大小 }))
        return
      }
      if (大小 > 2 * 1024 * 1024) throw new Error('文件太大（超过 2MB），先别看')
      const 文 = readFileSync(全, 'utf8')
      const 种 = 尾.endsWith('.md') ? 'markdown'
        : /\.html?$/.test(尾) ? 'html'
        : 尾.endsWith('.svg') ? 'svg'
        : (尾.endsWith('.json') ? 'json' : 'text')
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 路径: 全, 名, 种, 字节: 大小, 文本: 文 }))
    } catch (e) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/file', async (req, res, url) => {
    try {
      const 要 = String(url?.searchParams?.get('path') ?? '')
      const 附件根 = join(工作篮, '附件')
      const 允许根 = resolve(位置.允许根 ?? 位置.记忆根)
      const 全 = resolve(要)
      const 小写 = 全.toLowerCase()
      // 2026-12-24（C 右栏预览）：附件目录照旧；允许根里的图片（看后缀）也给预览面板看。
      // 只放行图片后缀，配置/钥匙这类文本文件读不到。
      const 许 = 在根内(全, resolve(附件根)) || (/\.(png|jpe?g|gif|webp|bmp)$/.test(小写) && 在根内(全, 允许根))
      if (!许 || !existsSync(全)) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('没有这张图')
        return
      }
      const 尾 = /\.jpe?g$/.test(小写) ? 'image/jpeg'
        : 小写.endsWith('.webp') ? 'image/webp'
        : 小写.endsWith('.gif') ? 'image/gif'
        : 小写.endsWith('.bmp') ? 'image/bmp' : 'image/png'
      res.writeHead(200, { 'content-type': 尾, 'cache-control': 'max-age=60' })
      res.end(readFileSync(全))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
      res.end(String(e?.message ?? e))
    }
  })

  表.登记('/upload', async (req, res) => {
    try {
      const 名 = decodeURIComponent(String(req.headers['x-file-name'] ?? '图.png'))
      const 存 = join(工作篮, '附件')
      mkdirSync(存, { recursive: true })
      const 安全名 = 名.replace(/[\\/:*?"<>|]/g, '_')
      const 全 = join(存, Date.now() + '-' + 安全名)
      const 是图 = /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(名)
      const 上限 = 是图 ? 12 * 1024 * 1024 : 256 * 1024 * 1024
      let 已收 = 0
      let 超了 = false
      await new Promise((好, 坏) => {
        const 写 = createWriteStream(全)
        req.on('data', (b) => {
          if (超了) return
          已收 += b.length
          if (已收 > 上限) {
            超了 = true
            try { 写.destroy() } catch (e) { 静默(e, '内容') }
            try { req.destroy() } catch (e) { 静默(e, '内容') }
            好()
            return
          }
          写.write(b)
        })
        req.on('end', () => { try { 写.end() } catch (e) { 静默(e, '内容') } ; 好() })
        req.on('error', 坏)
        写.on('error', 坏)
      })
      if (超了) {
        try { unlinkSync(全) } catch (e) { 静默(e, '内容') }
        res.writeHead(413, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '文件太大，超过 ' + Math.round(上限 / 1024 / 1024) + 'MB' }))
        return
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 路径: 全, 名: 安全名, 字节: 已收 }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/convert', async (req, res) => {
    try {
      const 名 = decodeURIComponent(String(req.headers['x-file-name'] ?? '拖进来的'))
      const 块们 = []
      for await (const c of req) 块们.push(c)
      const 内容 = Buffer.concat(块们)
      const 存 = join(工作篮, '拖进来')
      mkdirSync(存, { recursive: true })
      const 安全名 = 名.replace(/[\\/:*?"<>|]/g, '_')
      const 全 = join(存, Date.now() + '-' + 安全名)
      writeFileSync(全, 内容)
      const 根 = 取根()
      const r = 根?.文档?.转文本 ? 根.文档.转文本(全) : { ok: false, 错误: '文档插件没挂上' }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: r.ok, 文本: r.文本 ?? '', 错误: r.错误 ?? '', 名: 安全名, 格式: r.格式 ?? '' }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })
}
