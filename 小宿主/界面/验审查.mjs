// 审查页签（2026-12-25 · M4）：/diff 渲染、增删着色与行号、折叠未改块、刷新、工具卡「看改动」、两版对比恢复。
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

// 先放一个恢复出来的「两版对比」审查页签，验证落盘恢复 + 旧/新路径请求。
窗.localStorage.setItem('工作台页签', JSON.stringify({
  v: 1, 当前: 'r0', 序: 0,
  页签们: [{ id: 'r0', 类: '审查', 标题: '两版对比', 路径: 'E:\\长命\\旧.txt → E:\\长命\\新.txt', 基准: '两版', 旧路径: 'E:\\长命\\旧.txt', 新路径: 'E:\\长命\\新.txt', 来源: '我', 用: 1 }],
}))

const 行ct = (开头, 数, 前 = '') => Array.from({ length: 数 }, (_, i) => 前 + 开头 + (i + 1))
const 两版补丁 = [
  'diff --git a/旧.txt b/新.txt',
  'index 1..2 100644',
  '--- a/旧.txt',
  '+++ b/新.txt',
  '@@ -1,3 +1,4 @@',
  ' 一样',
  '-老句子',
  '+新句子',
  '+多一句',
  ' 尾巴',
].join('\n')
const 单补丁 = [
  'diff --git a/示例.txt b/示例.txt',
  '--- a/示例.txt',
  '+++ b/示例.txt',
  '@@ -1,21 +1,21 @@ 主要函数',
  ...行ct('上', 10, ' '),
  '-旧行',
  '+新行',
  ...行ct('下', 10, ' '),
].join('\n')
const 整仓补丁 = [
  'diff --git a/第一.txt b/第一.txt',
  '--- a/第一.txt',
  '+++ b/第一.txt',
  '@@ -1,12 +1,12 @@ 第一处',
  ...行ct('甲', 7, ' '),
  '-老甲',
  '+新甲',
  ...行ct('甲', 4, ' ').map((s) => s),
  '@@ -30,3 +30,4 @@ 第二处',
  ' 乙一',
  '+乙二',
  ' 乙三',
  'diff --git a/第二.txt b/第二.txt',
  '--- a/第二.txt',
  '+++ b/第二.txt',
  '@@ -1,2 +1,2 @@',
  '-旧乙',
  '+新乙',
  ' 尾',
].join('\n')

