// 代码高亮核心（2026-12-27）：白名单、映射、真着色、限额、安全与降级。
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  高亮限额, 已注册语言, 按路径认语言, 按标注认语言, 着色源码,
} from '../../小宿主/界面/src/高亮.js'

const 首发语言 = ['bash', 'css', 'dos', 'javascript', 'json', 'markdown', 'powershell', 'python', 'sql', 'typescript', 'xml', 'yaml']

/** hljs 只转义源码文字；这里还原成文本，核对 copy/select 不失真。 */
function 还原文本(html) {
  return html.replace(/<[^>]*>/g, '').replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|#x27);/gi, (_, 码) => {
    if (码 === 'amp') return '&'
    if (码 === 'lt') return '<'
    if (码 === 'gt') return '>'
    if (码 === 'quot') return '"'
    if (码.toLowerCase() === '#x27') return "'"
    if (码[0] === '#') return String.fromCodePoint(码[1] === 'x' || 码[1] === 'X' ? parseInt(码.slice(2), 16) : Number(码.slice(1)))
    return ''
  })
}

/** 只允许 span.hljs-* 标签；不能有其它标签或任何事件属性。 */
function 只含高亮标签(t, html) {
  const 标签们 = [...html.matchAll(/<\/?([^>]+)>/g)]
  for (const [整, 体] of 标签们) {
    if (整.startsWith('</')) {
      assert.equal(整, '</span>', '只能有闭合 span')
      continue
    }
    assert.match(体, /^span class="hljs-[a-z0-9_-]+(?: [a-z0-9_-]+)*"$/, '只允许 span.hljs-* 开标签')
    assert.doesNotMatch(体, /\son[a-z]+\s*=/i, '不能带事件属性')
  }
  t.diagnostic(`只有 ${标签们.length} 个高亮 span/闭合标签`)
}

test('高亮限额冻结，注册表恰为首发 12 门（防误引全量）', () => {
  assert.deepEqual(高亮限额, { 单块: 100_000, 单行: 2_000, 每轮总量: 200_000 })
  assert.equal(Object.isFrozen(高亮限额), true)
  assert.deepEqual([...已注册语言], 首发语言)
  assert.equal(new Set(已注册语言).size, 12)
})

test('按路径认语言：全部扩展、大小写、多点、空格、无后缀与未知', () => {
  const 对照 = {
    javascript: ['js', 'mjs', 'cjs', 'jsx'],
    typescript: ['ts', 'mts', 'cts', 'tsx'],
    json: ['json', 'jsonc'],
    bash: ['sh', 'bash', 'zsh'],
    powershell: ['ps1', 'psm1', 'psd1'],
    python: ['py', 'pyw'],
    css: ['css'],
    xml: ['html', 'htm', 'xml', 'svg'],
    markdown: ['md', 'markdown'],
    yaml: ['yml', 'yaml'],
    dos: ['bat', 'cmd'],
    sql: ['sql'],
  }
  for (const [语, 扩展们] of Object.entries(对照)) {
    for (const 扩 of 扩展们) {
      assert.equal(按路径认语言(`E:\\长命\\资料\\示例.${扩}`), 语, `.${扩}`)
      assert.equal(按路径认语言(`/tmp/名字 带空格/demo.${扩.toUpperCase()}`), 语, `.${扩.toUpperCase()}`)
    }
  }
  assert.equal(按路径认语言('D:/a.b/组件套件.TSX'), 'typescript', '目录里有点不干扰')
  assert.equal(按路径认语言('配置.备份.JSONC'), 'json', '多点取最后后缀')
  assert.equal(按路径认语言('only.name.with.dot/noext'), null, '末尾目录没后缀')
  assert.equal(按路径认语言('Dockerfile'), null)
  assert.equal(按路径认语言('.bashrc'), null)
  assert.equal(按路径认语言('日志.jsonl'), null, '.jsonl 暂按纯文')
  assert.equal(按路径认语言('文件.xyz'), null)
  assert.equal(按路径认语言('文件.'), null)
  assert.equal(按路径认语言(''), null)
  assert.equal(按路径认语言(null), null)
  assert.equal(按路径认语言(undefined), null)
})

