// 工作台（2026-12-25 · M0）：右侧预览面板升级成工作台之后的界面验收。
//
// 钉这几件事：
//   1. 点「文件」先开工作台，落点是本轮交付（不是文件树）；文件树收进「浏览」抽屉；
//   2. 点抽屉里的文件直接在页签里渲染（md / html iframe / 图片）；
//   3. 页签能切换、关闭、去重、上限 8；关掉工作台再开，页签还在；
//   4. 对话里的交付卡点一下，也在工作台里开出来。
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
async function 等到(条件, 毫秒 = 2500) {
  const 起 = Date.now()
  while (Date.now() - 起 < 毫秒) {
    if (条件()) return true
    await 待(30)
  }
  return 条件()
}

const 根 = 'E:\\长命\\工作篮'
const 根项们 = [
  { 名: '成品.png', 目录: false },
  { 名: '说明.md', 目录: false },
  { 名: '页面.html', 目录: false },
  ...Array.from({ length: 9 }, (_, i) => ({ 名: 'f' + (i + 1) + '.txt', 目录: false })),
]

const 取过 = []
窗.fetch = async (u) => {
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [
    { role: 'user', parts: [{ type: 'text', text: '交付一个图' }] },
    { role: 'assistant', parts: [
      { type: 'tool', 名: 'present', 参: JSON.stringify({ files: [{ path: 根 + '\\成品.png', description: '成品图' }] }), 出: '- ' + 根 + '\\成品.png（12 KB）：成品图', 态: '完了', 失败: false },
      { type: 'text', text: '在下面。' },
    ] },
  ] }) }
  if (a.includes('/artifact') || a.includes('/preview')) {
    const p = decodeURIComponent(a.split('path=')[1] ?? '')
    取过.push(p)
    const 名 = p.split('\\').pop()
    if (名.endsWith('.png')) return { ok: true, json: async () => ({ ok: true, 路径: p, 名, 种: 'image', 字节: 12288 }) }
    if (名.endsWith('.html')) return { ok: true, json: async () => ({ ok: true, 路径: p, 名, 种: 'html', 字节: 200, 文本: '<!doctype html><html><body><h1>页面</h1></body></html>' }) }
    if (名.endsWith('.md')) return { ok: true, json: async () => ({ ok: true, 路径: p, 名, 种: 'markdown', 字节: 150, 文本: '# 标题\n\n这是正文。' }) }
    return { ok: true, json: async () => ({ ok: true, 路径: p, 名, 种: 'text', 字节: 20, 文本: '纯文本 ' + 名 }) }
  }
  if (a.includes('/list')) return { ok: true, json: async () => ({ ok: true, 路径: 根, 根, 上: '', 项们: 根项们 }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验工作台') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await 待(700)

const 失败们 = []
const 文档 = 窗.document
const 点 = (el) => el?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')

// 一、点「文件」→ 工作台打开，落在本轮交付，不是文件树
const 文件钮 = 文档.querySelector('.workspace > .panelbtn')
查(失败们, 文件钮 !== null, '「文件」按钮还在工作区里')
点(文件钮)
await 等到(() => 文档.querySelector('.wb') !== null)
const 台 = 文档.querySelector('.wb')
查(失败们, 台 !== null, '点「文件」打开了工作台')
查(失败们, 台?.querySelector('.wb-land .dlv-wrap') !== null, '空的时候落点是本轮交付（不是文件树）')
查(失败们, 台?.querySelector('.wb-browse') === null && 台?.querySelector('.filelist') === null, '文件树默认不出现（收进浏览抽屉）')
查(失败们, 文档.querySelector('.preview') === null, '旧「预览面板」不再单独出现')

// 二、浏览抽屉：点文件 → 直接在页签里渲染
点(文档.querySelector('.wb-browsebtn'))
await 等到(() => 文档.querySelector('.wb-browse') !== null)
查(失败们, 文档.querySelector('.wb-browse .flsearch input') !== null, '浏览抽屉里有搜索框')
const 找项 = (名) => [...文档.querySelectorAll('.wb-browse .flitem')].find((x) => (x.textContent ?? '').includes(名))
await 等到(() => 找项('说明.md') !== undefined)
点(找项('说明.md'))
await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '说明.md')
查(失败们, 文档.querySelectorAll('.wb-tab').length === 1, '点文件开出一个页签')
查(失败们, 文档.querySelector('.wb-body .md')?.textContent?.includes('这是正文') === true, 'md 页签直接渲染成文章')
查(失败们, 文档.querySelector('.wb-head .wb-kind')?.textContent === 'Markdown', '头里的徽标写着 Markdown')
查(失败们, 文档.querySelector('.wb-browse') === null || !文档.querySelector('.wb-browse').isConnected, '选完文件抽屉自动收起')

// html：沙箱 iframe
点(文档.querySelector('.wb-browse-toggle'))
await 等到(() => 找项('页面.html') !== undefined)
点(找项('页面.html'))
await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '页面.html')
const 框 = 文档.querySelector('.wb-body iframe.pvframe')
查(失败们, 框 !== null && String(框?.getAttribute('srcdoc') ?? '').includes('<h1>页面</h1>'), 'html 页签用沙箱 iframe 渲染')
查(失败们, 文档.querySelectorAll('.wb-tab').length === 2, '第二个页签开了')

