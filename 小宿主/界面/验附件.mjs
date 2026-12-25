// 附件点开预览（2026-12-25）：拖进输入框的文件卡片 / 缩略图点一下，在右侧工作台渲染。
// 钉这几件事：
//   1. 桌面等允许根外的真实路径：先静默试 /artifact（失败不弹错），再懒拷一份到工作篮\附件，再开预览；
//   2. 允许根内的文件：直接开预览，不拷贝；
//   3. 纯浏览器（拿不到真实路径）：拖进来就上传，点开直接用上传后的路径预览；
//   4. 点移除按钮 × 只删卡片，不触发预览。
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

// 桌面壳的「本机路径」：测试文件带 本机路 字段就返回它，否则当浏览器环境回空
窗.壳 = { 是壳: true, 本机路径: (f) => f?.本机路 ?? '' }

const 上传们 = []
const 取过 = []
const 通知们 = []
窗.fetch = async (u, 选项) => {
  const a = String(u)
  if (a.includes('/upload')) {
    const 名 = decodeURIComponent(String(选项?.headers?.['x-file-name'] ?? ''))
    上传们.push(名)
    const 路 = 'E:\\长命\\工作篮\\附件\\' + 上传们.length + '-' + 名
    return { ok: true, json: async () => ({ ok: true, 路径: 路, 名, 字节: 16 }) }
  }
  if (a.includes('/artifact')) {
    const 路 = decodeURIComponent(a.split('path=')[1] ?? '')
    取过.push(路)
    if (路.includes('工作篮\\附件')) {
      const 名 = 路.split('\\').pop()
      if (名.endsWith('.png')) return { ok: true, json: async () => ({ ok: true, 路径: 路, 名, 种: 'image', 字节: 100 }) }
      return { ok: true, json: async () => ({ ok: true, 路径: 路, 名, 种: 'markdown', 字节: 16, 文本: '# 拖进来的标题\n\n正文' }) }
    }
    if (路.includes('仓内')) return { ok: true, json: async () => ({ ok: true, 路径: 路, 名: '仓内.md', 种: 'markdown', 字节: 16, 文本: '# 仓内文档' }) }
    return { ok: false, json: async () => ({ ok: false, 错误: '这个路径不在允许范围里' }) }
  }
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [] }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验附件') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await 待(600)

const 失败们 = []
const 文档 = 窗.document
const 点 = (el) => el?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
const 文本 = (sel) => 文档.querySelector(sel)?.textContent ?? ''
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')

/** 造一个假 File（够 收件.js 用：name / type / size / arrayBuffer） */
function 造文件(名, 内容字, 型 = '', 本机路 = '') {
  const 缓 = new TextEncoder().encode(内容字)
  return { name: 名, type: 型, size: 缓.length, arrayBuffer: async () => 缓.buffer.slice(0), 本机路 }
}
function 拖进来(文件们) {
  const ev = new 窗.Event('drop', { bubbles: true, cancelable: true })
  Object.defineProperty(ev, 'dataTransfer', { value: { files: 文件们 } })
  窗.dispatchEvent(ev)
}

// 一、桌面上的 MD：拖进来 → 卡片 → 点一下 → 懒拷贝 → 在工作台渲染
拖进来([造文件('内嵌工作台施工方案.md', '# 拖进来的标题\n\n正文', 'text/markdown', 'C:\\Users\\tester\\Desktop\\内嵌工作台施工方案.md')])
await 等到(() => 文档.querySelector('.pendfile') !== null)
查(失败们, 文本('.pendfile').includes('内嵌工作台施工方案.md'), '拖进来的文档出现在待发区')
查(失败们, 上传们.length === 0, '拖进来时还不拷贝（保留原路径）')
点(文档.querySelector('.pendfile'))
await 等到(() => 文档.querySelector('.wb') !== null && 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '内嵌工作台施工方案.md')
查(失败们, 取过[0] === 'C:\\Users\\tester\\Desktop\\内嵌工作台施工方案.md', '先试原路径')
查(失败们, 上传们.length === 1 && 上传们[0] === '内嵌工作台施工方案.md', '原路径看不了才拷一份到附件')
查(失败们, 取过.some((x) => x.includes('工作篮\\附件') && x.includes('内嵌工作台施工方案.md')), '再用附件里的副本去 /artifact')
查(失败们, 文本('.wb-tab.on .wb-tab-name') === '内嵌工作台施工方案.md', '工作台开了文档页签')
查(失败们, 文本('.wb-head .wb-kind') === 'Markdown', '头里徽标写 Markdown')
查(失败们, 文本('.wb-body .md').includes('拖进来的标题'), 'Markdown 在右侧渲染出来')
查(失败们, 文档.querySelector('.wb-body .wb-err') === null, '静默试原路径失败不弹错')
// 再点一次：走 预览路径，不再上传
点(文档.querySelector('.pendfile'))
await 待(150)
查(失败们, 上传们.length === 1, '同一个附件再点不重复拷贝')

// 二、允许根内的文件：直接开预览，不拷贝
拖进来([造文件('仓内.md', '# 仓内文档', 'text/markdown', 'E:\\长命\\工作篮\\仓内.md')])
await 等到(() => [...文档.querySelectorAll('.pendfile')].length === 2)
点([...文档.querySelectorAll('.pendfile')][1])
await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '仓内.md')
查(失败们, 上传们.length === 1, '允许根内的文件不拷贝')
查(失败们, 文本('.wb-body .md').includes('仓内文档'), '仓内文档直接渲染')

// 三、纯浏览器（拿不到真实路径）：拖进来就上传；点开直接用上传路径
拖进来([造文件('浏览器里的.md', '# 浏览器上传', 'text/markdown', '')])
await 等到(() => [...文档.querySelectorAll('.pendfile')].length === 3)
查(失败们, 上传们.length === 2 && 上传们[1] === '浏览器里的.md', '没真实路径时拖进来就上传')
点([...文档.querySelectorAll('.pendfile')][2])
await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '浏览器里的.md')
查(失败们, 上传们.length === 2, '浏览器上传的附件点开不再上传')
查(失败们, 文本('.wb-body .md').includes('拖进来的标题'), '浏览器上传的 Markdown 也渲染')

// 四、图片缩略图也能点开（桌面图片：同样懒拷贝）
拖进来([造文件('桌面图.png', 'x', 'image/png', 'C:\\Users\\tester\\Desktop\\桌面图.png')])
await 等到(() => 文档.querySelector('.pend img') !== null)
点(文档.querySelector('.pend img'))
await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '桌面图.png')
查(失败们, 上传们.length === 3 && 上传们[2] === '桌面图.png', '桌面图片点开时懒拷一份')
查(失败们, 文档.querySelector('.wb-body img.pvimg') !== null, '图片页签直接出 <img>')

// 五、× 只移除，不触发预览
const 取过前 = 取过.length
拖进来([造文件('不要预览.md', '# 不打开', 'text/markdown', 'C:\\Users\\tester\\Desktop\\不要预览.md')])
await 等到(() => [...文档.querySelectorAll('.pendfile')].length >= 4)
const 卡们 = [...文档.querySelectorAll('.pendfile')]
const 要删 = 卡们.find((x) => (x.textContent ?? '').includes('不要预览.md'))
点(要删?.querySelector('button'))
await 待(120)
查(失败们, ![...文档.querySelectorAll('.pendfile')].some((x) => (x.textContent ?? '').includes('不要预览.md')), '点 × 移除了卡片')
查(失败们, 取过.length === 取过前, '点 × 不触发预览请求')

收尾(失败们)
