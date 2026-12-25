// 宿主 · 路由 · 内容（2026-12-04）
// 列目录、看文件、收拖进来的东西、把文档转成文字。只碰文件与插件服务，不碰对话。
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync, unlinkSync, createWriteStream, createReadStream } from 'node:fs'
import { resolve, join, sep } from 'node:path'
import { 在根内 } from '../../../程序/核心/路径范围.js'
import { 静默 } from '../../../程序/核心/日志.js'

// M1（2026-12-25）：产物类文件的类型表。/artifact 报类型，/file 按表流出去（带 Range，音视频能拖进度）。
const 图类 = /\.(png|jpe?g|gif|webp|bmp)$/
const 音类 = /\.(mp3|wav|ogg)$/
const 视类 = /\.(mp4|webm)$/
const 老办公类 = /\.(doc|xls|ppt)$/
const 二进制类 = /\.(zip|rar|7z|tar|gz|exe|dll|msi|apk|iso|bin|class|jar|psd|ai)$/
// 允许根内只放行这些后缀给 /file；文本类（.env、配置、钥匙）不在里面
const 流类 = /\.(png|jpe?g|gif|webp|bmp|pdf|docx|xlsx|pptx|mp4|webm|mp3|wav|ogg)$/i
const 型表 = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp',
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg',
}
const 取尾 = (名) => String(名).toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? ''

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

  // 看一份文件是什么、能不能直接看（/artifact，旧名 /preview 保留作兼容）。
  // M1（2026-12-25）：种从图片/文本扩到 pdf / docx / xlsx / pptx / 音视频 / 二进制；
  // 文件本身不给文本的（pdf/office/媒体）一律由前端再去 /file 流着取。
  const 看内容 = async (req, res, url) => {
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
      const 尾们 = 名.toLowerCase()
      const 尾 = 取尾(名)
      const 大小限 = 300 * 1024 * 1024
      const 回 = (体) => {
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: true, 路径: 全, 名, 字节: 大小, ...体 }))
      }
      if (图类.test(尾们)) {
        if (大小 > 20 * 1024 * 1024) throw new Error('图片太大（超过 20MB），先别看')
        回({ 种: 'image' })
        return
      }
      if (尾 === 'pdf') {
        if (大小 > 大小限) throw new Error('文件太大（超过 300MB），先别看')
        回({ 种: 'pdf' })
        return
      }
      if (尾 === 'docx') {
        if (大小 > 大小限) throw new Error('文件太大（超过 300MB），先别看')
        回({ 种: 'docx' })
        return
      }
      if (尾 === 'xlsx') {
        if (大小 > 大小限) throw new Error('文件太大（超过 300MB），先别看')
        回({ 种: 'xlsx' })
        return
      }
      if (尾 === 'pptx') {
        if (大小 > 大小限) throw new Error('文件太大（超过 300MB），先别看')
        // 没装 LibreOffice：pptx 只给文字版（复用文档插件），版式不还原
        let 文本 = ''
        let 转换错误 = ''
        try {
          const 根服务 = 取根()
          const 转 = 根服务?.文档?.转文本
          const r = typeof 转 === 'function' ? 转(全) : { ok: false, 错误: '文档插件没挂上' }
          if (r && r.ok === true) 文本 = String(r.文本 ?? '')
          else 转换错误 = String(r?.错误 ?? '转不出文字')
        } catch (e) { 转换错误 = String(e?.message ?? e) }
        const 截了 = 文本.length > 200000
        回({ 种: 'pptx', 文本: 截了 ? 文本.slice(0, 200000) : 文本, 转换错误, 截了, 提示: '文字版（未装 LibreOffice，版式不还原）' })
        return
      }
      if (音类.test(尾们)) {
        if (大小 > 大小限) throw new Error('文件太大（超过 300MB），先别看')
        回({ 种: 'audio' })
        return
      }
      if (视类.test(尾们)) {
        if (大小 > 大小限) throw new Error('文件太大（超过 300MB），先别看')
        回({ 种: 'video' })
        return
      }
      if (老办公类.test(尾们)) {
        回({ 种: 'binary', 提示: '老格式 .' + 尾 + ' 浏览器里看不了，点「用系统程序打开」' })
        return
      }
      if (二进制类.test(尾们)) {
        回({ 种: 'binary', 提示: '这种文件不能直接看，点「用系统程序打开」' })
        return
      }
      if (大小 > 2 * 1024 * 1024) throw new Error('文件太大（超过 2MB），先别看')
      const 文 = readFileSync(全, 'utf8')
      const 种 = 尾们.endsWith('.md') ? 'markdown'
        : /\.html?$/.test(尾们) ? 'html'
        : 尾们.endsWith('.svg') ? 'svg'
        : (尾们.endsWith('.json') ? 'json' : 'text')
      回({ 种, 文本: 文 })
    } catch (e) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  }

  表.登记('/artifact', 看内容)
  表.登记('/preview', 看内容)

  表.登记('/file', async (req, res, url) => {
    try {
      const 要 = String(url?.searchParams?.get('path') ?? '')
      const 附件根 = join(工作篮, '附件')
      const 允许根 = resolve(位置.允许根 ?? 位置.记忆根)
      const 全 = resolve(要)
      const 小写 = 全.toLowerCase()
      // M1（2026-12-25）：附件目录照旧；允许根内只放行「可预览的二进制」（流类）。
      // 文本类（.env、配置、钥匙等）不在此列，照旧读不到。
      const 许 = 在根内(全, resolve(附件根)) || (流类.test(小写) && 在根内(全, 允许根))
      if (!许 || !existsSync(全)) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('没有这个文件')
        return
      }
      const 型 = 型表[取尾(全)] ?? 'application/octet-stream'
      const 大小 = statSync(全).size
      const 头 = { 'content-type': 型, 'accept-ranges': 'bytes', 'cache-control': 'max-age=60' }
      // 音视频要能拖进度：支持单段 Range（bytes=起-止）
      const 段 = String(req?.headers?.range ?? '').trim()
      const 配 = /^bytes=(\d*)-(\d*)$/.exec(段)
      if (配 !== null && (配[1] !== '' || 配[2] !== '')) {
        let 起
        let 止
        if (配[1] === '') { 止 = 大小 - 1; 起 = Math.max(0, 大小 - Number(配[2])) }
        else { 起 = Number(配[1]); 止 = 配[2] === '' ? 大小 - 1 : Math.min(大小 - 1, Number(配[2])) }
        if (!Number.isFinite(起) || !Number.isFinite(止) || 起 > 止 || 起 >= 大小) {
          res.writeHead(416, { 'content-range': 'bytes */' + 大小 })
          res.end()
          return
        }
        res.writeHead(206, { ...头, 'content-range': 'bytes ' + 起 + '-' + 止 + '/' + 大小, 'content-length': 止 - 起 + 1 })
        createReadStream(全, { start: 起, end: 止 }).pipe(res)
        return
      }
      res.writeHead(200, { ...头, 'content-length': 大小 })
      if (req?.method === 'HEAD') { res.end(); return }
      createReadStream(全).pipe(res)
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
