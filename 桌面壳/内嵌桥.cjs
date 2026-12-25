// 内嵌桥（2026-12-25 · M2 握手；M3 扩成操作接口）：壳启动时在 127.0.0.1 随机端口起小 HTTP 服务，令牌写 小宿主/data/内嵌桥.json。
// 内核插件 程序/插件/浏览器 读这个文件，带令牌发请求；壳退出时删文件。
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const 路由 = new Map([
  ['/页签', '页签'],
  ['/打开', '打开'],
  ['/导航', '导航'],
  ['/读', '读'],
  ['/点', '点'],
  ['/输', '输'],
  ['/滚', '滚'],
  ['/等', '等'],
  ['/截', '截'],
  ['/关', '关'],
])

function 读体(req, 上限 = 1024 * 1024) {
  return new Promise((好, 坏) => {
    const 块们 = []
    let 共 = 0
    let 坏了 = false
    req.on('data', (b) => {
      if (坏了) return
      共 += b.length
      if (共 > 上限) {
        坏了 = true
        坏(new Error('请求体太大'))
        try { req.destroy() } catch { /* 已经断了 */ }
        return
      }
      块们.push(b)
    })
    req.on('end', () => {
      if (坏了) return
      if (块们.length === 0) { 好({}); return }
      try {
        const 物 = JSON.parse(Buffer.concat(块们).toString('utf8'))
        好(物 !== null && typeof 物 === 'object' && !Array.isArray(物) ? 物 : {})
      } catch { 坏(new Error('请求体不是合法 JSON')) }
    })
    req.on('error', (e) => { if (!坏了) { 坏了 = true; 坏(e) } })
  })
}

function 起内嵌桥({ 根, 取视图们 = () => [], 执行 = null, 记 = () => {} }) {
  const 令牌 = crypto.randomBytes(16).toString('hex')
  const 目录 = path.join(根, '小宿主', 'data')
  const 文件 = path.join(目录, '内嵌桥.json')
  let 端口 = 0
  let 关了 = false
  const 服 = http.createServer(async (req, res) => {
    const 回 = (码, 体) => {
      try {
        res.writeHead(码, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify(体))
      } catch { /* 客户端先断了 */ }
    }
    try {
      if (req.headers['x-changming-token'] !== 令牌) { 回(401, { ok: false, 错误: '令牌不对' }); return }
      const u = new URL(req.url, 'http://127.0.0.1')
      if (u.pathname === '/ping') {
        回(200, { ok: true, 版本: 2, 端口, 视图们: Array.isArray(取视图们()) ? 取视图们() : [] })
        return
      }
      let 路 = u.pathname
      try { 路 = decodeURIComponent(u.pathname) } catch { /* 坏编码就当原样 */ }
      const 动作 = 路由.get(路)
      if (动作 === undefined) { 回(404, { ok: false, 错误: '没有这个接口' }); return }
      if (typeof 执行 !== 'function') { 回(503, { ok: false, 错误: '这个桌面壳还不支持操作浏览器（内嵌桥版本旧）' }); return }
      let 体 = {}
      if (req.method === 'POST') {
        try { 体 = await 读体(req) } catch (e) { 回(400, { ok: false, 错误: String((e && e.message) || e) }); return }
      }
      let 果 = null
      try { 果 = await 执行(动作, 体) } catch (e) { 果 = { ok: false, 错误: String((e && e.message) || e) } }
      if (果 === null || typeof 果 !== 'object') 果 = { ok: false, 错误: '执行返回了看不懂的东西' }
      回(200, 果)
    } catch (e) {
      回(500, { ok: false, 错误: String((e && e.message) || e) })
    }
  })
  try { fs.mkdirSync(目录, { recursive: true }) } catch {}
  服.on('error', (e) => { 记('内嵌桥起不来：' + (e && e.message ? e.message : e)) })
  服.listen(0, '127.0.0.1', () => {
    if (关了) return
    try {
      端口 = 服.address().port
      fs.writeFileSync(文件, JSON.stringify({ 端口, 令牌, pid: process.pid, 起时: new Date().toISOString() }), 'utf8')
      记('内嵌桥起了，端口 ' + 端口)
    } catch (e) { 记('内嵌桥写文件失败：' + (e && e.message ? e.message : e)) }
  })
  return {
    文件名: 文件,
    关() {
      if (关了) return
      关了 = true
      try { 服.close() } catch {}
      try { 服.closeAllConnections?.() } catch {}
      try { if (fs.existsSync(文件)) fs.unlinkSync(文件) } catch {}
    },
  }
}

module.exports = { 起内嵌桥 }
