// 浏览器插件的小桥客户端（2026-12-25 · M3）
// 只读 小宿主/data/内嵌桥.json（壳写的端口 + 令牌），带令牌往 127.0.0.1 的桥发请求；截图落盘到 工作篮/附件。
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export function 读桥文件(文件) {
  try {
    if (typeof 文件 !== 'string' || 文件 === '' || !existsSync(文件)) return null
    const 物 = JSON.parse(readFileSync(文件, 'utf8').replace(/^\uFEFF/, ''))
    const 端口 = Number(物?.端口)
    const 令牌 = 物?.令牌
    if (!Number.isInteger(端口) || 端口 < 1 || 端口 > 65535) return null
    if (typeof 令牌 !== 'string' || 令牌.length < 8) return null
    return { 端口, 令牌 }
  } catch { return null }
}

export async function 调桥(桥, 路径, 体, 超时毫秒 = 30000) {
  if (!桥 || typeof 桥.端口 !== 'number' || typeof 桥.令牌 !== 'string') {
    return { ok: false, 错误: '连不上桌面壳的内嵌桥（桥参数不对）' }
  }
  const 是体 = 体 !== undefined && 体 !== null
  const 头 = { 'x-changming-token': 桥.令牌 }
  if (是体) 头['content-type'] = 'application/json'
  let r = null
  try {
    r = await fetch('http://127.0.0.1:' + 桥.端口 + 路径, {
      method: 是体 ? 'POST' : 'GET',
      headers: 头,
      body: 是体 ? JSON.stringify(体) : undefined,
      signal: AbortSignal.timeout(Math.max(1000, Number(超时毫秒) || 30000)),
    })
  } catch (e) {
    const 名 = String(e?.name ?? '')
    if (名 === 'TimeoutError' || 名 === 'AbortError') return { ok: false, 错误: '桌面壳的内嵌桥没回话（超时）' }
    return { ok: false, 错误: '连不上桌面壳的内嵌桥（' + String(e?.message ?? e) + '）' }
  }
  let 数 = null
  try { 数 = await r.json() } catch { return { ok: false, 错误: '内嵌桥回了看不懂的东西（HTTP ' + r.status + '）' } }
  if (r.status !== 200) return { ok: false, 错误: String(数?.错误 ?? ('内嵌桥出错（HTTP ' + r.status + '）')) }
  if (数 === null || typeof 数 !== 'object') return { ok: false, 错误: '内嵌桥回了空东西' }
  return 数
}

/** 把截图（base64 PNG）写进附件目录，回 { ok, 路径, 字节 } 或 { ok:false, 错误 }。 */
export function 存截图(目录, base64, 现在 = Date.now()) {
  try {
    const 净 = String(base64 ?? '').replace(/\s+/g, '')
    if (净 === '') return { ok: false, 错误: '图是空的' }
    if (!/^[A-Za-z0-9+/=]+$/.test(净)) return { ok: false, 错误: '图不是合法 base64' }
    const 料 = Buffer.from(净, 'base64')
    if (料.length < 8) return { ok: false, 错误: '图太小，不像截图' }
    if (typeof 目录 !== 'string' || 目录 === '') return { ok: false, 错误: '没给附件目录' }
    mkdirSync(目录, { recursive: true })
    const 名 = 'browser-' + Number(现在) + '-' + Math.floor(Math.random() * 1e6).toString(36) + '.png'
    const 全 = join(目录, 名)
    writeFileSync(全, 料)
    return { ok: true, 路径: 全, 字节: 料.length }
  } catch (e) { return { ok: false, 错误: String(e?.message ?? e) } }
}
