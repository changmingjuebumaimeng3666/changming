// 宿主 · 路由 · 运行（2027-01-01）
// 一次运行的记录从这儿读：给外部程序（CI、脚本、别的 agent）看。
//
// 为什么要开这个口：长命跑完一件事，外部程序得能问「成没成、为什么、留下什么」，
// 而不用去翻六个日志文件猜。
import { 最近运行, 取运行, 列运行 } from '../运行记录.js'

export function 注册运行(表, 依赖) {
  const { readBody, 取假家根 } = 依赖
  const 家 = () => (typeof 取假家根 === 'function' ? String(取假家根()) : '')

  表.登记('/run/latest', async (req, res) => {
    const 记 = 最近运行()
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true, 运行: 记 }))
  })

  表.登记('/run/list', async (req, res) => {
    const 记们 = 列运行(家())
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true, 运行们: 记们 }))
  })

  表.登记('/run/get', async (req, res) => {
    let body = {}
    try { body = (await readBody(req)) ?? {} } catch (e) { body = {} }
    const 号 = String(body?.运行号 ?? body?.id ?? '')
    const 记 = 号 === '' ? null : 取运行(号, 家())
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: 记 !== null, 运行: 记 }))
  })
}
