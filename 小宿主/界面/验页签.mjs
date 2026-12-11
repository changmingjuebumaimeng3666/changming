import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 查, 收尾, 查新鲜 } from './验公共.mjs'
import { 静默 } from '../../程序/核心/日志.js'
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
  if (a.includes('/logs')) return { ok: true, json: async () => ({ 行们: [{ 级: 'info', 事: '开机', 本地: '2026-12-11 14:30:05', 来源: '对话' }] }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验页签') } }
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
// 断言式（2026-12-11）：以前只打印，回归挂了也不报错；设置页那条还是按下标点的，这里改成按名字。
const 失败们 = []
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')
查(失败们, 页们.length >= 3, '侧栏至少有 3 个页签')
查(失败们, await 点('插件'), '找得到「插件」页签')
查(失败们, 亮着('插件'), '点插件能点亮')
查(失败们, await 点('记忆'), '找得到「记忆」页签')
查(失败们, 文本().includes('家底'), '记忆页有内容')
查(失败们, 文本().includes('281'), '记忆页的数字出来了')
查(失败们, await 点('设置'), '找得到「设置」页签')
查(失败们, 文本().includes('开机'), '设置页有日志')
查(失败们, 文本().includes('2026-12-11 14:30:05'), '日志每行带日期时间')
查(失败们, 文本().includes('[对话]'), '日志每行带来源')
收尾(失败们)