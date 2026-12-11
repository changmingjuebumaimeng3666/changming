import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 静默 } from '../../程序/核心/日志.js'
const 这里 = dirname(fileURLToPath(import.meta.url))
const html = readFileSync(join(这里, '..', 'public', 'index.html'), 'utf8')
const 家 = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://127.0.0.1:8123/' })
const 窗 = 家.window
窗.requestAnimationFrame = (f) => setTimeout(f, 0)
窗.TextDecoder = TextDecoder
// 用真接口
窗.fetch = async (u, o) => fetch('http://127.0.0.1:8123' + String(u), o)
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '查白屏2') } }
try {
  窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
  console.log('bundle 跑完没抛错')
} catch (e) {
  console.log('bundle 抛错：' + (e?.message ?? e))
}
await new Promise((r) => setTimeout(r, 1500))
console.log('#root 子元素 ' + (窗.document.getElementById('root')?.children.length ?? 0))
const 文 = (窗.document.body.textContent ?? '').trim()
console.log('正文前 100：' + 文.slice(0, 100))
console.log('红字（报错框）在不在：' + (窗.document.querySelector('pre') ? '在' : '不在'))