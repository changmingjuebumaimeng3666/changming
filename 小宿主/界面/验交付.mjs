// 交付物 + 运行中折叠线（2026-12-24）
//
// 钉四件事：
//   1. present 的交付物不在过程流（details.runfold / tool2）里，而在正文下面的 .dlv-wrap 里；
//   2. 图片交付物直接出 <img class="dlv-pic">（src 走 /file?path=），非图只是文件卡；
//   3. 跑的时候过程也收成一行（details.runfold.running），默认收起，点开才看一长串；
//   4. 那一行的秒数在走、当前动作在变，跑完变「共执行 N 秒」。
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

const 待 = (毫秒) => new Promise((r) => setTimeout(r, 毫秒))

// --- 流：一条正在跑的过程（思考 → 工具跑着 → 晚了才出结果和正文） ---
const 立即 = [
  { kind: 'reason', delta: '先跑个命令看看' },
  { kind: 'tool', id: 't1', 名: 'run_command', 参: '{"command":"ping 127.0.0.1"}' },
]
const 稍后 = [
  { kind: 'tool结果', id: 't1', 名: 'run_command', 出: 'ok', 失败: false },
  { kind: 'text', delta: '跑完了。' },
]
function 造流() {
  const 两段 = [
    { 等: 0, 文: 立即.map((o) => 'data: ' + JSON.stringify(o) + '\n\n').join('') },
    { 等: 3000, 文: 稍后.map((o) => 'data: ' + JSON.stringify(o) + '\n\n').join('') + 'data: [DONE]\n\n' },
  ]
  let 第 = 0
  return {
    ok: true,
    body: {
      getReader() {
        return {
          async read() {
            if (第 >= 两段.length) return { done: true, value: undefined }
            const 段 = 两段[第++]
            if (段.等 > 0) await 待(段.等)
            return { done: false, value: new TextEncoder().encode(段.文) }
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
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [
    { role: 'user', parts: [{ type: 'text', text: '交付一个图和一个文档' }] },
    { role: 'assistant', parts: [
      { type: 'think', text: '画好了该交付' },
      { type: 'tool', 名: 'present', 参: JSON.stringify({ files: [
        { path: 'E:\\长命\\工作篮\\成品.png', description: '成品图' },
        { path: 'E:\\长命\\工作篮\\交付测试.md', description: '随手写的文档' },
      ] }), 出: '- E:\\长命\\工作篮\\成品.png（12 KB）：成品图\n- E:\\长命\\工作篮\\交付测试.md（0 KB）：随手写的文档\n\n（页面上这几份会出一张交付卡，用户点得开。）', 态: '完了', 失败: false },
      { type: 'text', text: '都做好了，成品在下面。' },
    ] },
  ] }) }
  if (a.includes('/chat')) return 造流()
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验交付') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await 待(600)

const 失败们 = []
const 文档 = 窗.document
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')

// --- 一、历史里那条交付：在正文下面、不在过程流里 ---
const 泡们 = [...文档.querySelectorAll('.bubble')]
const 交付区 = 文档.querySelector('.dlv-wrap')
查(失败们, 交付区 !== null, '正文下面画出了交付物区')
查(失败们, 文档.querySelector('details.runfold .dlv-wrap') === null && 文档.querySelector('details.tool2 .dlv-wrap') === null && 文档.querySelector('details.tool2 .filechip') === null, '交付物不在过程流/工具卡里')
查(失败们, (交付区?.querySelector('.dlv-hi')?.textContent ?? '') === '交付物' && (交付区?.querySelector('.dlv-hn')?.textContent ?? '').includes('2 份'), '交付区标题写了「交付物」和份数')
const 图卡 = 交付区?.querySelector('.dlv-card.pic')
查(失败们, 图卡 !== null, '图片交付物是图片卡')
const 图 = 图卡?.querySelector('img.dlv-pic')
查(失败们, 图 !== null && String(图?.getAttribute('src') ?? '').includes('/file?path=') && decodeURIComponent(String(图?.getAttribute('src') ?? '')).includes('成品.png'), '图片卡直接出 <img>，src 走 /file?path=')
查(失败们, (图卡?.querySelector('.dlv-name')?.textContent ?? '') === '成品.png', '图片卡写着文件名')
const 文档卡 = [...(交付区?.querySelectorAll('.dlv-card') ?? [])].find((c) => !c.classList.contains('pic'))
查(失败们, 文档卡 !== undefined && (文档卡?.querySelector('.dlv-name')?.textContent ?? '') === '交付测试.md', '文档交付物是文件卡')
查(失败们, (文档卡?.querySelector('.dlv-desc')?.textContent ?? '') === '随手写的文档', '文件卡带上了说明')
// 在正文下面：交付区跟着正文 md 之后（DOM 顺序）
const 正文 = [...(交付区?.closest('.bubble')?.querySelectorAll('.md') ?? [])].pop()
if (正文 && 交付区) {
  const 位置 = 正文.compareDocumentPosition(交付区)
  查(失败们, (位置 & 窗.Node.DOCUMENT_POSITION_FOLLOWING) !== 0, '交付区排在正文后面')
}

// --- 二、流里跑的那条：跑着也收成一行、秒数在走、点开才看长串 ---
const 框 = 文档.querySelector('textarea')
const 按钮 = 文档.querySelector('.sendbtn')
if (!框 || !按钮) { console.log('✗ 找不到输入框或按钮'); process.exit(1) }
const 设值 = Object.getOwnPropertyDescriptor(窗.HTMLTextAreaElement.prototype, 'value').set
设值.call(框, '跑一下命令')
框.dispatchEvent(new 窗.Event('input', { bubbles: true }))
await 待(100)
按钮.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 待(400)

const 活折 = [...文档.querySelectorAll('details.runfold')].find((d) => d.classList.contains('running'))
查(失败们, 活折 !== undefined, '跑着的时候过程已经收成一行（details.runfold.running）')
查(失败们, 活折?.open === false, '跑着的那一行默认收着（点开才看一长串）')
查(失败们, 活折?.querySelector('.rf-dot.run') !== null, '状态点是跑着的样式（会闪）')
const 头一 = 活折?.querySelector('.rf-title')?.textContent ?? ''
查(失败们, 头一.startsWith('正在执行'), '标题写着「正在执行…」（实际：' + 头一 + '）')
const 副一 = 活折?.querySelector('.rf-sub')?.textContent ?? ''
查(失败们, 副一.includes('run_command') && 副一.includes('思考 1'), '副题是当前动作 + 计数（实际：' + 副一 + '）')
查(失败们, 活折?.querySelector('.status') === null && 活折?.closest('.bubble')?.querySelector('.status') === null, '跑着时不再另起一行「在想」')
// 等秒数走起来
await 待(1200)
const 头二 = 活折?.querySelector('.rf-title')?.textContent ?? ''
查(失败们, 头二 !== 头一 && 头二.includes('正在执行') && /秒/.test(头二), '秒数在走：标题从「' + 头一 + '」变成「' + 头二 + '」')
// 点开才看见里面的工具卡
活折?.querySelector('summary')?.click()
await 待(200)
查(失败们, 活折?.open === true && 活折?.querySelectorAll('details.pg, details.tool2, details.think2').length >= 1, '点开那一行才展开过程里的长串')
活折?.querySelector('summary')?.click()
await 待(200)

// 等这一轮收尾
await 待(2200)
const 收折 = [...文档.querySelectorAll('details.runfold')].pop()
查(失败们, 收折 !== undefined && !收折.classList.contains('running'), '跑完那一行不再是 running')
查(失败们, (收折?.querySelector('.rf-title')?.textContent ?? '').startsWith('共执行'), '跑完标题变回「共执行 N 秒」（实际：' + (收折?.querySelector('.rf-title')?.textContent ?? '') + '）')
查(失败们, 收折?.querySelector('.rf-dot.run') === null, '跑完状态点不再闪')

收尾(失败们)