test('按标注认语言：大小写/前缀/别名，未知与任何输入不越白名单', () => {
  const 命中 = {
    javascript: ['javascript', 'js', 'JS', 'jsx', 'node', ' language-JS ', 'language-javascript'],
    typescript: ['typescript', 'ts', 'TS', 'tsx', 'language-ts'],
    json: ['json', 'jsonc', 'JSON'],
    bash: ['bash', 'sh', 'shell', 'zsh', 'console', 'language-sh'],
    powershell: ['powershell', 'ps1', 'pwsh', 'posh', 'language-pwsh'],
    python: ['python', 'py', 'python3', 'language-Python'],
    css: ['css'],
    xml: ['xml', 'html', 'svg', 'htm', 'language-html'],
    markdown: ['markdown', 'md'],
    yaml: ['yaml', 'yml'],
    dos: ['dos', 'bat', 'cmd', 'batch'],
    sql: ['sql'],
  }
  for (const [语, 名们] of Object.entries(命中)) {
    for (const 名 of 名们) assert.equal(按标注认语言(名), 语, 名)
  }
  for (const 坏 of ['', '   ', 'language-', 'text', 'plaintext', 'mermaid', 'unknown', 'scss', 'less', 'c++', 'js\u0000', 0, 42, null, undefined, {}, ['js']]) {
    assert.equal(按标注认语言(坏), null, String(坏))
  }
  for (const 试 of ['js', 'python', 'powershell', 'mermaid', '', null, {}, 'TOMLL']) {
    const 得 = 按标注认语言(试)
    if (得 !== null) assert.equal(首发语言.includes(得), true, '绝不返回白名单外语言')
  }
})

test('抽检 JS、Python、PowerShell、JSON、Bash：真 token、原文不变且不串语言', (t) => {
  const 样 = {
      javascript: 'const n = 42; // 注释\nconst s = "hi <tag>"',
      python: 'def greet(name):\n    # 注释\n    return "hi" if name else 42',
      powershell: 'function Get-Thing {\n  param([string]$Name)\n  Write-Host "Hi $Name" # 注释\n}',
      json: '{"name":"长命","n":42,"ok":true}',
      bash: 'if [ -f "$file" ]; then\n  echo "ok $file" # 注释\nfi',
    }
  for (const [语, 原] of Object.entries(样)) {
    const 得 = 着色源码(原, 语)
    assert.equal(得.已着色, true, 语)
    assert.equal(得.原因, '')
    assert.match(得.html, /class="hljs-[^"]+"/, `${语} 有真 token`)
    assert.equal(还原文本(得.html), 原, `${语} 文本完全一致`)
    // 这里对 hljs 的 span 只做结构正则，不当作信任入口；UI 仍过 DOMPurify。
    for (const [整] of 得.html.matchAll(/<[^>]+>/g)) {
      assert.ok(整 === '</span>' || /^<span class="hljs-[a-z0-9_-]+(?: [a-z0-9_-]+)*">$/.test(整), `${语} 只产生 span.hljs-*`)
    }
    t.diagnostic(`${语}: ${得.html.length} 字节 HTML`)
  }
  const js = 着色源码(样.javascript, 'javascript').html
  for (const 类 of ['hljs-keyword', 'hljs-number', 'hljs-comment', 'hljs-string']) assert.match(js, new RegExp(`class="${类}"`))
  assert.match(js, /<span class="hljs-keyword">const<\/span>/)
  assert.doesNotMatch(js, /<script|<tag>/i, '源码里的字面 HTML 必须被转义')
  assert.match(js, /&lt;tag&gt;/)

  const py = 着色源码(样.python, 'python').html
  for (const 类 of ['hljs-keyword', 'hljs-comment', 'hljs-string', 'hljs-number']) assert.match(py, new RegExp(`class="${类}"`))
  assert.match(py, /<span class="hljs-keyword">def<\/span>/, 'Python 的 def 按关键字着色')
  const 当JS = 着色源码(样.python, 'javascript').html
  assert.doesNotMatch(当JS, /<span class="hljs-keyword">def<\/span>/, '同一段按 JS 不会把 def 误标成关键字')

  assert.match(着色源码(样.powershell, 'powershell').html, /class="hljs-(keyword|title|built_in|string|comment)"/)
  assert.match(着色源码(样.powershell, 'powershell').html, /class="hljs-comment"/)
  const 约 = 着色源码(样.json, 'json').html
  for (const 类 of ['hljs-attr', 'hljs-string', 'hljs-number']) assert.match(约, new RegExp(`class="${类}"`))
  const 壳 = 着色源码(样.bash, 'bash').html
  assert.match(壳, /class="hljs-keyword"/)
  assert.match(壳, /class="hljs-string"/)
  assert.match(壳, /class="hljs-comment"/)
})

