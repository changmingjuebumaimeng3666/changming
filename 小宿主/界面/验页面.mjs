// 在 jsdom 里真跑一遍页面，确认界面能画出来（2026-11-30）
// 这一步是为了不再让老大反复刷新试错。
import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const 这里 = dirname(fileURLToPath(import.meta.url))
const 页 = join(这里, '..', 'public', 'index.html')
const html = readFileSync(页, 'utf8')

const 家 = new JSDOM(html, {
  runScripts: 'outside-only',
  pretendToBeVisual: true,
  url: 'http://127.0.0.1:8123/',
})

const 窗 = 家.window
// 把 fetch 补上（页面启动会去拿模型列表和历史）
窗.fetch = async (u) => {
  if (String(u).includes('/models')) return { ok: true, json: async () => ({ models: ['deepseek-flash'], default: 'deepseek-flash' }) }
  if (String(u).includes('/config')) return { ok: true, json: async () => ({ model: 'deepseek-flash' }) }
  if (String(u).includes('/history')) return { ok: true, json: async () => ({ messages: [] }) }
  // 插件清单（2026-12-08）：页面启动要拿它，桩没给就会拿到 {}，页面里 清单.filter 直接炸
  if (String(u).includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
窗.TextDecoder = TextDecoder
窗.requestAnimationFrame = (f) => setTimeout(f, 0)

// 先把页面里的内联脚本跑一遍（补 process、挂报错）
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  try { 窗.eval(段[1]) } catch (e) { console.log('内联脚本挂了：' + e.message) }
}

// 再跑 bundle
const 包文 = readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8')
try {
  窗.eval(包文)
  console.log('bundle 执行完，没抛错')
} catch (e) {
  console.log('bundle 抛错：' + (e?.stack ?? e).toString().split('\n').slice(0, 5).join('\n'))
}

// 等一拍，看画出来没有
await new Promise((r) => setTimeout(r, 800))

const 根 = 窗.document.getElementById('root')
const 文本 = (根?.textContent ?? '').trim()
const 有输入框 = 窗.document.querySelector('textarea') !== null

console.log('--- 结果 ---')
console.log('#root 里现在有 ' + (根?.children.length ?? 0) + ' 个子元素')
console.log('正文前 120 字：' + 文本.slice(0, 120).replace(/\s+/g, ' '))
console.log('有输入框：' + 有输入框)
if (文本.includes('没跑起来') || 文本.includes('界面没起来') || 文本.includes('脚本出错')) {
  console.log('✗ 还是没起来')
} else if (有输入框) {
  console.log('✓ 界面画出来了')
} else {
  console.log('✗ 画了点东西，但不是界面')
}
