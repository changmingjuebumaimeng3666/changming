// 目标卡的流式那条路（2026-12-24 实测后补的）。
//
// 验目标.mjs 走的是历史那条路（喂已投影好的 parts）。
// 这条走的是正在跑的这一轮：发送.js 收到 kind:'goal' 事件，当场攒成一张卡。
// 为什么必须单独钉：2026-12-24 真机跑完才发现，
// 「事件真到了页面」和「前端真把它画成卡」是两件事——
// 后端推了 goal 事件，前端没收这个 kind，卡就一张也不画。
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

/** 造一段 SSE 流：真机上一轮目标模式就是这个形状（kind:'goal' + 段）。 */
function 造流() {
  const 段们 = [
    { kind: 'text', delta: '我拆一下计划。' },
    { kind: 'goal', 段: '开', 目标: '把长命的流改得能看', 验收标准: '刷新页面后过程还在', 步骤们: ['修工具卡合并', '接上 agent 事件'] },
    { kind: 'goal', 段: '步', 序: 1, 步: '修工具卡合并', 状态: '开始' },
    { kind: 'goal', 段: '步', 序: 1, 步: '修工具卡合并', 状态: '完成', 摘要: '第 1 步：改完了', 圈数: 2 },
    { kind: 'goal', 段: '步', 序: 2, 步: '接上 agent 事件', 状态: '开始' },
    { kind: 'goal', 段: '验', 过: true, 为什么: '' },
    { kind: 'goal', 段: '收', 回复: '干完了' },
    { kind: 'text', delta: '两步都做完了。' },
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
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [] }) }
  if (a.includes('/chat')) return 造流()
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验目标流') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await new Promise((r) => setTimeout(r, 600))

const 失败们 = []
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')

const 文档 = 窗.document
const 框 = 文档.querySelector('textarea')
const 按钮 = 文档.querySelector('.sendbtn')
if (!框 || !按钮) { console.log('✗ 找不到输入框或按钮'); process.exit(1) }
const 设值 = Object.getOwnPropertyDescriptor(窗.HTMLTextAreaElement.prototype, 'value').set
设值.call(框, '把流改得能看')
框.dispatchEvent(new 窗.Event('input', { bubbles: true }))
await new Promise((r) => setTimeout(r, 100))
按钮.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await new Promise((r) => setTimeout(r, 900))

const 卡 = 文档.querySelector('.gl')
查(失败们, 卡 !== null, '目标卡在流里画出来了（goal 事件被收下了）')
查(失败们, (卡?.querySelector('.gl-title')?.textContent ?? '').includes('把长命的流改得能看'), '标题写的是目标')
const 行们 = [...(卡?.querySelectorAll('.gl-row') ?? [])]
查(失败们, 行们.length === 2, '两条步骤都画出来了（实际 ' + 行们.length + ' 条）')
查(失败们, 行们[0]?.classList.contains('done') && (行们[0]?.textContent ?? '').includes('✓'), '做完的那步打了勾')
查(失败们, (行们[0]?.textContent ?? '').includes('改完了'), '做完的那步带上了摘要')
查(失败们, 行们[1]?.classList.contains('run') && (行们[1]?.textContent ?? '').includes('●'), '还在跑的那步标了实心点')
查(失败们, (卡?.querySelector('.gl-foot')?.textContent ?? '').includes('共 2 步'), '底部汇总写了共几步')

// 目标卡得在这一轮的最前面：它是这一轮的头，正文和过程都排在它后面
const 泡 = 卡?.closest('.bubble')
const 头 = 泡 ? [...泡.children].find((c) => c.classList?.contains('gl')) : null
查(失败们, 头 !== null && 泡.firstElementChild === 头, '目标卡排在这一轮的最前面')

收尾(失败们)