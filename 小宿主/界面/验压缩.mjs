// 手动收的前端那条路（2026-12-25；2026-12-27 改为摘要机候选、主脑审）：
//   历史里有待压 → 页面一开就看见状态条；
//   流里的 compact 状态事件 → 状态条跟着变；
//   软线提醒点「收一段」→ POST /compact，盯着 /compact/status 到收手，状态条换成「摘要机写稿、主脑已收」。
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

const 开始时 = { 待压: true, 摘要稿: false, 阶段: '待写候选', 起: 41, 止: 60, 条数: 3, token: 50000, 短: '', 稿字: 0, 写者: '' }
const 流里态 = { 待压: true, 摘要稿: false, 阶段: '待主脑审', 起: 42, 止: 70, 条数: 4, token: 60000, 短: '', 稿字: 520, 写者: '摘要机' }
const 写好态 = { 待压: true, 摘要稿: true, 阶段: '已定稿', 起: 42, 止: 70, 条数: 4, token: 60000, 短: '摘要机候选版', 稿字: 620, 写者: '摘要机', 审者: '主脑' }
let 历史态 = 开始时
let compact次 = 0
let 状态次 = 0
let 收体 = null
const 盘里 = []

function 造流() {
  const 段们 = [
    { kind: 'text', delta: '到线了。' },
    { kind: 'compact', 阶段: '状态', 压缩态: 流里态 },
    { kind: 'nudge', 估: 520000, 软线: 500000, 硬线: 550000 },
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

窗.alert = (话) => 盘里.push('alert:' + 话)
窗.fetch = async (u, o) => {
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [], 压缩态: 历史态 }) }
  if (a.includes('/sessions')) return { ok: true, json: async () => ({ 会话们: [], 当前号: '' }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  if (a.includes('/plugin-tier')) return { ok: true, json: async () => ({ 档位: '只读' }) }
  if (a.includes('/sandbox')) return { ok: true, json: async () => ({ 档数: { 开: false, 模式: 'read-only' } }) }
  if (a.includes('/chat')) return 造流()
  if (a.includes('/compact/status')) {
    状态次 += 1
    if (状态次 === 1) return { ok: true, json: async () => ({ ok: true, 在收: true, 上次: null, 压缩态: 流里态 }) }
    return { ok: true, json: async () => ({ ok: true, 在收: false, 上次: { 状态: '稿好' }, 压缩态: 写好态 }) }
  }
  if (a.includes('/compact') && o?.method === 'POST') {
    compact次 += 1
    收体 = JSON.parse(String(o?.body ?? '{}'))
    历史态 = 写好态
    return { ok: true, json: async () => ({ ok: true, 开始: true }) }
  }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验压缩') } }
窗.eval(readFileSync(产物, 'utf8'))
await new Promise((r) => setTimeout(r, 800))

const 失败们 = []
查(失败们, 查新鲜(join(这里, 'src'), 产物).新鲜, '产物比源码新（改了源码要先打包）')
const 文档 = 窗.document
const 条0 = 文档.querySelector('.compactbar')?.textContent ?? ''
查(失败们, 条0.includes('待压 seq 41–60'), '页面一开就从历史画出压缩态（实际：' + 条0 + '）')
查(失败们, 条0.includes('等着摘要机写候选'), '历史里是待写候选的状态')
查(失败们, 文档.querySelector('.nudgeb') === null, '没有软线提醒时不画收段按钮')

// 发一轮，流里带 compact 状态 + nudge
const 框 = 文档.querySelector('textarea')
const 按钮 = 文档.querySelector('.sendbtn')
if (!框 || !按钮) { console.log('✗ 找不到输入框或发送按钮'); process.exit(1) }
const 设值 = Object.getOwnPropertyDescriptor(窗.HTMLTextAreaElement.prototype, 'value').set
设值.call(框, '到线了')
框.dispatchEvent(new 窗.Event('input', { bubbles: true }))
await new Promise((r) => setTimeout(r, 100))
按钮.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await new Promise((r) => setTimeout(r, 800))
const 条1 = 文档.querySelector('.compactbar')?.textContent ?? ''
查(失败们, 条1.includes('待压 seq 42–70') && 条1.includes('4 条') && 条1.includes('60k token') && 条1.includes('摘要机候选已写（520 字），等主脑审'), '流里的 compact 状态事件把状态条刷新了（实际：' + 条1 + '）')
const 收钮 = 文档.querySelector('.nudgeb')
查(失败们, 收钮 !== null && 收钮.textContent === '收一段' && !收钮.disabled, '软线提醒上有能点的「收一段」')

// 点「收一段」：POST /compact → 轮询状态 → 状态条换成定稿，提醒收掉，按钮恢复
收钮?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await new Promise((r) => setTimeout(r, 350))
查(失败们, compact次 === 1, '点了会 POST /compact 一次（实际 ' + compact次 + ' 次）')
查(失败们, 收体 !== null && Object.keys(收体).length === 0, 'POST /compact 体是空的（参数由后端定）')
查(失败们, 状态次 >= 1, '点了会盯 /compact/status（实际 ' + 状态次 + ' 次）')
await new Promise((r) => setTimeout(r, 1300))
const 条2 = 文档.querySelector('.compactbar')?.textContent ?? ''
查(失败们, 条2.includes('摘要机写稿、主脑已收（620 字）') && 条2.includes('下一轮开头过账替换'), '收手后状态条换成定稿（实际：' + 条2 + '）')
查(失败们, 状态次 >= 2, '轮询到在收 false 才收手（实际 ' + 状态次 + ' 次）')
查(失败们, 文档.querySelector('.nudge') === null, '点完提醒收掉了')
查(失败们, 文档.querySelector('.nudgeb') === null, '提醒上的按钮没了')
查(失败们, !盘里.some((x) => x.startsWith('alert:')), '全程没有弹错误提示（实际：' + 盘里.join(' | ') + '）')

收尾(失败们)
