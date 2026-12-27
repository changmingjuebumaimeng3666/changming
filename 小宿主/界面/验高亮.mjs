// 代码高亮（2026-12-27）：工作台纯文预览 + Markdown 明确语言围栏 + 缓存/安全/主题。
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
async function 等到(条件, 毫秒 = 3500) {
  const 起 = Date.now()
  while (Date.now() - 起 < 毫秒) {
    if (条件()) return true
    await 待(25)
  }
  return 条件()
}

// —— 工作台假文件：真实源码里的字面 HTML、超大块、超长行都走一遍 ——
const js源 = [
  '// 演示：注释与字符串里的 HTML 只当文字',
  'const count = 42;',
  'const tag = "<script>window.__pwned = 1</script>";',
  'export function greet(name) {',
  '  return `hello ${name}`;',
  '}',
].join('\n')
const py源 = [
  '# Python 注释',
  'def greet(name):',
  '    return "hi" if name else 42',
].join('\n')
const json源 = '{"name":"长命","n":42,"ok":true}'
const xml源 = '<?xml version="1.0"?>\n<book id="1"><title>长命</title></book>'
const 超大源 = ('// ' + 'x'.repeat(95) + '\n').repeat(1050)
const 超长行源 = 'const s = "' + 'x'.repeat(2100) + '";'
const 未知源 = 'const notHighlighted = 42; // 未知后缀不猜'
const 文本源 = '这是普通文本，不该出现任何高亮标签：<b>保留字面</b>。'
const 文件们 = {
  '演示.js': { 种: 'text', 文本: js源 },
  '脚本.py': { 种: 'text', 文本: py源 },
  '未知.xyz': { 种: 'text', 文本: 未知源 },
  '说明.txt': { 种: 'text', 文本: 文本源 },
  '超大.js': { 种: 'text', 文本: 超大源 },
  '超长行.js': { 种: 'text', 文本: 超长行源 },
  '数据.json': { 种: 'text', 文本: json源 },
  '页面.xml': { 种: 'text', 文本: xml源 },
}
const 根 = 'E:\\长命\\工作篮'
const 根项们 = Object.keys(文件们).map((名) => ({ 名, 目录: false }))

// —— 对话里的 Markdown：显式语言才亮，未知/无标注/纯文保持原文 ——
const js围栏 = [
  'const n = 42; // hl-js-comment',
  'const s = "<script>window.__pwned = 1</script>";',
  'function greet(name) { return name; }',
].join('\n')
const py围栏 = [
  'def greet(name):',
  '    # hl-py-comment',
  '    return "hi" if name else 42',
].join('\n')
const 未知围栏 = 'const plainUnknown = 42; // 不亮'
const 无标注围栏 = 'const plainNoLang = 42; // 不亮'
const 纯文围栏 = 'const plainTextLang = 42; // 不亮'
const 标记原文 = [
  '# HLSMOKE-MAIN',
  '',
  '```js',
  js围栏,
  '```',
  '',
  '```python',
  py围栏,
  '```',
  '',
  '```unknown',
  'const plainUnknown = 42; // 不亮',
  '```',
  '',
  '```',
  'const plainNoLang = 42; // 不亮',
  '```',
  '',
  '```text',
  'const plainTextLang = 42; // 不亮',
  '```',
  '',
  '```powershell',
  'Write-Host "ok" # hl-ps-comment',
  '```',
  '',
  '```json',
  '{"a": 1}',
  '```',
  '',
  '```xml',
  '<div class="x">你好</div>',
  '```',
  '',
  '```typescript',
  'const n: number = 1',
  '```',
  '',
  'HLSMOKE-END',
].join('\n')

// 每块约 70015 字符：前两块 140030 可亮，第三块会越过整体 200000 上限。
const 累计小块 = ('// ' + 'x'.repeat(91) + '\n').repeat(737)
const 累计原文 = ['HLSMOKE-CUMULATIVE', '', '```js', 累计小块, '```', '', '```js', 累计小块, '```', '', '```js', 累计小块, '```', '', 'HLSMOKE-CUMULATIVE-END'].join('\n')
const 历史文 = [
  { role: 'user', parts: [{ type: 'text', text: '看一眼高亮' }] },
  { role: 'assistant', parts: [{ type: 'text', text: 标记原文 }] },
  { role: 'assistant', parts: [{ type: 'text', text: 累计原文 }] },
]

