// 内嵌桥（2026-12-25 · M2）：壳启动时在 127.0.0.1 随机端口起小 HTTP 服务，令牌写 小宿主/data/内嵌桥.json。
// M2 只做握手与自检（/ping）；M3 的内核插件按这个文件来调浏览器工具。壳退出时删文件。
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

function 起内嵌桥({ 根, 取视图们 = () => [], 记 = () => {} }) {
  const 令牌 = crypto.randomBytes(16).toString('hex')
  const 目录 = path.join(根, '小宿主', 'data')
  const 文件 = path.join(目录, '内嵌桥.json')
  let 端口 = 0
  let 关了 = false
  const 服 = http.createServer((req, res) => {
    const 回 = (码, 体) => {
      res.writeHead(码, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify(体))
    }
    if (req.headers['x-changming-token'] !== 令牌) { 回(401, { ok: false, 错误: '令牌不对' }); return }
    const u = new URL(req.url, 'http://127.0.0.1')
    if (u.pathname === '/ping') {
      回(200, { ok: true, 版本: 1, 端口, 视图们: Array.isArray(取视图们()) ? 取视图们() : [] })
      return
    }
    回(404, { ok: false, 错误: '没有这个接口' })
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
      try { if (fs.existsSync(文件)) fs.unlinkSync(文件) } catch {}
    },
  }
}

module.exports = { 起内嵌桥 }