const diff请求 = []
窗.fetch = async (u) => {
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [
    { role: 'user', parts: [{ type: 'text', text: '改两处' }] },
    { role: 'assistant', parts: [
      { type: 'tool', 名: 'edit_file', 参: JSON.stringify({ path: 'E:\\长命\\示例.txt', old_string: '旧行', new_string: '新行' }), 出: '改好了：E:\\长命\\示例.txt', 态: '完了', 失败: false },
      { type: 'tool', 名: 'edit_file', 参: JSON.stringify({ path: 'E:\\长命\\空.txt', old_string: 'a', new_string: 'a' }), 出: '改好了：E:\\长命\\空.txt', 态: '完了', 失败: false },
      { type: 'tool', 名: 'run_command', 参: JSON.stringify({ 命令: 'echo hi' }), 出: 'hi', 态: '完了', 失败: false },
      { type: 'text', text: '改好了。' },
    ] },
  ] }) }
  if (a.includes('/diff')) {
    const 解 = decodeURIComponent(a)
    diff请求.push(解)
    if (解.includes('旧=')) return { ok: true, json: async () => ({ ok: true, 名: '旧.txt → 新.txt', 基准: '两版', 补丁: 两版补丁, 加: 2, 减: 1, 截了: false }) }
    if (解.includes('空.txt')) return { ok: true, json: async () => ({ ok: true, 名: '空.txt', 基准: 'HEAD', 补丁: '', 加: 0, 减: 0, 截了: false }) }
    if (解.includes('path=')) return { ok: true, json: async () => ({ ok: true, 名: '示例.txt', 基准: 'HEAD', 补丁: 单补丁, 加: 1, 减: 1, 截了: false }) }
    return { ok: true, json: async () => ({ ok: true, 名: '全部改动', 基准: 'HEAD', 补丁: 整仓补丁, 加: 3, 减: 2, 截了: false }) }
  }
  if (a.includes('/list')) return { ok: true, json: async () => ({ ok: true, 路径: 'E:\\长命', 根: 'E:\\长命', 上: '', 项们: [] }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验审查') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await 待(700)

const 失败们 = []
const 文档 = 窗.document
const 点 = (el) => el?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
const 文本 = (sel) => 文档.querySelector(sel)?.textContent ?? ''
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')

// 一、恢复出来的两版对比审查页签：打开工作台就能看到 diff
点(文档.querySelector('.workspace > .panelbtn'))
await 等到(() => 文档.querySelector('.wj-row') !== null)
查(失败们, 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '两版对比', '恢复的是两版对比审查页签')
查(失败们, 文本('.wb-head .wb-kind') === '审查', '头里徽标写审查')
查(失败们, diff请求.some((x) => x.includes('/diff?旧=') && x.includes('&新=')), '两版对比走 /diff?旧=&新=')
查(失败们, 文档.querySelectorAll('.wj-add').length >= 2, '新增行有 wj-add 着色类')
查(失败们, 文档.querySelectorAll('.wj-del').length >= 1, '删除行有 wj-del 着色类')
查(失败们, 文本('.wj-add').includes('新句子'), '新增行内容对')
查(失败们, 文本('.wj-del').includes('老句子'), '删除行内容对')
查(失败们, 文本('.wj-plus') === '＋2' && 文本('.wj-minus') === '－1', '统计写对 +2 / -1')
查(失败们, 文本('.wj-ref') === '两版对比', '基准标着两版对比')
const 行们 = [...文档.querySelectorAll('.wj-row')]
查(失败们, 行们.length === 5, '五行都画出来')
查(失败们, 行们[0].querySelectorAll('.wj-no')[0]?.textContent === '1', '旧行号从 1 开始')
查(失败们, 行们[2].querySelectorAll('.wj-no')[0]?.textContent === '' && 行们[2].querySelectorAll('.wj-no')[1]?.textContent === '2', '增行只标新行号')
查(失败们, 行们[1].querySelectorAll('.wj-no')[1]?.textContent === '', '减行只标旧行号')

// 二、工作台工具栏「看全部未提交改动」→ 整仓 diff（多文件、块间空隙、折叠）
点(文档.querySelector('.wb-revdiff'))
await 等到(() => 文档.querySelectorAll('.wj-file').length === 2)
查(失败们, 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '未提交改动', '整仓审查页签标题')
查(失败们, diff请求.some((x) => x.includes('/diff?base=HEAD') && !x.includes('path=')), '整仓请求不带 path')
查(失败们, [...文档.querySelectorAll('.wj-file')].map((x) => x.textContent).join('|') === '第一.txt|第二.txt', '多文件各有文件名条')
查(失败们, 文档.querySelectorAll('.wj-gap').length === 1 && 文本('.wj-gap').includes('17'), '两个块之间标出折叠的 17 行')
const 折前 = 文档.querySelectorAll('.wj-row').length
查(失败们, 文档.querySelectorAll('.wj-fold').length >= 1 && 文本('.wj-fold').includes('折叠 3 行未改'), '长串未改的行折成一行')
点(文档.querySelector('.wj-fold'))
await 待(60)
查(失败们, 文档.querySelectorAll('.wj-row').length === 折前 + 3, '点折叠条展开 3 行未改')
查(失败们, 文档.querySelector('.wj-fold') === null || !文本('.wj-fold').includes('折叠 3'), '展开后折叠条没了')

// 三、工具卡「看改动」：只有 edit_file / write_file 有入口；点开是单文件审查
const 看改动们 = [...文档.querySelectorAll('.wb-rev-link')]
查(失败们, 看改动们.length === 2, '两个 edit_file 工具卡各有一个「看改动」（run_command 没有）')
点(看改动们[0])
await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '改动 · 示例.txt')
查(失败们, diff请求.some((x) => x.includes('/diff?path=') && x.includes('示例.txt') && x.includes('base=HEAD')), '单文件请求带 path 和 base')
查(失败们, 文本('.wb-head .wb-kind') === '审查', '单文件审查页签也写审查')
查(失败们, 文档.querySelectorAll('.wj-fold').length === 2, '单文件两段长未改都折起来')
// 点块头折叠整个块，再点展开
const 块头 = 文档.querySelector('.wj-hunk')
const 块前行数 = 文档.querySelectorAll('.wj-row').length
点(块头)
await 待(50)
查(失败们, 文档.querySelectorAll('.wj-row').length < 块前行数, '点块头能收起整块')
点(文档.querySelector('.wj-hunk'))
await 待(50)
查(失败们, 文档.querySelectorAll('.wj-row').length === 块前行数, '再点块头展开回来')
// 刷新
const 刷新前 = diff请求.length
点(文档.querySelector('.wj-refresh'))
await 待(120)
查(失败们, diff请求.length === 刷新前 + 1, '点刷新重新读 /diff')

// 四、没有改动的文件：明说没有改动
点([...文档.querySelectorAll('.wb-rev-link')][1])
await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '改动 · 空.txt')
await 等到(() => 文档.querySelector('.wb-body .wb-hint')?.textContent?.includes('没有改动') === true)
查(失败们, 文本('.wb-body .wb-hint').includes('没有改动'), '空改动明说没有改动')
查(失败们, 文档.querySelectorAll('.wb-tab').length === 4, '页签各自开着（对比/整仓/示例/空）')

// 五、同路径同基准不重复开：再点一次「看改动」只是聚焦
点([...文档.querySelectorAll('.wb-rev-link')][0])
await 待(120)
查(失败们, 文档.querySelectorAll('.wb-tab').length === 4, '同一文件同基准重复打开不新增页签')
查(失败们, 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '改动 · 示例.txt', '重复打开聚焦已有审查页签')

收尾(失败们)
