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
窗.fetch = async (u, o) => fetch('http://127.0.0.1:8123' + String(u), o)
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验按钮') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await new Promise((r) => setTimeout(r, 1500))
const 文档 = 窗.document
const 行们 = 文档.querySelectorAll('.row')
const 带按钮 = 文档.querySelectorAll('.who .ops').length
console.log('消息 ' + 行们.length + ' 条，带操作按钮的 ' + 带按钮 + ' 条')
const 样 = 文档.querySelector('.who .ops')
if (样) console.log('按钮个数：' + 样.querySelectorAll('button').length + '，标题：' + [...样.querySelectorAll('button')].map((b) => b.title).join(' / '))