test('其余 7 门也冒烟：各自返回 hljs token 且文本一字不改', (t) => {
  const 样 = {
    typescript: 'interface User { id: number }\nconst u: User = { id: 1 }',
    css: '.card { color: #ff8a4c; padding: 8px; }',
    xml: '<section class="card">你好</section>',
    markdown: '# 标题\n\n- 项目 **加粗**\n\n`code`',
    yaml: 'name: 长命\nitems:\n  - one\n  - two',
    dos: '@echo off\nset NAME=长命\nif "%NAME%"=="长命" echo ok',
    sql: 'SELECT id, name FROM users WHERE id = 42;',
  }
  assert.deepEqual(Object.keys(样).sort(), 首发语言.filter((x) => !['bash', 'javascript', 'json', 'powershell', 'python'].includes(x)).sort())
  for (const [语, 原] of Object.entries(样)) {
    const 得 = 着色源码(原, 语)
    assert.equal(得.已着色, true, 语)
    assert.match(得.html, /class="hljs-[^"]+"/, `${语} 有 token`)
    assert.equal(还原文本(得.html), 原, `${语} 文本不变`)
    for (const [整] of 得.html.matchAll(/<[^>]+>/g)) {
      assert.ok(整 === '</span>' || /^<span class="hljs-[a-z0-9_-]+(?: [a-z0-9_-]+)*">$/.test(整), `${语} 只产生 span.hljs-*`)
    }
    t.diagnostic(`${语}: ${得.html.length} 字节 HTML`)
  }
})

test('XSS/HTML 注入：真着色也只输出转义文字与 span.hljs-*', (t) => {
  const 弹 = [
    'const x = "<script>alert(1)</script>"',
    'const y = "<img src=x onerror=alert(1)>"',
    'const z = "</span><svg onload=alert(1)>"',
    'const amp = "&lt; &amp; &quot;";',
    'const tpl = `<iframe src=javascript:alert(1)>`',
  ].join('\n')
  for (const [语, 原] of [['javascript', 弹], ['xml', '<img src=x onerror=alert(1)>'], ['typescript', 弹]]) {
    const 得 = 着色源码(原, 语)
    if (!得.已着色) continue
    assert.doesNotMatch(得.html, /<(?:script|img|svg|iframe)\b/i, `${语} 不产生可执行标签`)
    assert.doesNotMatch(得.html, /<[^>]*\son[a-z]+\s*=/i, `${语} 不产生事件属性`)
    只含高亮标签(t, 得.html)
    assert.equal(还原文本(得.html), 原)
  }
  // 纯文降级时不会给出可拼进 innerHTML 的 html。
  const 降 = 着色源码('<script>alert(1)</script>', 'mermaid')
  assert.equal(降.已着色, false)
  assert.equal(降.html, '')
})

test('空、无语言、未知、非字符串输入稳定降级且不抛', () => {
  assert.deepEqual(着色源码('', 'javascript'), { 已着色: false, html: '', 原因: '空' })
  assert.equal(着色源码('  \r\n\t ', 'python').原因, '空')
  assert.equal(着色源码('const x=1', '').原因, '无语言')
  assert.equal(着色源码('const x=1', '   ').原因, '无语言')
  assert.equal(着色源码('const x=1', undefined).原因, '无语言')
  assert.equal(着色源码('const x=1', null).原因, '无语言')
  assert.equal(着色源码('const x=1', 'text').原因, '未知语言')
  assert.equal(着色源码('const x=1', 'mermaid').原因, '未知语言')
  assert.equal(着色源码('const x=1', 42).原因, '无语言')
  assert.equal(着色源码(null, 'javascript').原因, '异常')
  assert.equal(着色源码({ trim() { throw new Error('坏输入') } }, 'javascript').原因, '异常')
})

test('限额边界：单块恰 100000 可亮，+1 不亮；单行恰 2000 可亮，>2000 不亮', (t) => {
  assert.equal(高亮限额.单块, 100_000)
  const 一行 = '// ' + 'x'.repeat(95) + '\n' // 99 字符
  const 满 = 一行.repeat(Math.floor(100_000 / 一行.length)) + 'y'.repeat(100_000 % 一行.length)
  assert.equal(满.length, 100_000)
  const 起 = performance.now()
  const 亮 = 着色源码(满, 'javascript')
  t.diagnostic(`100000 字符 JS 同步着色 ${(performance.now() - 起).toFixed(1)}ms`)
  assert.equal(亮.已着色, true)
  assert.equal(还原文本(亮.html), 满)
  const 超 = 着色源码(满 + ' ', 'javascript')
  assert.deepEqual(超, { 已着色: false, html: '', 原因: '超长' })

  const 行满 = 'const s="' + 'x'.repeat(2_000 - 11) + '";'
  assert.equal(行满.length, 2_000)
  assert.equal(着色源码(行满, 'javascript').已着色, true, '单行恰好 2000 仍可亮')
  assert.deepEqual(着色源码('x' + 行满, 'javascript'), { 已着色: false, html: '', 原因: '单行过长' })
  assert.equal(着色源码('const a=1;\r\n' + ' '.repeat(2_001) + '\r\nconst b=2;', 'javascript').原因, '单行过长', 'CRLF 也按物理行算')
  assert.equal(着色源码(行满 + '\n' + 行满, 'javascript').已着色, true, '多行各不超线，总量 4KB 可亮')
})
