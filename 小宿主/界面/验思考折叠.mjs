import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const 这里 = dirname(fileURLToPath(import.meta.url))
const html = readFileSync(join(这里, '..', 'public', 'index.html'), 'utf8')
const 家 = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://127.0.0.1:8123/' })
const 窗 = 家.window
窗.requestAnimationFrame = (f) => setTimeout(f, 0)
窗.TextDecoder = TextDecoder
窗.fetch = async (u) => {
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [
    { role: 'user', parts: [{ type: 'text', text: '问一句' }] },
    // 现在的页面从 parts 里取思考（部件-消息.jsx 认 p.type === 'think'），
    // 老的 reasoning 字段早就不读了（2026-12-10 阶段5）
    { role: 'assistant', parts: [{ type: 'think', text: '我在这里想事情，这是一段思考。' }, { type: 'text', text: '答一句' }] },
  ] }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch {} }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await new Promise((r) => setTimeout(r, 500))
const 思考 = 窗.document.querySelector('.think2')
console.log('思考块存在：' + (思考 !== null))
console.log('默认是收起的吗：' + (思考 ? (思考.open === false ? '是（收着）' : '不是（展开的）') : '—'))
console.log('思考块摘要：' + (思考?.querySelector('summary')?.textContent ?? '—'))
// 页面里有 3 秒轮询的定时器，不主动退出的话进程会被吊住（2026-12-10 阶段5）
process.exit(0)