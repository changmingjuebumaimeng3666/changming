// 打包（2026-11-30）
// 用 Rollup——纯 JS，不另起进程。Vite 底下的 esbuild 要 spawn 一个子进程，沙箱不让。
// 产物进 ../public：bundle.js、styles.css、index.html。

import { rollup } from 'rollup'
import nodeResolve from '@rollup/plugin-node-resolve'
import commonjs from '@rollup/plugin-commonjs'
import babel from '@rollup/plugin-babel'
import replace from '@rollup/plugin-replace'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const 这里 = dirname(fileURLToPath(import.meta.url))
const 出 = join(这里, '..', 'public')
mkdirSync(出, { recursive: true })

const 起 = Date.now()
const 建 = new Date()
const 两位 = (v) => String(v).padStart(2, '0')
const 版本戳 = `${两位(建.getMonth() + 1)}-${两位(建.getDate())} ${两位(建.getHours())}:${两位(建.getMinutes())}`

const 包 = await rollup({
  input: join(这里, 'src', 'main.jsx'),
  plugins: [
    replace({ preventAssignment: true, values: { 'process.env.NODE_ENV': JSON.stringify('production') } }),
    nodeResolve({ extensions: ['.js', '.jsx'] }),
    commonjs(),
    babel({
      babelHelpers: 'bundled',
      extensions: ['.js', '.jsx'],
      exclude: 'node_modules/**',
      presets: [['@babel/preset-react', { runtime: 'automatic', development: false }]],
    }),
  ],
  onwarn(警告, 报) {
    if (警告.code === 'CIRCULAR_DEPENDENCY') return
    报(警告)
  },
})

await 包.write({ file: join(出, 'bundle.js'), format: 'iife', compact: true, sourcemap: false })
await 包.close()

writeFileSync(join(出, 'styles.css'), readFileSync(join(这里, 'src', 'styles.css'), 'utf8'), 'utf8')

// 页面壳。注意：这里生成的 HTML 里不能出现裸换行做字符串拼接——
// 2026-11-30 踩过：模板里的 \n 变成了真换行，把内联脚本的字符串切断，整段脚本报废。
const 页面 = [
  '<!doctype html>',
  '<html lang="zh-CN">',
  '<head>',
  '<meta charset="utf-8" />',
  '<meta name="viewport" content="width=device-width, initial-scale=1" />',
  '<title>长命</title>',
  `<meta name="build" content="${版本戳}" />`,
  '<link rel="stylesheet" href="./styles.css" />',
  '</head>',
  '<body>',
  '<div id="root"><div id="boot" style="color:#7b838e;padding:24px;font:14px/1.7 sans-serif">正在加载界面……</div></div>',
  '<script>',
  "window.process = { env: { NODE_ENV: 'production' } };",
  // 接口根：空 = 跟页面同源（网页打开就是这样）。
  // 将来打包成 app、页面从本地文件加载时，把这里改成 'http://127.0.0.1:<端口>' 即可，别处不用动。
  "window.__API_BASE__ = '';",
  'function 报错框(标题, 内容) {',
  "  var d = document.createElement('pre');",
  "  d.style.cssText = 'color:#d97b7b;background:#1e1618;border:1px solid #4a2b2b;padding:16px;margin:16px;border-radius:8px;white-space:pre-wrap;font:13px/1.6 monospace';",
  "  d.textContent = 标题 + '：' + 内容;",
  '  document.body.appendChild(d);',
  '}',
  "window.addEventListener('error', function (e) {",
  "  报错框('页面脚本出错', (e.message || e.error) + ' @ ' + (e.filename || '') + ':' + (e.lineno || ''));",
  '});',
  "window.addEventListener('unhandledrejection', function (e) {",
  "  var r = e.reason;",
  "  报错框('未接住的异常', (r && (r.stack || r.message)) || String(r));",
  '});',
  '</script>',
  '<script src="./bundle.js"></script>',
  '<script>',
  'setTimeout(function () {',
  "  var b = document.getElementById('boot');",
  '  if (!b) return;',
  "  b.textContent = '界面脚本没跑起来（两秒后 #root 里还是这句）。可能 bundle.js 没加载，或执行时报错但没被捕获。';",
  "  b.style.color = '#d9a566';",
  '}, 2000);',
  '</script>',
  '</body>',
  '</html>',
  '',
].join('\n')

writeFileSync(join(出, 'index.html'), 页面, 'utf8')

console.log(`打包好了，用时 ${Math.round((Date.now() - 起) / 1000)} 秒 → ${出}`)
