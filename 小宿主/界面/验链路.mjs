// 在 jsdom 里跑完整链路：发一句话 → 收到 reason/text/tool 事件 → 看页面画没画出来
import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 查, 收尾, 查新鲜 } from './验公共.mjs'

const 这里 = dirname(fileURLToPath(import.meta.url))
const html = readFileSync(join(这里, '..', 'public', 'index.html'), 'utf8')

const 家 = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://127.0.0.1:8123/' })
const 窗 = 家.window
窗.requestAnimationFrame = (f) => setTimeout(f, 0)
窗.TextDecoder = TextDecoder

/** 造一段 SSE 流：思考、工具、正文都有。 */
function 造流() {
  const 段们 = [
    { kind: 'reason', delta: '我先看看他在问什么。' },
    { kind: 'reason', delta: '大概是问搬家进度。' },
    { kind: 'tool', 名: 'list_dir', 参: '{"path":"D:\\\\x"}' },
    { kind: 'tool结果', 名: 'list_dir', 出: '一轮.js\n工具.js' },
    { kind: 'text', delta: '# 结论\n\n' },
    { kind: 'text', delta: '搬了一半。' },
  ]
  const 文 = 段们.map((o) => 'data: ' + JSON.stringify(o) + '\n\n').join('') + 'data: [DONE]\n\n'
  const 字节 = new TextEncoder().encode(文)
  let 发过 = false
  return {
    ok: true,
    body: {
      getReader() {
        return {
          async read() {
            if (发过) return { done: true, value: undefined }
            发过 = true
            return { done: false, value: 字节 }
          },
        }
      },
    },
  }
}

窗.fetch = async (u) => {
  const 地址 = String(u)
  if (地址.includes('/models')) return { ok: true, json: async () => ({ models: ['deepseek-flash'], default: 'deepseek-flash' }) }
  if (地址.includes('/config')) return { ok: true, json: async () => ({ model: 'deepseek-flash' }) }
  if (地址.includes('/history')) return { ok: true, json: async () => ({ messages: [] }) }
  if (地址.includes('/chat')) return 造流()
  if (地址.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}

for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  try { 窗.eval(段[1]) } catch (e) { console.log('内联脚本挂了：' + e.message) }
}
try { 窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8')) } catch (e) {
  console.log('bundle 抛错：' + (e?.message ?? e)); process.exit(1)
}
await new Promise((r) => setTimeout(r, 500))

const 文档 = 窗.document
const 框 = 文档.querySelector('textarea')
const 按钮 = 文档.querySelector('.sendbtn')
if (!框 || !按钮) { console.log('✗ 找不到输入框或按钮'); process.exit(1) }

// 用原生 setter 触发 React 的 onChange
const 设值 = Object.getOwnPropertyDescriptor(窗.HTMLTextAreaElement.prototype, 'value').set
设值.call(框, '搬家到哪了')
框.dispatchEvent(new 窗.Event('input', { bubbles: true }))
await new Promise((r) => setTimeout(r, 100))
按钮.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await new Promise((r) => setTimeout(r, 900))

const 思考块 = 文档.querySelector('.think2')
const 工具块 = 文档.querySelector('.tool2')
const 正文 = 文档.querySelector('.md')
const 全文 = 文档.body.textContent

// 断言式（2026-12-11）：以前只打印，回归挂了也不报错；现在每条都判，失败给退出码。
const 失败们 = []
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')
查(失败们, 思考块 !== null, '思考块画出来了')
查(失败们, 工具块 !== null, '工具卡画出来了')
查(失败们, 正文 !== null && 正文.textContent.includes('搬家'), '正文画出来了，而且内容对')
查(失败们, 全文.includes('我先看看') === true, '思考的内容进去了')
查(失败们, 全文.includes('list_dir') === true, '工具的名字进去了')
收尾(失败们)
