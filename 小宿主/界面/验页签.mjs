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
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['deepseek-flash'], default: 'deepseek-flash' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'deepseek-flash' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [] }) }
  if (a.includes('/stats')) return { ok: true, json: async () => ({ 判断: 281, 关系史: 386, 时间线: 22, 归档: 198, 表层: 44, 账本: 44 }) }
  if (a.includes('/logs')) return { ok: true, json: async () => ({ 行们: [{ 级: 'info', 事: '开机' }] }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch {} }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await new Promise((r) => setTimeout(r, 500))
const 文档 = 窗.document
const 页们 = [...文档.querySelectorAll('button.navitem')]
console.log('页签：' + 页们.map((b) => b.textContent).join(' / '))
const 文本 = () => 文档.body.textContent
// 按名字点，不按下标（2026-12-10 阶段5：侧栏删掉「对话」项后，按下标点会错位）
const 点 = async (名) => {
  const b = [...文档.querySelectorAll('button.navitem')].find((x) => (x.textContent || '').includes(名))
  if (!b) { console.log('✗ 找不到页签：' + 名); return false }
  b.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
  await new Promise((r) => setTimeout(r, 300))
  return true
}
const 亮着 = (名) => [...文档.querySelectorAll('button.navitem.on')].some((x) => (x.textContent || '').includes(名))

// 点插件（原来 className 写成 nav，被 button.navitem 排除在外，等于从没测过）
await 点('插件')
console.log('插件页签能点亮：' + (亮着('插件') ? '是' : '否'))

// 点记忆
await 点('记忆')
console.log('记忆页：' + (文本().includes('家底') ? '有内容' : '空') + '，数字：' + (文本().includes('281') ? '281 在' : '281 不在'))

// 点设置
页们[2].dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await new Promise((r) => setTimeout(r, 300))
console.log('设置页：' + (文本().includes('设置') ? '有内容' : '空') + '，日志：' + (文本().includes('开机') ? '有' : '没有'))