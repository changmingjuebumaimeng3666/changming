// 后台任务浮卡（2026-12-24）：输入框上方一条，默认收起，点了才展开。
//
// 钉住三件事：默认不展开（不占地方）、展开能看见任务和输出、只读（卡里没有「停」）。
// 只读是用户定的：停任务走主脑的 stop_job，面板不自己杀进程。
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

const 现在 = Date.now()
const 任务们 = [
  { 编号: 'job-a', 命令: 'Start-Sleep -Seconds 60', 状态: '跑着', 跑着: true, 起于: 现在 - 5000, 止于: null, 跑了秒: 5, 降级: '' },
  { 编号: 'job-b', 命令: 'npm run build', 状态: '完了', 跑着: false, 起于: 现在 - 20000, 止于: 现在 - 10000, 跑了秒: 10, 降级: '' },
]
窗.fetch = async (u) => {
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [] }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  if (a.includes('/jobs')) return { ok: true, json: async () => ({ ok: true, 任务们, 跑着: 1 }) }
  if (a.includes('/job?id=')) return { ok: true, json: async () => ({ ok: true, 编号: 'job-a', 状态: '跑着', 跑了: '5秒', 输出: '半截输出' }) }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验任务') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await new Promise((r) => setTimeout(r, 600))

const 失败们 = []
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')

const 条 = 窗.document.querySelector('.jobbar')
查(失败们, 条 !== null, '输入框上方有后台任务这条')
查(失败们, (条?.textContent ?? '').includes('后台任务'), '条上写着「后台任务」')
查(失败们, (条?.textContent ?? '').includes('1 个在跑'), '条上写着在跑的数量（实际：' + (条?.textContent ?? '').trim() + '）')
查(失败们, 窗.document.querySelector('.jobcard') === null, '默认收起：没有展开的卡')

条?.click()
await new Promise((r) => setTimeout(r, 400))
const 卡 = 窗.document.querySelector('.jobcard')
查(失败们, 卡 !== null, '点一下展开')
查(失败们, 窗.document.querySelectorAll('.jobrow').length === 2, '两条任务都画出来了')
查(失败们, (卡?.textContent ?? '').includes('Start-Sleep'), '命令写出来了')
查(失败们, (卡?.textContent ?? '').includes('只读'), '写明这是只读的')
查(失败们, ![...窗.document.querySelectorAll('.jobcard button')].some((b) => (b.textContent ?? '').includes('停')), '只读：卡里没有「停」按钮')

const 头 = 窗.document.querySelector('.jobhead')
头?.click()
await new Promise((r) => setTimeout(r, 400))
const 出 = 窗.document.querySelector('.jobout')
查(失败们, 出 !== null && (出.textContent ?? '').includes('半截输出'), '点开一条能看到输出')

收尾(失败们)