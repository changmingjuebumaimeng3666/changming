// 交互回归（2026-12-25 18:50）
//
// 钉三件事——它们都是「界面自己跟自己打架」，脚本级校验看不出来，只有真跑才知道：
//   1. 往上滚的时候内容一变高，视口被拽回底部（滚动跟随的判据写松了，用户说
//      「怎么滑都像没滑」）
//   2. 审批卡长在对话流里，会跟正文叠在一起、还会往下跳
//      （2026-12-25 改成盖住输入框的弹层，点完就下去）
//   3. 右栏浮在正文上面，正文被压住、左边空一大块
//      （2026-12-25 改成占位的一栏，正文在剩下的宽度里重新居中）
//
// 做法：jsdom 里把产物 bundle.js 跑起来（跟 验目标流.mjs 同一套路）。
// 布局量 jsdom 不给（scrollHeight/clientHeight 一律 0），替身补上。
import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 查, 收尾, 查新鲜 } from './验公共.mjs'
import { 静默 } from '../../程序/核心/日志.js'

const 这里 = dirname(fileURLToPath(import.meta.url))
const html = readFileSync(join(这里, '..', 'public', 'index.html'), 'utf8')
const 产物 = join(这里, '..', 'public', 'bundle.js')
const 家 = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://127.0.0.1:8123/' })
const 窗 = 家.window
窗.requestAnimationFrame = (f) => setTimeout(f, 0)
窗.TextDecoder = TextDecoder
const 等 = (毫秒) => new Promise((r) => setTimeout(r, 毫秒))

// —— 布局替身 ————————————————————————————————————————————————
// jsdom 不排版，滚动那套逻辑没法验。这里替身补上：只有 .stream 是滚动区
// （内容高 2000、视口 600），别的元素一律 0——找滚动盒的逻辑才会找到 .stream。
const 顶们 = new WeakMap()
const 写们 = new WeakMap()
const 量 = { 高: 2000, 视口: 600 }
const 是流 = (el) => el?.classList?.contains?.('stream') === true
Object.defineProperty(窗.Element.prototype, 'scrollHeight', {
  configurable: true,
  get() { return 是流(this) ? 量.高 : 0 },
})
Object.defineProperty(窗.Element.prototype, 'clientHeight', {
  configurable: true,
  get() { return 是流(this) ? 量.视口 : 0 },
})
Object.defineProperty(窗.Element.prototype, 'scrollTop', {
  configurable: true,
  get() { return 顶们.get(this) ?? 0 },
  set(v) {
    const 旧 = 顶们.get(this) ?? 0
    const 上限 = Math.max(0, 量.高 - 量.视口)   // 浏览器会夹在范围内
    const 新 = Math.max(0, Math.min(Number(v) || 0, 上限))
    顶们.set(this, 新)
    if (新 !== 旧) 写们.set(this, (写们.get(this) ?? 0) + 1)
  },
})
// 尺寸观察器 jsdom 没有，留个假的，好让「内容变高」这件事能被手动触发。
const 观察们 = []
窗.ResizeObserver = class {
  constructor(cb) { this.cb = cb; 观察们.push(this) }
  observe() {}
  disconnect() {}
}

