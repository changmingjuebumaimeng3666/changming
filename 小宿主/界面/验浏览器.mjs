// 浏览器页签（2026-12-25 · M2）：开网页页签、地址栏导航、后退前进刷新、抽屉遮挡隐藏、新建/关闭页签。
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

const 调用 = []
const 听者 = []
窗.壳 = {
  是壳: true,
  浏览器: {
    开: async (id, 址, 可) => { 调用.push(['开', id, 址, 可]); return { ok: true, 可操作: 可 === true } },
    设可操作: async (id, 可) => { 调用.push(['设可操作', id, 可]); return { ok: true, 可操作: 可 === true } },
    设可见: async (id, 示) => { 调用.push(['设可见', id, 示]); return { ok: true } },
    设框: async (id, 框) => { 调用.push(['设框', id, 框]); return { ok: true } },
    导航: async (id, 动作, 址) => { 调用.push(['导航', id, 动作, 址]); return { ok: true } },
    关: async (id) => { 调用.push(['关', id]); return { ok: true } },
    监听: (回调) => { 听者.push(回调); return () => { const i = 听者.indexOf(回调); if (i >= 0) 听者.splice(i, 1) } },
  },
}
const 发事件 = (事) => { for (const 听 of [...听者]) 听(事) }
窗.fetch = async (u) => {
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [] }) }
  if (a.includes('/list')) return { ok: true, json: async () => ({ ok: true, 路径: 'E:\\长命', 根: 'E:\\长命', 上: '', 项们: [] }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验浏览器') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await 待(500)

const 失败们 = []
const 文档 = 窗.document
const 点 = (el) => el?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
const 设值 = (el, v) => {
  const setter = Object.getOwnPropertyDescriptor(窗.HTMLInputElement.prototype, 'value').set
  setter.call(el, v)
  el.dispatchEvent(new 窗.Event('input', { bubbles: true }))
}
const 调过 = (...项) => 调用.some((x) => 项.every((v, i) => x[i] === v))
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')

点(文档.querySelector('.workspace > .panelbtn'))
await 等到(() => 文档.querySelector('.wb') !== null)
查(失败们, 文档.querySelector('.wb-newweb') !== null, '页签栏有「新建网页页签」按钮')
点(文档.querySelector('.wb-newweb'))
await 等到(() => 文档.querySelector('.wb-web') !== null)
查(失败们, 文档.querySelector('.wb-addr') !== null, '浏览器页签有地址栏')
查(失败们, 文档.querySelector('.wb-kind')?.textContent === '浏览器', '头部徽标写浏览器')
查(失败们, 调过('开', 't1', 'about:blank'), '开视图交给壳（about:blank）')
查(失败们, 调用.some((x) => x[0] === '设框' && x[1] === 't1' && typeof x[2] === 'object'), '占位框报给壳')
查(失败们, 调过('设可见', 't1', true), '当前页签视图显示')

// 地址栏输入并回车 → 导航 go
const 栏 = 文档.querySelector('.wb-addr')
设值(栏, 'example.com')
await 待(30)
文档.querySelector('.wb-webbar').dispatchEvent(new 窗.Event('submit', { bubbles: true, cancelable: true }))
await 待(50)
查(失败们, 调过('导航', 't1', 'go', 'example.com'), '地址栏回车发导航 go')

// 壳推进来导航事件：标题/地址/可前进可后退
发事件({ id: 't1', 类型: '载入中' })
发事件({ id: 't1', 类型: '导航', 地址: 'https://example.com/', 标题: 'Example', 可后退: false, 可前进: true })
await 待(50)
查(失败们, 文档.querySelector('.wb-addr')?.value === 'https://example.com/', '地址栏跟着导航地址走')
查(失败们, 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === 'Example', '页签标题跟着页面标题走')
const 按钮们 = [...文档.querySelectorAll('.wb-webbtn')]
查(失败们, 按钮们.length === 3, '有后退/前进/刷新三个按钮')
查(失败们, 按钮们[0].disabled === true, '不能后退时后退按钮灰掉')
查(失败们, 按钮们[1].disabled === false, '能前进时前进按钮可点')
点(按钮们[1])
await 待(30)
查(失败们, 调过('导航', 't1', 'forward'), '点前进发 forward')
发事件({ id: 't1', 类型: '就绪' })
await 待(30)
点(按钮们[2])
await 待(30)
查(失败们, 调过('导航', 't1', 'reload'), '点刷新发 reload')

// 打开浏览抽屉（盖在工作台上）→ 原生视图藏起来；收起 → 再显示
点(文档.querySelector('.wb-browse-toggle'))
await 待(80)
查(失败们, 调过('设可见', 't1', false), '抽屉盖上来时视图隐藏')
点(文档.querySelector('.wb-browse-head .wb-btn'))
await 待(80)
查(失败们, 调用.filter((x) => x[0] === '设可见' && x[1] === 't1' && x[2] === true).length >= 2, '抽屉收起视图再显示')

// 新建第二个网页页签（第一个已经导航到 example，不重复）
点(文档.querySelector('.wb-newweb'))
await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '新网页')
查(失败们, 调过('开', 't2', 'about:blank'), '第二个网页页签开新视图')
查(失败们, 调用.some((x) => x[0] === '设可见' && x[1] === 't1' && x[2] === false), '切走后旧视图隐藏')
// 关掉第二个 → 通知壳关视图
点(文档.querySelector('.wb-tab.on .wb-tab-x'))
await 待(60)
查(失败们, 调过('关', 't2'), '关网页页签要通知壳关视图')
查(失败们, 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === 'Example', '关掉后回到前一个页签')

// ── M3：接管开关 / 长命操作中 / 我来 / 锁焦点 / 长命开页签与关页签 ──
查(失败们, 文档.querySelector('.wb-perm-t') === null, '默认「只给我看」：没有「长命可操作」标记')
查(失败们, 文档.querySelector('.wb-perm-btn')?.textContent === '让长命操作', '默认显示「让长命操作」按钮')
点(文档.querySelector('.wb-perm-btn'))
await 待(40)
查(失败们, 调过('设可操作', 't1', true), '点「让长命操作」通知壳放开权限')
发事件({ id: 't1', 类型: '可操作', 可操作: true })
await 待(60)
查(失败们, 文档.querySelector('.wb-perm.on') !== null, '放开后开关区带 on 标记')
查(失败们, 文档.querySelector('.wb-perm-t')?.textContent === '长命可操作', '放开后显示「长命可操作」')
查(失败们, 文档.querySelector('.wb-perm-btn')?.textContent === '我来', '放开后按钮变「我来」接管')
发事件({ id: 't1', 类型: '操作中', 开: true })
await 待(60)
查(失败们, 文档.querySelector('.wb-perm-t')?.textContent === '长命操作中', '长命操作时显示「长命操作中」')
查(失败们, 文档.querySelector('.wb-tab.on .wb-tab-src')?.textContent === '长命操作中', '页签条上显示「长命操作中」')
点(文档.querySelector('.wb-perm-btn'))
await 待(40)
查(失败们, 调过('设可操作', 't1', false), '点「我来」收回权限')
发事件({ id: 't1', 类型: '操作中', 开: false })
发事件({ id: 't1', 类型: '可操作', 可操作: false })
await 待(60)
查(失败们, 文档.querySelector('.wb-perm-t') === null && 文档.querySelector('.wb-perm-btn')?.textContent === '让长命操作', '收回后回到「只给我看」')

// 锁住当前页签：长命开新页签不抢焦点
点(文档.querySelector('.wb-lockbtn'))
await 待(50)
查(失败们, 文档.querySelector('.wb-lockbtn.on') !== null, '点锁按钮后页签锁住')
发事件({ id: 'm1', 类型: '开页签', 地址: 'https://example.org/', 标题: '长命开的', 来源: '长命', 可操作: true, 状态: '载入中' })
await 待(100)
查(失败们, 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === 'Example', '锁住当前页签时，长命开的页签不抢当前')
查(失败们, [...文档.querySelectorAll('.wb-tab-name')].some((x) => x.textContent === '长命开的'), '长命开的页签还是加进页签条')
// 解锁后聚焦页签事件能切过去，并以「可操作」挂载视图
点(文档.querySelector('.wb-lockbtn.on'))
await 待(50)
发事件({ id: 'm1', 类型: '聚焦页签' })
await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '长命开的', 1500)
查(失败们, 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '长命开的', '解锁后长命调工具会切到它的页签')
查(失败们, 调过('开', 'm1', 'https://example.org/', true), '长命页签挂载时把「可操作」同步给壳')
查(失败们, 文档.querySelector('.wb-perm-t')?.textContent === '长命可操作', '长命页签默认带「长命可操作」')
发事件({ id: 'm1', 类型: '操作中', 开: true })
await 待(60)
查(失败们, 文档.querySelector('.wb-perm-t')?.textContent === '长命操作中', '长命操作 m1 时显示操作中')
// 长命关页签：界面页签消失，壳视图也收掉
发事件({ id: 'm1', 类型: '关页签' })
await 待(120)
查(失败们, 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === 'Example', '长命关页签后回到前一个页签')
查(失败们, 调过('关', 'm1'), '页签没了要通知壳关视图')

收尾(失败们, '浏览器页签')
