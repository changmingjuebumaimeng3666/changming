// 内嵌浏览器小规则（2026-12-25 · M2）：地址规整、协议白名单、下载文件名。纯函数，能直接进 node --test。
function 允许协议(p) {
  return p === 'http:' || p === 'https:' || p === 'about:'
}

/** 内嵌浏览器不许导航到哪个本机端口（长命自己的管理端口）。0 = 不禁。 */
let 默认禁端口 = 0
function 设禁端口(口) {
  const 数 = Number(口)
  默认禁端口 = Number.isInteger(数) && 数 > 0 ? 数 : 0
}

/**
 * 这个地址是不是「长命自己的管理端口」（2026-12-31）。
 * 内嵌浏览器跟宿主同机，而门禁对没有 Origin 的顶层导航是放行的——
 * 一旦让长命（或页面里的一段话）导航到 http://127.0.0.1:8123，browser_read 就能把管理页内容读回窗口。
 * 不加审批卡（那会变成点一下批一下），直接在规则层禁掉这一个端口；别的本机端口照旧能开。
 */
function 是本机管理口(地址, 禁端口) {
  const 口 = Number(禁端口)
  if (!Number.isInteger(口) || 口 <= 0) return false
  let u
  try { u = new URL(String(地址 ?? '')) } catch { return false }
  const 主机 = u.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  const 本机 = 主机 === 'localhost' || 主机 === '127.0.0.1' || 主机 === '::1' || 主机 === '0.0.0.0'
  if (!本机) return false
  // URL 会把端口归一（:08123 → 8123），所以前导零这类写法也躲不过去。
  const 实口 = u.port === '' ? (u.protocol === 'https:' ? '443' : '80') : u.port
  return Number(实口) === 口
}

/** 把地址栏输入规整成能 loadURL 的地址；不合规回 { ok:false, 错误 }。 */
function 规整地址(输入, 禁端口 = 默认禁端口) {
  const 原 = String(输入 ?? '').trim()
  if (原 === '') return { ok: false, 错误: '没填地址' }
  if (原 === 'about:blank') return { ok: true, 地址: 'about:blank' }
  let 试 = 原
  const 本地 = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i
  const 首段 = (原.match(/^([a-z][a-z0-9+.-]*):/i) || [])[1] || ''
  if (本地.test(原)) {
    // 本地地址补 http://
    试 = 'http://' + 原
  } else if (/^https?:\/\//i.test(原)) {
    试 = 原
  } else if (首段 !== '' && !首段.includes('.')) {
    // 像协议名（javascript:、file:、chrome: 等）：只放行 http/https/about:blank
    if (!/^(https?)$/i.test(首段) && !/^about:blank$/i.test(原)) return { ok: false, 错误: '只开 http/https 网页' }
    试 = 原
  } else {
    // 域名（可能带端口）补 https://
    试 = 'https://' + 原
  }
  let u
  try { u = new URL(试) } catch { return { ok: false, 错误: '地址写得不对' } }
  if (!允许协议(u.protocol)) return { ok: false, 错误: '只开 http/https 网页' }
  if (是本机管理口(u.toString(), 禁端口)) return { ok: false, 错误: '这是长命自己的管理端口，内嵌浏览器不开它' }
  return { ok: true, 地址: u.toString() }
}

/** 这个地址允许在视图里导航吗（will-navigate / 弹窗都过这里）。 */
function 允许地址(地址, 禁端口 = 默认禁端口) {
  const s = String(地址 ?? '').trim()
  if (s === 'about:blank') return true
  if (/^about:/i.test(s)) return false
  try {
    const u = new URL(s)
    if (!允许协议(u.protocol)) return false
    return !是本机管理口(s, 禁端口)
  } catch { return false }
}

/** 下载存盘用的干净文件名（防目录穿越/非法字符）。 */
function 安全下载名(名) {
  const 净 = String(名 ?? '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/^\.+/, '').trim().slice(0, 120)
  return 净 === '' ? '下载文件' : 净
}

module.exports = { 规整地址, 允许地址, 允许协议, 安全下载名, 是本机管理口, 设禁端口 }