// —— 假后端 ————————————————————————————————————————————————
const 批过 = []
const 答过 = []
const 消息 = {
  role: 'assistant',
  seq: 1,
  时间: Date.now(),
  parts: [
    { type: 'text', text: '我要写个文件。' },
    { type: 'approval', id: 'a1', 工具: 'write_file', 路径们: ['E:/长命/临时/x.txt'], 原因: '写可写根外面' },
    { type: 'ask', id: 'q1', 问题: '要发哪一台？', 选项们: ['甲', '乙'] },
  ],
}
窗.fetch = async (u, o) => {
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [消息] }) }
  if (a.includes('/sessions')) return { ok: true, json: async () => ({ 会话们: [], 当前号: '' }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  if (a.includes('/plugin-tier')) return { ok: true, json: async () => ({ 档位: '只读' })}
  if (a.includes('/sandbox')) return { ok: true, json: async () => ({ 档数: { 开: false, 模式: 'read-only' } })}
  if (a.includes('/approve')) {
    批过.push(JSON.parse(String(o?.body ?? '{}')))
    return { ok: true, json: async () => ({ ok: true, 说明: '允许这一次' }) }
  }
  if (a.includes('/answer')) {
    答过.push(JSON.parse(String(o?.body ?? '{}')))
    return { ok: true, json: async () => ({ ok: true }) }
  }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验交互') } }
窗.eval(readFileSync(产物, 'utf8'))
await 等(900)

const 失败们 = []
查(失败们, 查新鲜(join(这里, 'src'), 产物).新鲜, '产物比源码新（改了源码要先打包）')
const 文档 = 窗.document

// —— 一、审批卡 + 提问卡：同一个弹层（盖在输入框上），点完就下去 ————————————
const 卡们 = 文档.querySelectorAll('.appovl .appcard')
查(失败们, 卡们.length === 2, '审批卡和提问卡都画在同一个弹层里（现在有 ' + 卡们.length + ' 张）')
const 卡 = 卡们[0]
查(失败们, 卡 !== null && 卡 !== undefined, '审批卡在弹层里画出来了（不是长在流里）')
查(失败们, 文档.querySelector('.msgcol .appcard') === null, '对话流里没有审批卡了')
查(失败们, 卡?.closest('.inputdock') !== null && 卡?.closest('.inputdock') !== undefined, '弹层挂在输入区上（盖住输入框）')
查(失败们, (卡?.textContent ?? '').includes('write_file'), '卡上写着是哪个工具要越界')
查(失败们, (卡?.textContent ?? '').includes('允许一次') && (卡?.textContent ?? '').includes('拒绝'), '两个按钮都在')
// 提问卡：跟审批卡同一个地方（不再走整屏弹框），问题是「要发哪一台？」，两个选项
const 问卡 = 卡们[1]
查(失败们, (问卡?.textContent ?? '').includes('它要问你一句'), '提问卡也在同一个弹层里')
查(失败们, (问卡?.textContent ?? '').includes('要发哪一台？'), '提问卡上写着问题')
查(失败们, 文档.querySelectorAll('.appovl .appchoice').length === 2, '两个选项按钮在')
// 点掉审批卡（允许一次）→ 审批那张下去，提问这张还在
const 允许 = [...文档.querySelectorAll('.appovl .appyes')].find((b) => b.textContent === '允许一次')
允许?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(300)
查(失败们, 批过.length === 1 && 批过[0].id === 'a1' && 批过[0].允许 === true, '审批真的送到后端了（id + 允许）')
查(失败们, 文档.querySelectorAll('.appovl .appcard').length === 1, '点完「允许一次」，审批那张下去了，提问这张还在')
查(失败们, 文档.querySelector('.appovl .appcard')?.textContent.includes('要发哪一台？') === true, '剩下的是提问卡')
// 点选项「甲」→ POST /answer，弹层就下去了
文档.querySelector('.appovl .appchoice')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(300)
查(失败们, 答过.length === 1 && 答过[0].id === 'q1' && 答过[0].答案 === '甲', '回答真的送到后端了（id + 答案）')
查(失败们, 文档.querySelector('.appovl') === null, '答完提问卡，弹层就下去了')

// —— 二、右栏：占位的一栏，不浮在正文上 ————————————————————————
const 样式 = readFileSync(join(这里, '..', 'public', 'styles.css'), 'utf8')
// 注意只认「选择器正好是 .rail」的那条：前面还有一条 :root[data-预览="开"] .rail
const 轨规则 = (样式.match(/(\n|^)\.rail\s*\{[^}]*\}/) ?? [''])[0]
查(失败们, 轨规则 !== '' && !/position\s*:\s*absolute/.test(轨规则), '右栏不再浮在正文上面（改成占位的一栏）')
查(失败们, /flex\s*:\s*none/.test(轨规则) && /width\s*:/.test(轨规则), '右栏是固定宽的一栏')
文档.querySelector('.railbtn')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(300)
const 栏 = 文档.querySelector('.rail')
const 主 = 文档.querySelector('.main')
查(失败们, 栏 !== null, '点「状态」，右栏出来了')
查(失败们, 栏 !== null && 主 !== null && 栏.parentElement === 主.parentElement, '右栏长在壳里，是正文那一列的兄弟（正文给它让出位置）')

// —— 三、「状态」按钮没被盖住 ————————————————————————————————————
查(失败们, 文档.querySelector('.topbar .railbtn') !== null, '「状态」按钮在顶栏里（找得着、点得着）')
查(失败们, 文档.querySelector('.workspace > .panelbtn') !== null, '「文件」按钮在工作区里（不压顶栏那一行）')

// —— 四、滚动跟随：往上滚就不贴底，滑回底部才恢复 ————————————————
const 流 = 文档.querySelector('.stream')
查(失败们, 流 !== null, '找得到对话流这个滚动盒')
if (流) {
  写们.set(流, 0)
  顶们.set(流, Math.max(0, 量.高 - 量.视口))     // 人在底部
  // 往上滚一格：wheel 事件里就该判定「不跟」，不等 scroll 事件
  const 轮 = new 窗.Event('wheel', { bubbles: true })
  轮.deltaY = -120
  流.dispatchEvent(轮)
  // 等过「你刚动过手」那 250 毫秒：后面的判断才说明是真判据起作用，不是那道时间闸
  await 等(320)
  // 内容变高（工具组一展开、屏幕外的消息一排版）
  量.高 = 2600
  for (const 观察 of 观察们) 观察.cb([], 观察)
  await 等(120)
  查(失败们, (写们.get(流) ?? 0) === 0, '往上滚了以后内容变高，视口没被拽回底部')
  查(失败们, (顶们.get(流) ?? 0) === 1400, '滚动位置一动没动')
  // 滑回底部：跟随要恢复
  顶们.set(流, 量.高 - 量.视口)
  流.dispatchEvent(new 窗.Event('scroll'))
  await 等(60)
  写们.set(流, 0)
  量.高 = 3200
  for (const 观察 of 观察们) 观察.cb([], 观察)
  await 等(60)
  查(失败们, (写们.get(流) ?? 0) > 0, '滑回底部以后跟随恢复了（内容变高会跟上）')
}

收尾(失败们)
