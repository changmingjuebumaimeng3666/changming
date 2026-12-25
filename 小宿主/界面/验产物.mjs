// 产物渲染（2026-12-25 · M1）：pdf / docx / xlsx / pptx 文字版 / 音视频 / 二进制 卡片，都在工作台里过一遍。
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
async function 等到(条件, 毫秒 = 3000) {
  const 起 = Date.now()
  while (Date.now() - 起 < 毫秒) {
    if (条件()) return true
    await 待(30)
  }
  return 条件()
}

const 根 = 'E:\\长命\\工作篮'
const 项们 = ['报告.pdf', '合同.docx', '账.xlsx', '讲稿.pptx', '录音.wav', '录像.mp4', '旧稿.doc']
  .map((名) => ({ 名, 目录: false }))
const 种类 = {
  '报告.pdf': { 种: 'pdf' },
  '合同.docx': { 种: 'docx' },
  '账.xlsx': { 种: 'xlsx' },
  '讲稿.pptx': { 种: 'pptx', 文本: '【第 1 页】\n你好，长命', 提示: '文字版（未装 LibreOffice，版式不还原）' },
  '录音.wav': { 种: 'audio' },
  '录像.mp4': { 种: 'video' },
  '旧稿.doc': { 种: 'binary', 提示: '老格式 .doc 浏览器里看不了，点「用系统程序打开」' },
}
const 打开过 = []
窗.壳 = { 是壳: true, 打开文件: async (p) => { 打开过.push(p); return { ok: true } } }
窗.JSZip = {}
窗.docx = { renderAsync: async (buf, 盒) => { 盒.innerHTML = '<div class="docx">合同正文</div>' } }
窗.XLSX = {
  read: () => ({ SheetNames: ['汇总'], Sheets: { 汇总: {} } }),
  utils: { sheet_to_json: () => [['项目', '数值'], ['测试', 42]] },
}

窗.fetch = async (u) => {
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [] }) }
  if (a.includes('/artifact') || a.includes('/preview')) {
    const p = decodeURIComponent(a.split('path=')[1] ?? '')
    const 名 = p.split('\\').pop()
    const 补 = 种类[名] ?? { 种: 'text', 文本: '' }
    return { ok: true, json: async () => ({ ok: true, 路径: p, 名, 字节: 1024, ...补 }) }
  }
  if (a.includes('/file')) return { ok: true, arrayBuffer: async () => new ArrayBuffer(0) }
  if (a.includes('/list')) return { ok: true, json: async () => ({ ok: true, 路径: 根, 根, 上: '', 项们 }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验产物') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await 待(500)

const 失败们 = []
const 文档 = 窗.document
const 点 = (el) => el?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')

点(文档.querySelector('.workspace > .panelbtn'))
await 等到(() => 文档.querySelector('.wb') !== null)
查(失败们, 文档.querySelector('.wb') !== null, '点「文件」打开了工作台')

async function 开文件(名) {
  if (文档.querySelector('.wb-browse') === null) {
    点(文档.querySelector('.wb-browse-toggle'))
  }
  await 等到(() => [...文档.querySelectorAll('.wb-browse .flitem')].some((b) => b.textContent.includes(名)))
  const 项 = [...文档.querySelectorAll('.wb-browse .flitem')].find((b) => b.textContent.includes(名))
  点(项)
  await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === 名)
  await 待(60)
}

// pdf：iframe 指向 /file
await 开文件('报告.pdf')
查(失败们, 文档.querySelector('.wb-body iframe.wb-pdf')?.getAttribute('src')?.includes('/file?path=') === true, 'pdf 用 iframe 拉 /file')
查(失败们, 文档.querySelector('.wb-kind')?.textContent === 'PDF', '头部徽标 PDF')

// docx：docx-preview 动态载入后排版进容器（这里全局 mock 替掉真库）
await 开文件('合同.docx')
await 等到(() => (文档.querySelector('.wb-body .wb-docx-box')?.textContent ?? '').includes('合同正文'))
查(失败们, (文档.querySelector('.wb-body .wb-docx-box')?.textContent ?? '').includes('合同正文'), 'docx 排版进容器')

// xlsx：SheetJS 解析成表格
await 开文件('账.xlsx')
await 等到(() => 文档.querySelectorAll('.wb-body .wb-table td').length >= 4)
const 格们 = [...文档.querySelectorAll('.wb-body .wb-table td')].map((x) => x.textContent)
查(失败们, 格们.includes('测试') && 格们.includes('42'), 'xlsx 渲染出表格单元格')

// pptx：文字版 + 提示 + 用系统程序打开原件
await 开文件('讲稿.pptx')
查(失败们, (文档.querySelector('.wb-body .wb-note')?.textContent ?? '').includes('文字版'), 'pptx 顶部明说文字版')
查(失败们, (文档.querySelector('.wb-body .wb-pptx')?.textContent ?? '').includes('【第 1 页】'), 'pptx 显示文字内容')
const 开钮 = 文档.querySelector('.wb-body .wb-openbtn')
查(失败们, 开钮 !== null, 'pptx 有「用系统程序打开原件」按钮')
点(开钮)
await 待(30)
查(失败们, 打开过.some((p) => p.includes('讲稿.pptx')), '点按钮把路径交给壳')

// 音频 / 视频
await 开文件('录音.wav')
查(失败们, 文档.querySelector('.wb-body audio')?.getAttribute('src')?.includes('/file?path=') === true, '音频用 audio 元素')
await 开文件('录像.mp4')
查(失败们, 文档.querySelector('.wb-body video')?.getAttribute('src')?.includes('/file?path=') === true, '视频用 video 元素')

// 老格式：二进制卡片 + 提示 + 打开按钮
await 开文件('旧稿.doc')
查(失败们, (文档.querySelector('.wb-body .wb-bin')?.textContent ?? '').includes('老格式 .doc'), '旧格式显示卡片提示')
const 旧钮 = 文档.querySelector('.wb-body .wb-openbtn')
点(旧钮)
await 待(30)
查(失败们, 打开过.some((p) => p.includes('旧稿.doc')), '旧格式也能交给系统程序打开')

收尾(失败们, '产物渲染')