// 图片：直接出 <img src=/file?path=>
点(文档.querySelector('.wb-browse-toggle'))
await 等到(() => 找项('成品.png') !== undefined)
点(找项('成品.png'))
await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '成品.png')
const 图 = 文档.querySelector('.wb-body img.pvimg')
查(失败们, 图 !== null && String(图?.getAttribute('src') ?? '').includes('/file?path=') && decodeURIComponent(String(图?.getAttribute('src') ?? '')).includes('成品.png'), '图片页签直接出 <img>（走 /file）')
查(失败们, 文档.querySelectorAll('.wb-tab').length === 3, '第三个页签开了')

// 同路径去重：再开一次 成品.png，还是 3 个页签、聚焦它
点(文档.querySelector('.wb-tab .wb-tab-main'))
await 待(120)
查(失败们, 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '说明.md', '点页签能切换')
点(文档.querySelector('.wb-browse-toggle'))
await 等到(() => 找项('成品.png') !== undefined)
点(找项('成品.png'))
await 待(200)
查(失败们, 文档.querySelectorAll('.wb-tab').length === 3, '同一路径不重复开页签')
查(失败们, 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '成品.png', '重复打开会聚焦已有页签')

// 关闭页签：关当前选中邻座
const 关钮 = 文档.querySelector('.wb-tab.on .wb-tab-x')
点(关钮)
await 待(150)
查(失败们, 文档.querySelectorAll('.wb-tab').length === 2, '点 × 关掉页签')
查(失败们, 文档.querySelector('.wb-tab.on .wb-tab-name') !== null, '关掉当前后，邻座页签接上')

// 三、落盘 + 关掉再开页签还在
const 存 = JSON.parse(窗.localStorage.getItem('工作台页签') ?? 'null')
查(失败们, Array.isArray(存?.页签们) && 存.页签们.length === 2, '页签骨架写进了 localStorage')
查(失败们, 存.页签们.every((x) => x.文本 === undefined && x.种 === undefined), '落盘只留骨架，不带正文')
const 关台 = [...文档.querySelectorAll('.wb-tabs > .wb-btn')].pop()
点(关台)
await 待(150)
查(失败们, 文档.querySelector('.wb') === null, '点关闭，工作台收起来')
查(失败们, 文档.querySelector('.workspace > .panelbtn') !== null, '工作台关了，「文件」按钮回来')
点(文档.querySelector('.workspace > .panelbtn'))
await 等到(() => 文档.querySelector('.wb') !== null)
查(失败们, 文档.querySelectorAll('.wb-tab').length === 2, '再开工作台，页签还在')

// 四、全部关掉 → 落回本轮交付；点对话里的交付卡 → 开成页签
for (let i = 0; i < 4 && 文档.querySelector('.wb-tab'); i += 1) { 点(文档.querySelector('.wb-tab.on .wb-tab-x')); await 待(100) }
查(失败们, 文档.querySelector('.wb-land .dlv-wrap') !== null, '页签全关掉后落回本轮交付')
点(文档.querySelector('.dlv-wrap .dlv-card.pic'))
await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '成品.png')
查(失败们, 文档.querySelector('.wb-body img.pvimg') !== null, '点对话里的交付卡，工作台里开成图片页签')

// 五、上限 8：连开 9 个文件，最久没用的被挤掉
for (let i = 1; i <= 9; i += 1) {
  点(文档.querySelector('.wb-browse-toggle'))
  await 等到(() => 找项('f' + i + '.txt') !== undefined)
  点(找项('f' + i + '.txt'))
  await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === 'f' + i + '.txt')
}
const 签们 = [...文档.querySelectorAll('.wb-tab .wb-tab-name')].map((x) => x.textContent)
查(失败们, 签们.length === 8, '页签最多 8 个（开了 10 个还在 8 个）')
查(失败们, !签们.includes('f1.txt'), '最久没用的那个被淘汰')
查(失败们, 签们.includes('f9.txt'), '刚开的留着')
查(失败们, 文档.querySelector('.wb-status')?.textContent?.includes('页签 8 / 8') === true, '状态条写着第几个 / 共几个')

收尾(失败们)