const 取过 = []
窗.fetch = async (u) => {
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: 历史文 }) }
  if (a.includes('/artifact') || a.includes('/preview')) {
    const p = decodeURIComponent(a.split('path=')[1] ?? '')
    取过.push(p)
    const 名 = p.split(/[\\/]/).pop()
    const 文 = 文件们[名]
    if (!文) return { ok: true, json: async () => ({ ok: false, 错误: '假文件里没有：' + 名 }) }
    return { ok: true, json: async () => ({ ok: true, 路径: p, 名, 种: 文.种, 字节: 文.文本.length, 文本: 文.文本 }) }
  }
  if (a.includes('/list')) return { ok: true, json: async () => ({ ok: true, 路径: 根, 根, 上: '', 项们: 根项们 }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验高亮') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await 待(900)

const 失败们 = []
const 文档 = 窗.document
const 点 = (el) => el?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')
查(失败们, 窗.__pwned === undefined, '启动与 Markdown 渲染都没执行代码里的脚本载荷')

// —— 一、Markdown：逐块认显式语言，未知/无标注保持 marked 纯文 ——
const 文们 = [...文档.querySelectorAll('.bubble .md')]
const 文 = 文们.find((x) => x.textContent.includes('HLSMOKE-MAIN'))
查(失败们, 文 !== undefined, '带围栏的 Markdown 对话已渲染')
const 找码 = (源) => [...(文?.querySelectorAll('pre > code') ?? [])].find((c) => c.textContent.includes(源))

const js码 = 找码('hl-js-comment')
查(失败们, js码?.classList.contains('hljs') === true && js码?.classList.contains('language-javascript') === true, 'js 围栏标成 hljs language-javascript')
查(失败们, js码?.textContent === js围栏 + '\n', 'js 围栏 textContent 与原文逐字一致（含围栏的尾换行）')
for (const 类 of ['hljs-keyword', 'hljs-number', 'hljs-comment', 'hljs-string', 'hljs-title']) {
  查(失败们, js码?.querySelector('.' + 类) !== null, `js 围栏出现 .${类}`)
}
查(失败们, 文?.querySelector('script, iframe, img, svg, [onerror], [onload]') === null, 'Markdown 没有 script/iframe/img/svg/事件属性')
查(失败们, [...(js码?.querySelectorAll('*') ?? [])].every((el) => el.tagName === 'SPAN' && el.className.startsWith('hljs-')), 'js 高亮 DOM 只有 span.hljs-*')

const py码 = 找码('hl-py-comment')
查(失败们, py码?.classList.contains('language-python') === true, 'python 围栏标成 language-python')
查(失败们, py码?.textContent === py围栏 + '\n', 'python 围栏原文完整')
查(失败们, [...(py码?.querySelectorAll('.hljs-keyword') ?? [])].some((x) => x.textContent === 'def'), 'Python 的 def 按 Python 关键字着色')
for (const 类 of ['hljs-keyword', 'hljs-comment', 'hljs-string', 'hljs-number']) {
  查(失败们, py码?.querySelector('.' + 类) !== null, `Python 围栏出现 .${类}`)
}

for (const [名, 源] of [['unknown', 未知围栏], ['无标注', 无标注围栏], ['text', 纯文围栏]]) {
  const 码 = 找码(源)
  查(失败们, 码 !== undefined && 码.classList.contains('hljs') === false, `${名} 围栏保持 marked 纯文（不带 hljs）`)
  查(失败们, 码?.textContent === 源 + '\n', `${名} 围栏原文未丢`)
  查(失败们, 码?.querySelector('[class^="hljs"], .hl-kw') === null, `${名} 围栏没有被任何高亮规则染色`)
}

for (const [语言, 标, 源] of [
  ['powershell', 'Write-Host', 'Write-Host "ok" # hl-ps-comment'],
  ['json', '"a"', '{"a": 1}'],
  ['xml', '<div', '<div class="x">你好</div>'],
  ['typescript', 'number', 'const n: number = 1'],
]) {
  const 码 = 找码(标)
  查(失败们, 码?.classList.contains('language-' + 语言) === true && 码?.querySelector('[class^="hljs-"]') !== null, `Markdown 的 ${语言} 围栏真着色`)
  查(失败们, 码?.textContent === 源 + '\n', `${语言} 围栏原文一字不改`)
}

// 同一次渲染的累计上限：前两块亮，第三块退纯文。
const 累计文 = 文们.find((x) => x.textContent.includes('HLSMOKE-CUMULATIVE'))
const 累计码们 = [...(累计文?.querySelectorAll('pre > code') ?? [])]
查(失败们, 累计码们.length === 3, '累计上限用例有三块代码')
查(失败们, 累计码们[0]?.classList.contains('hljs') === true && 累计码们[1]?.classList.contains('hljs') === true, '累计未超 200000：前两块正常着色')
查(失败们, 累计码们[2]?.classList.contains('hljs') === false && 累计码们[2]?.querySelector('[class^="hljs"]') === null, '累计超过 200000：第三块退纯文')
查(失败们, 累计码们[2]?.textContent === 累计小块, '累计退纯文的第三块原文没丢')

// —— 二、渲染源函数：缓存同引用、旧工具四色仍可用、HTML 契约不变 ——
globalThis.window = 窗
globalThis.document = 窗.document
const { 渲染, 高亮代码: 工具旧高亮 } = await import('./src/渲染.js')
const 缓存样例 = '带缓存 **标记**\n\n```js\nconst cached = 1 // c\n```\n\n<script>window.__pwned = 2</script>'
const 头次 = 渲染(缓存样例)
const 再次 = 渲染(缓存样例)
查(失败们, 头次 === 再次 && 头次?.__html === 再次?.__html, '同一 Markdown 重复渲染命中缓存（同一个 __html 对象）')
查(失败们, String(头次.__html).includes('class="hljs language-javascript"') && String(头次.__html).includes('hljs-comment'), '缓存结果是真 hljs，且保留 hljs class')
查(失败们, !String(头次.__html).includes('<script'), 'Markdown 原始 HTML 仍被转义/清洗')
查(失败们, 工具旧高亮('const n = 1 // old').includes('hl-kw'), '工具区旧四色导出仍在（没有误删）')

// —— 三、主题：所有映射选择器进了打包 CSS；六种颜色在两种底色上对比度 ≥ 4.5 ——
const css = readFileSync(join(这里, '..', 'public', 'styles.css'), 'utf8')
const 新样式 = readFileSync(join(这里, 'src', '样式-高亮.css'), 'utf8')
for (const 选择 of ['.高亮代码', '.hljs-keyword', '.hljs-string', '.hljs-comment', '.hljs-number', '.hljs-title', '.hljs-built_in']) {
  查(失败们, css.includes(选择), `打包后的 styles.css 含 ${选择}`)
}
查(失败们, new RegExp(/\.高亮代码\s*\{[^}]*white-space:\s*pre/).test(新样式), '高亮块保持 pre 不折行（超长行横向滚动）')
const 取色 = (名) => new RegExp('--' + 名 + ':\\s*(#[0-9a-fA-F]{6})').exec(css)?.[1]
const 亮度 = (hex) => {
  const 通道 = hex.match(/[\da-f]{2}/gi).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * 通道[0] + 0.7152 * 通道[1] + 0.0722 * 通道[2]
}
const 对比 = (a, b) => (Math.max(亮度(a), 亮度(b)) + 0.05) / (Math.min(亮度(a), 亮度(b)) + 0.05)
const 底们 = { 工作台正文底: 取色('bg'), Markdown代码底: 取色('bg-code') }
for (const 名 of ['hl-kw', 'hl-str', 'hl-cmt', 'hl-num', 'hl-fn', 'hl-type']) {
  const 色 = 取色(名)
  for (const [底名, 底] of Object.entries(底们)) {
    const 比 = 色 && 底 ? 对比(色, 底) : 0
    查(失败们, 比 >= 4.5, `${名} ${色} 对 ${底名} ${底} 对比度 ${比.toFixed(2)}:1 ≥ 4.5`)
  }
}

// —— 四、工作台纯文本预览：按路径认语言；未知/超限退原纯文；切换不串语言 ——
点(文档.querySelector('.workspace > .panelbtn'))
await 等到(() => 文档.querySelector('.wb') !== null)
查(失败们, 文档.querySelector('.wb') !== null, '点「文件」打开工作台')
const 找项 = (名) => [...文档.querySelectorAll('.wb-browse .flitem')].find((x) => (x.textContent ?? '').includes(名))
async function 开文件(名) {
  if (!文档.querySelector('.wb-browse')) {
    点(文档.querySelector('.wb-browse-toggle'))
    await 等到(() => 文档.querySelector('.wb-browse .flitem') !== null)
  }
  await 等到(() => 找项(名) !== undefined)
  点(找项(名))
  await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === 名)
  await 待(120)
}
const 正文 = () => 文档.querySelector('.wb-body')

await 开文件('演示.js')
const js块 = 正文()?.querySelector('pre.pvpre.高亮代码 code.hljs.language-javascript')
查(失败们, js块 !== null && js块 !== undefined, '工作台 .js 页签按扩展名真着色')
查(失败们, js块?.textContent === js源, '工作台 JS 高亮后 textContent 与源文件逐字一致')
for (const 类 of ['hljs-keyword', 'hljs-comment', 'hljs-string', 'hljs-number', 'hljs-title']) {
  查(失败们, js块?.querySelector('.' + 类) !== null, `工作台 JS 出现 .${类}`)
}
查(失败们, 正文()?.querySelector('script, img, iframe, svg, [onerror], [onload]') === null, '工作台高亮没有可执行节点或事件属性')
查(失败们, [...(js块?.querySelectorAll('*') ?? [])].every((el) => el.tagName === 'SPAN' && el.className.startsWith('hljs-')), '工作台高亮 DOM 只有 span.hljs-*')
const js首样 = 正文()?.querySelector('pre.高亮代码')?.innerHTML

await 开文件('脚本.py')
const py块 = 正文()?.querySelector('pre.pvpre.高亮代码 code.hljs.language-python')
查(失败们, py块 !== null && py块 !== undefined && py块.textContent === py源, '切到 .py：language-python 且原文完整')
查(失败们, [...(py块?.querySelectorAll('.hljs-keyword') ?? [])].some((x) => x.textContent === 'def'), '工作台 Python 的 def 按 Python 着色')
for (const 类 of ['hljs-keyword', 'hljs-comment', 'hljs-string', 'hljs-number']) {
  查(失败们, py块?.querySelector('.' + 类) !== null, `工作台 Python 出现 .${类}`)
}

for (const [名, 源] of [['未知.xyz', 未知源], ['说明.txt', 文本源]]) {
  await 开文件(名)
  const 块 = 正文()?.querySelector('pre')
  查(失败们, 块?.classList.contains('pvpre') === true && 块?.classList.contains('高亮代码') === false, `${名} 保持原纯文 <pre class=pvpre>`)
  查(失败们, 块?.textContent === 源, `${名} 文本完整`)
  查(失败们, 块?.querySelector('[class^="hljs"], code, script, b') === null, `${名} 没有高亮标记/富 HTML 注入`)
  查(失败们, 正文()?.querySelector('.wb-err') === null, `${名} 不报错不白屏`)
}

const 回签 = [...文档.querySelectorAll('.wb-tab .wb-tab-main')].find((x) => x.querySelector('.wb-tab-name')?.textContent === '演示.js')
点(回签)
await 等到(() => 文档.querySelector('.wb-tab.on .wb-tab-name')?.textContent === '演示.js')
await 待(120)
查(失败们, 正文()?.querySelector('pre.pvpre.高亮代码 code.hljs.language-javascript')?.textContent === js源, 'JS → Python → 未知 → 回 JS，仍正确着色且原文一致')
查(失败们, 正文()?.querySelector('pre.高亮代码')?.innerHTML === js首样, '切回 JS 重复渲染 HTML 稳定（无旧语言缓存污染）')

await 开文件('超大.js')
const 大块 = 正文()?.querySelector('pre')
查(失败们, 大块?.classList.contains('高亮代码') === false && 大块?.querySelector('[class^="hljs"]') === null, '超大 JS（>100000 字符）退纯文，不带高亮 class')
查(失败们, 大块?.textContent === 超大源 && 正文()?.querySelector('.wb-err') === null, '超大文件原文完整、不报错')

await 开文件('超长行.js')
const 长块 = 正文()?.querySelector('pre')
查(失败们, 长块?.classList.contains('高亮代码') === false && 长块?.querySelector('[class^="hljs"]') === null, '超长单行 JS（>2000 字符）退纯文')
查(失败们, 长块?.textContent === 超长行源 && 正文()?.querySelector('.wb-err') === null, '超长行原文完整、不报错')

await 开文件('数据.json')
const json块 = 正文()?.querySelector('pre.pvpre.高亮代码 code.hljs.language-json')
查(失败们, json块 !== null && json块 !== undefined && json块.textContent === json源, '工作台 .json 页签真着色且原文完整')
for (const 类 of ['hljs-attr', 'hljs-string', 'hljs-number', 'hljs-literal']) {
  查(失败们, json块?.querySelector('.' + 类) !== null, `工作台 JSON 出现 .${类}`)
}

await 开文件('页面.xml')
const xml块 = 正文()?.querySelector('pre.pvpre.高亮代码 code.hljs.language-xml')
查(失败们, xml块 !== null && xml块 !== undefined && xml块.textContent === xml源, '工作台 .xml 页签真着色且原文完整')
for (const 类 of ['hljs-tag', 'hljs-name', 'hljs-attr', 'hljs-string']) {
  查(失败们, xml块?.querySelector('.' + 类) !== null, `工作台 XML 出现 .${类}`)
}
查(失败们, 正文()?.querySelector('.wb-err') === null, '工作台全程没有渲染错误')

console.log(`ℹ 打包统计：bundle.js ${readFileSync(join(这里, '..', 'public', 'bundle.js')).length} 字节；styles.css ${Buffer.byteLength(css)} 字节`)
收尾(失败们)
