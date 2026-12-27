// 检查点的界面闭环（2026-12-27）：
//   对话里看得到安全网状态 → 检查点页列点、展开明细 → 预览后确认退回；
//   手动打点必须给路径 → 主脑工具发来的确认请求在对话页/别的页都会弹壳根确认框。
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
窗.confirm = () => true

const 点 = {
  id: 'cp-auto-1', kind: 'auto', title: '自动检查点', createdAt: Date.now() - 60000,
  fileCount: 1, totalBytes: 12, trigger: 'write_file', complete: true,
}
const 调用们 = []
let 预览次 = 0
let 退回次 = 0
let 退体 = null
let 决体 = null
let 打点体 = null
const 盘里 = []
窗.alert = (话) => 盘里.push('alert:' + 话)

function 流回(事件们) {
  const 文 = 事件们.map((o) => 'data: ' + JSON.stringify(o) + '\n\n').join('') + 'data: [DONE]\n\n'
  const 字节 = new TextEncoder().encode(文)
  let 发过 = false
  return { ok: true, body: { getReader() { return { async read() {
    if (发过) return { done: true, value: undefined }
    发过 = true
    return { done: false, value: 字节 }
  } } } } }
}

窗.fetch = async (u, o) => {
  const a = String(u)
  const 方 = String(o?.method ?? 'GET').toUpperCase()
  调用们.push(方 + ' ' + a)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [], 压缩态: null }) }
  if (a.includes('/sessions')) return { ok: true, json: async () => ({ 会话们: [], 当前号: '' }) }
  if (a.includes('/counts')) return { ok: true, json: async () => ({ 数: { 对话: 0, 记忆: 0, 人格: 0, 插件: 0, 内核: 0 } }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  if (a.includes('/plugin-tier')) return { ok: true, json: async () => ({ 档位: '只读' }) }
  if (a.includes('/sandbox')) return { ok: true, json: async () => ({ 档数: { 开: false, 模式: 'read-only' } }) }
  if (a.includes('/checkpoints/list')) return { ok: true, json: async () => ({ ok: true, enabled: true, total: 1, bytes: 12, points: [点] }) }
  // 状态是全宿主家底，列表按当前会话筛；页面概览要跟列表口径一致，不能被别会话的点数带偏。
  if (a.includes('/checkpoints/status')) return { ok: true, json: async () => ({ ok: true, 开: true, 工作篮: 'E:\\长命\\工作篮', 库目录: 'E:\\长命\\工作篮\\.检查点', 点数: 99, 对象字节: 12, 点数明细: { auto: 99, manual: 0, safety: 99 }, 配置: { 单文件上限MB: 20, 总上限MB: 300, 保留份数: 60, 保留天数: 14, 确认等待秒: 120, 强制覆盖外部改动默认: false } }) }
  if (a.includes('/checkpoints/item?')) return { ok: true, json: async () => ({ ok: true, point: { id: 点.id, entries: [{ path: '工作篮/a.md', before: { present: true, size: 10 }, after: { present: true, size: 12 } }, { path: '工作篮/b.md', before: { present: true, size: 5 }, ops: 0 }], skipped: [] } }) }
  if (a.includes('/checkpoints/preview') && 方 === 'POST') {
    预览次 += 1
    return { ok: true, json: async () => ({ ok: true, token: 'tok-ui', pointId: 点.id, kind: 'auto', actions: [{ path: '工作篮/a.md', action: 'restore', before: { present: true, size: 10 }, after: { present: true, size: 12 } }], counts: { restore: 1, delete: 0, noop: 0 }, externalChanged: false }) }
  }
  if (a.includes('/checkpoints/restore') && 方 === 'POST') {
    退回次 += 1
    退体 = JSON.parse(String(o?.body ?? '{}'))
    return { ok: true, json: async () => ({ ok: true, result: { ok: true, restored: 1, deleted: 0, unchanged: 0, safetyId: 'cp-safety-1', message: '已退回 1 个文件，退前保护点已留下' } }) }
  }
  if (a.includes('/checkpoints/create') && 方 === 'POST') {
    打点体 = JSON.parse(String(o?.body ?? '{}'))
    return { ok: true, json: async () => ({ ok: true, id: 'cp-manual-1', fileCount: 1, skipped: [] }) }
  }
  if (a.includes('/checkpoints/decide') && 方 === 'POST') {
    决体 = JSON.parse(String(o?.body ?? '{}'))
    return { ok: true, json: async () => ({ ok: true }) }
  }
  if (a.includes('/chat')) {
    return 流回([
      { kind: 'text', delta: '要退回吗？' },
      { kind: 'checkpoint', 类型: '建档', pointId: 点.id },
      { kind: 'checkpoint询问', 来源: 'tool', 令牌: 'tok-tool', 会话号: '', pointId: 点.id, 点类: 'auto', actions: [{ path: '工作篮/a.md', action: 'restore' }], counts: { restore: 1, delete: 0, noop: 0 }, externalChanged: false, 等待秒: 120 },
    ])
  }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验检查点') } }
窗.eval(readFileSync(产物, 'utf8'))
const 等 = (毫秒 = 120) => new Promise((r) => setTimeout(r, 毫秒))
await 等(800)

const 失败们 = []
查(失败们, 查新鲜(join(这里, 'src'), 产物).新鲜, '产物比源码新（改了源码要先打包）')
const 文档 = 窗.document
const 文 = () => 文档.body.textContent
查(失败们, 文档.querySelector('.cpbar')?.textContent.includes('检查点 · 1 个（自动 1）'), '对话顶部有检查点状态条（实际：' + (文档.querySelector('.cpbar')?.textContent ?? '无') + '）')

// 打开检查点页：列表 → 展开明细
const 检查点入口 = [...文档.querySelectorAll('.navitem')].find((x) => x.textContent.includes('检查点'))
查(失败们, !!检查点入口, '侧栏有检查点入口')
检查点入口?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(350)
查(失败们, 文().includes('检查点已开') && 文().includes('自动检查点') && 文().includes('1 个文件'), '检查点页列出状态与自动点')
查(失败们, 文档.querySelector('.cp-overview')?.textContent.startsWith('1个检查点') && !文档.querySelector('.cp-overview')?.textContent.includes('99'), '页面概览跟当前会话列表同口径（不被状态里的全会话总数带偏）')
文档.querySelector('.cp-row')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(250)
查(失败们, 文档.querySelector('.cp-detail')?.textContent.includes('工作篮/a.md'), '点开一行能读检查点明细')
查(失败们, 文档.querySelector('.cp-detail')?.textContent.includes('10 B → 12 B') && 文档.querySelector('.cp-detail')?.textContent.includes('当时：5 B') && !文档.querySelector('.cp-detail')?.textContent.includes('5 B → 不存在'), '没有写后状态的点显示「当时」，不误写成将被删除')

// 预览 → 确认框 → 确认才调 restore
文档.querySelector('.cp-prevbtn')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(250)
const 框 = () => 文档.querySelector('.cp-dialog')
查(失败们, 预览次 === 1 && !!框() && 框().textContent.includes('确认退回检查点') && 框().textContent.includes('a.md'), '预览后弹出确认框，列出将恢复的文件')
查(失败们, 退回次 === 0, '预览完还没动文件（没调 restore）')
框()?.querySelector('.cp-btn.primary')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(300)
查(失败们, 退回次 === 1 && 退体?.token === 'tok-ui' && 退体?.forceExternal === false, '点确认才 POST /restore，带一次性令牌（实际：' + JSON.stringify(退体) + '）')
查(失败们, 文档.querySelector('.cp-result.ok')?.textContent.includes('已退回 1 个文件'), '结果框显示退回数量与退前保护点')
查(失败们, 文档.querySelector('.cp-result.ok')?.textContent.includes('cp-safety-1'), '结果框显示退前保护点 id')
框()?.querySelector('.cp-btn.primary')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(150)
查(失败们, !框(), '结果出来后点关闭能收掉弹框')

// 手动打点：空路径拦住；填了才 POST /create
文档.querySelector('.cp-addbtn')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(200)
const 打点 = 文档.querySelector('.cp-create')
查(失败们, !!打点, '手动打点弹出打点框')
打点?.dispatchEvent(new 窗.Event('submit', { bubbles: true, cancelable: true }))
await 等(250)
查(失败们, 打点?.querySelector('.cp-error')?.textContent.includes('至少要写一个'), '路径留空时不发请求，并在框里说清楚')
查(失败们, 打点体 === null, '空路径没有 POST /create')
const 路框 = 文档.querySelector('#cp-create-paths')
const 名框 = 文档.querySelector('#cp-create-name')
const 设值 = Object.getOwnPropertyDescriptor(窗.HTMLTextAreaElement.prototype, 'value').set
const 设名 = Object.getOwnPropertyDescriptor(窗.HTMLInputElement.prototype, 'value').set
if (名框) { 设名.call(名框, '交稿前'); 名框.dispatchEvent(new 窗.Event('input', { bubbles: true })) }
if (路框) { 设值.call(路框, 'E:\\长命\\工作篮\\a.md'); 路框.dispatchEvent(new 窗.Event('input', { bubbles: true })) }
await 等(100)
打点?.dispatchEvent(new 窗.Event('submit', { bubbles: true, cancelable: true }))
await 等(350)
查(失败们, 打点体?.name === '交稿前' && 打点体?.paths?.[0] === 'E:\\长命\\工作篮\\a.md', '填写后 POST /create 带名字和路径（实际：' + JSON.stringify(打点体) + '）')
查(失败们, !文档.querySelector('.cp-create'), '打点成功后关闭打点框')

// 回到对话页发一轮：SSE 的 checkpoint询问 在壳根弹全局确认框，同意 → /decide
const 对话入口 = [...文档.querySelectorAll('.navitem')].find((x) => x.textContent.includes('对话'))
对话入口?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(250)
const 输框 = 文档.querySelector('textarea')
const 发钮 = 文档.querySelector('.sendbtn')
查(失败们, !!输框 && !!发钮, '对话输入框还在')
const 输值 = Object.getOwnPropertyDescriptor(窗.HTMLTextAreaElement.prototype, 'value').set
if (输框) { 输值.call(输框, '退到刚才那个点'); 输框.dispatchEvent(new 窗.Event('input', { bubbles: true })) }
await 等(80)
发钮?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(500)
const 工具框 = 文档.querySelector('.cp-dialog')
查(失败们, !!工具框 && 工具框.textContent.includes('长命想退回检查点') && 工具框.textContent.includes('同意退回'), 'SSE 的 checkpoint询问 弹出壳根确认框（实际：' + (工具框?.textContent ?? '无') + '）')
工具框?.querySelector('.cp-btn.primary')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(300)
查(失败们, 决体?.token === 'tok-tool' && 决体?.agree === true, '同意后 POST /decide 带令牌（实际：' + JSON.stringify(决体) + '）')
查(失败们, !文档.querySelector('.cp-dialog'), '同意后退回确认框收掉')
查(失败们, !盘里.some((x) => x.startsWith('alert:')), '全程没有弹错误提示（实际：' + 盘里.join(' | ') + '）')

收尾(失败们)
