// 打包（2026-11-30）
// 用 Rollup——纯 JS，不另起进程。Vite 底下的 esbuild 要 spawn 一个子进程，沙箱不让。
// 产物进 ../public：bundle.js、styles.css、index.html。

import { rollup } from 'rollup'
import nodeResolve from '@rollup/plugin-node-resolve'
import commonjs from '@rollup/plugin-commonjs'
import babel from '@rollup/plugin-babel'
import replace from '@rollup/plugin-replace'
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
// 样式文件的排序跟界面类名守卫用同一个比较函数（2026-12-24）：
// 守卫的前提就是「拼起来的顺序 = 打包顺序」，两边排序不一样，前提就是错的。
import { 按码位排 } from './排序.js'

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
      // 2026-12-12：babel 默认从「当前工作目录」找 preset，在别的目录跑就报找不到 @babel/preset-react。
      // 这里钉死成脚本自己所在的那一层——跟三个 .cmd 一样，路径全从脚本位置推。
      cwd: 这里,
      root: 这里,
      configFile: false,
      babelrc: false,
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

// 样式（2026-12-24）：styles.css 之外，还收所有「样式-*.css」。
// 为什么收多个：styles.css 已经 7 万多字节，再往里堆不好维护；
// 而新样式单独开文件（类名带 agt-/prj-/skl- 前缀）就不会跟旧选择器撞车。
// 顺序：styles.css 在前，样式-*.css 按文件名排序跟在后面——
// 后写的赢，所以新样式要能覆盖旧样式时，得确认自己的文件排在后面。
{
  const 样式们 = readdirSync(join(这里, 'src'))
    .filter((名) => /^样式-.+\.css$/.test(名))
    .sort()
  const 段 = [readFileSync(join(这里, 'src', 'styles.css'), 'utf8')]
  for (const 名 of 样式们) {
    段.push('\n/* ---- ' + 名 + ' ---- */\n')
    段.push(readFileSync(join(这里, 'src', 名), 'utf8'))
  }
  writeFileSync(join(出, 'styles.css'), 段.join('\n'), 'utf8')
  if (样式们.length > 0) console.log('样式拼了 ' + 样式们.length + ' 个：' + 样式们.join('、'))
}
// /vendor（2026-12-25 · M1）：docx/xlsx 这些重库不进主包，用到才动态载；打包时从 node_modules 抄过来。
{
  const 供应商目录 = join(出, 'vendor')
  mkdirSync(供应商目录, { recursive: true })
  const 清单 = [
    ['jszip/dist/jszip.min.js', 'jszip.min.js'],
    ['docx-preview/dist/docx-preview.min.js', 'docx-preview.min.js'],
    ['xlsx/dist/xlsx.full.min.js', 'xlsx.full.min.js'],
  ]
  for (const [源, 名] of 清单) {
    copyFileSync(join(这里, 'node_modules', 源), join(供应商目录, 名))
  }
  console.log('供应商脚本抄了 ' + 清单.length + ' 个：' + 清单.map(([, 名]) => 名).join('、'))
}

// 引导脚本单独出文件（2026-12-11）：CSP 不许内联脚本，所以它不能再写在 HTML 里。
writeFileSync(join(出, 'boot.js'), readFileSync(join(这里, 'src', 'boot.js'), 'utf8'), 'utf8')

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
  // 2026-12-11 CSP（第三方审计 P0-2）：禁止内联脚本，只认自家脚本；
  // 样式留 unsafe-inline（React 的内联 style 要用），图片和音频放宽 data:/blob:。
  `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; font-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'" />`,
  // 版本戳由宿主加：server.js 读 index.html 时，按 bundle.js 的 mtime 替换成
  // './bundle.js?v=<mtime>'。这里保持干净的路径，别加第二层——那会变成双问号。
  '<link rel="stylesheet" href="./styles.css" />',
  '</head>',
  '<body>',
  '<div id="root"><div id="boot" style="color:#7b838e;padding:24px;font:14px/1.7 sans-serif">正在加载界面……</div></div>',
  '<script src="./boot.js"></script>',
  '<script src="./bundle.js"></script>',
  '</body>',
  '</html>',
  '',
].join('\n')

writeFileSync(join(出, 'index.html'), 页面, 'utf8')

console.log(`打包好了，用时 ${Math.round((Date.now() - 起) / 1000)} 秒 → ${出}`)
