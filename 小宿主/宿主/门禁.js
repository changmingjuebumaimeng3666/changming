// 宿主 · 门禁（2026-12-11）
// 只干一件事：这个请求是不是「本机这个页面上发来的」。
//
// 为什么要有：服务只听 127.0.0.1，听着像只有自己能碰，其实任何网页都能让浏览器
// 往这儿发请求；DNS 重绑定还能把 evil.com 指到 127.0.0.1，绕过同源。两道就够挡：
//   1. Host 必须是本机名——挡重绑定（你访问 evil.com，Host 就是 evil.com）。
//   2. Origin 必须是本机页面——挡别的网页顺手打过来。没有 Origin 的（curl、脚本、自测）放行，
//      那本来就是你自己的手。
// 不做 token：单机上它是安慰剂，写进代码还要维护一遍分发，不值。

const 本机名们 = ['127.0.0.1', 'localhost', '[::1]']

/** 这些 Host 算「自己家」：本机名加端口。 */
export function 认主机们(端口) {
  const 口 = Number(端口) > 0 ? ':' + Number(端口) : ''
  return 本机名们.map((名) => (名 + 口).toLowerCase())
}

/**
 * 查一下这个请求许不许进。
 * @param {object} req node 的请求对象
 * @param {number} 端口 服务实际监听的端口
 * @returns {null|string} null 是放行；字符串是拒绝的理由，会原样回给发起的方。
 */
export function 查门禁(req, 端口) {
  const 主机们 = 认主机们(端口)
  const host = String(req?.headers?.host ?? '').toLowerCase()
  if (host === '') return '没带 Host，拒绝'
  if (!主机们.includes(host)) return 'Host 不是本机：' + host
  const 源 = req?.headers?.origin
  if (源 === undefined || 源 === '') return null
  const 允许源们 = 主机们.map((h) => 'http://' + h)
  if (!允许源们.includes(String(源).toLowerCase())) return 'Origin 不是本机页面：' + String(源)
  return null
}

/** 每个响应都该带的两个头（2026-12-11）：frame-ancestors 只能走响应头，nosniff 防类型嗅探。 */
export function 挂安全头(res) {
  try {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    // 2026-12-25（M1）：工作台 pdf 页签用同源 iframe 看 /file，改成只许同源（跨源仍然禁止）
    res.setHeader('Content-Security-Policy', "frame-ancestors 'self'")
  } catch {
    // 头已经发出去了就只能算了，不因此挡请求
  }
}
