// 封箱打包（2026-12-24）
//
// 把「运行长命需要的东西」收成一个可以整包搬走的目录：
//   启动长命.cmd、桌面壳/（外壳源码 + Electron 运行时）、nodejs/node.exe、小宿主/（含依赖与界面产物）、程序/（核心/插件/记忆模块）
// 不带：钥匙（.env）、配置（配置.json）、账本（sessions）、家、工作篮数据、日志、测试、文档、开发依赖、本机 MCP 清单。
//
// 为什么带 node.exe：免得用户机器上没装 Node 22。外壳 main.js 的 找node() 会优先用 <根>/nodejs/node.exe。
// 数据目录：首次启动由 首启整家() 按「程序所在目录」自动摆正（家/、工作篮/、配置.json），
// 整包搬到别的盘也不用手改——记忆根对不上会自动重写配置。想手工把家放到外面，配置里写 家跟定:true。
//
// 用法：
//   node 程序/工具/封箱.mjs [输出目录]
//   默认输出：<长命根上一级>/长命-封箱/长命
import { existsSync, mkdirSync, writeFileSync, copyFileSync, statSync, readdirSync } from 'node:fs'
import { join, resolve, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const 这里 = dirname(fileURLToPath(import.meta.url))
const 源根 = resolve(这里, '..', '..')
const 输出 = resolve(process.argv[2] ?? join(源根, '..', '长命-封箱', '长命'))

function 停(话) {
  console.error('[封箱] ' + 话)
  process.exit(1)
}

if (existsSync(输出)) {
  停('输出目录已经在了：' + 输出 + '\n要重打，先把旧的那份挪走（挪之前先确认里面没有拷走过新数据）。')
}
const 电子 = join(源根, '桌面壳', 'node_modules', 'electron', 'dist', 'electron.exe')
if (!existsSync(电子)) 停('找不到 Electron 运行时：' + 电子 + '（先在 桌面壳 目录 npm install）')
if (!existsSync(join(源根, '小宿主', 'node_modules', '@deepseek-ai', 'cordis'))) 停('小宿主依赖没装：先跑 npm run setup')
if (!existsSync(join(源根, '小宿主', 'public', 'bundle.js'))) 停('界面产物不在：先跑 npm --prefix 小宿主/界面 run build')

mkdirSync(输出, { recursive: true })
const 拷的文件们 = []
const 跳过的 = []

/**
 * 手写递归复制（2026-12-24）：不用 fs.cpSync——本机 Node 22.20 拷大目录会 0xC0000409 崩掉。
 * 过滤在 stat 之前调用，Junction（小宿主/node_modules/changming）直接跳过，不会被跟进去。
 */
function 递归拷(从, 到, 过滤, 根) {
  if (过滤 && !过滤(从, 根)) { 跳过的.push(从.slice(源根.length + 1)); return }
  const st = statSync(从)
  if (st.isDirectory()) {
    mkdirSync(到, { recursive: true })
    for (const 名 of readdirSync(从)) 递归拷(join(从, 名), join(到, 名), 过滤, 根)
  } else {
    mkdirSync(dirname(到), { recursive: true })
    copyFileSync(从, 到)
  }
}

/** 整份拷一个文件或目录（按 filter 裁掉不要的）。 */
function 拷(相对, 名称, 过滤) {
  const 从 = join(源根, 相对)
  const 到 = join(输出, 相对)
  if (!existsSync(从)) 停('缺文件：' + 相对)
  mkdirSync(dirname(到), { recursive: true })
  递归拷(从, 到, 过滤, 从)
  拷的文件们.push(名称 ?? 相对)
}

const 是垃圾副本 = (名) => /\.(bad|bak|diag|orig)([-. ]|$)/i.test(名) || /\.exe\.(bad|bak|diag|orig)/i.test(名)

// 1) 壳源码（Electron 运行时单独拷 dist，不拷整个 electron 包）
for (const f of ['main.js', 'preload.js', 'package.json', 'icon.ico', 'start.cmd']) {
  拷(join('桌面壳', f))
}
拷(join('桌面壳', 'node_modules', 'electron', 'dist'), '桌面壳/Electron 运行时')

// 2) 便携 node：只要 node.exe
mkdirSync(join(输出, 'nodejs'), { recursive: true })
copyFileSync(join(源根, 'nodejs', 'node.exe'), join(输出, 'nodejs', 'node.exe'))
拷的文件们.push('nodejs/node.exe')

// 3) 小宿主（不带机器配置、钥匙、账本、界面源码/开发依赖、旧迁移副本；node_modules 跳掉 changming 的 Junction）
for (const f of ['server.js', '应用.js', '装配.js', 'package.json', 'package-lock.json', '配置.example.json', '.env.example']) {
  拷(join('小宿主', f))
}
for (const d of ['宿主', 'public', '工具']) 拷(join('小宿主', d))
拷(join('小宿主', 'node_modules'), '小宿主/node_modules', (源, 从) => {
  const 相对 = 源.slice(从.length).replace(/\\/g, '/')
  if (相对 === '' ) return true
  if (/(^|\/)changming(\/|$)/.test(相对)) return false   // Junction → 开发仓库，不能带进包
  if (/(^|\/)\.bin(\/|$)/.test(相对)) return false
  return true
})

// 4) 程序：核心、插件、工具、记忆模块（可选件只带源码，不带 onnx 那套 470MB 本机依赖）
拷(join('程序', '核心'), '程序/核心', (源, 从) => {
  const 相对 = 源.slice(从.length).replace(/\\/g, '/')
  if (/(^|\/)日志(\/|$)/.test(相对)) return false              // 旧运行日志（运行期自己会建）
  return true
})
拷(join('程序', '插件'), '程序/插件', (源, 从) => {
  const 相对 = 源.slice(从.length).replace(/\\/g, '/')
  if (相对 === '') return true
  if (/(^|\/)mcp\/mcp\.json$/.test(相对)) return false        // 本机 MCP 清单（路径是这台机器的）
  if (/(^|\/)本地配置\.json$/.test(相对)) return false        // 本机开关（如通行证），各人自己放
  if (是垃圾副本(basename(源))) return false
  return true
})
拷(join('程序', '工具'), '程序/工具', (源, 从) => {
  const 相对 = 源.slice(从.length).replace(/\\/g, '/')
  if (相对 === '') return true
  const 名 = basename(源)
  if (/^tts桥配置\.json/.test(名)) return false                 // 本机语音配置
  if (名 === 'key.mjs') return false
  if (相对 === '/实验室' || 相对.startsWith('/实验室/')) return false  // 一次性实验脚本，不参与运行
  if (是垃圾副本(名)) return false
  return true
})
拷(join('程序', 'dsh-metabolism'), '程序/dsh-metabolism', (源, 从) => {
  if (源 === 从) return true
  if (dirname(源) !== 从) return false                          // 只带顶层文件，不带 node_modules/docs/本地配置
  const 名 = basename(源)
  if (名 === '本地配置.json') return false
  return 名.endsWith('.js') || 名 === 'package.json'
})
拷(join('程序', 'dsh-study'), '程序/dsh-study', (源, 从) => {
  const 相对 = 源.slice(从.length).replace(/\\/g, '/')
  if (相对 === '') return true
  if (/(^|\/)(node_modules|本地配置\.json)(\/|$)/.test(相对)) return false
  return !是垃圾副本(basename(源))
})

// 5) 空目录脚手架（数据位置；首次启动会自动建齐，预先建好省得第一眼看不懂）
for (const d of ['工作篮', join('工作篮', '附件'), join('工作篮', '拖进来'), 'logs', '临时']) {
  mkdirSync(join(输出, d), { recursive: true })
}

// 6) 启动器与说明
writeFileSync(join(输出, '启动长命.cmd'), '@echo off\r\ncd /d "%~dp0"\r\ncall "%~dp0桌面壳\\start.cmd"\r\n', 'utf8')
writeFileSync(join(输出, '使用说明.txt'), [
  '长命 · 便携包（封箱于 ' + new Date().toISOString().slice(0, 10) + '）',
  '',
  '一、怎么启动',
  '  双击本目录的「启动长命.cmd」。它会拉起内核（小宿主）并打开桌面窗口。',
  '  不想用桌面壳也可以直接跑：nodejs\\node.exe 小宿主\\server.js，然后浏览器打开 http://127.0.0.1:8123',
  '',
  '二、第一次用要填模型钥匙',
  '  窗口打开后进「设置」页填接口钥匙（会自动写进 小宿主\\.env）；也可以自己把 小宿主\\.env.example 复制成 .env 再填。',
  '  包里没有带任何钥匙、对话、记忆——这些都在你自己这边生成。',
  '',
  '三、数据在哪儿',
  '  家\\（记忆）、工作篮\\（文件）、小宿主\\sessions\\（账本）、小宿主\\配置.json、logs\\ 都在本目录里。',
  '  第一次启动时 首启 会按当前目录自动摆正路径并写 小宿主\\配置.json。',
  '  整包搬到别的盘照样能跑：路径对不上会自动重写配置（旧的记在 _旧位置 里）。',
  '  想把「家」固定在包外面：在 小宿主\\配置.json 里写 "家跟定": true。',
  '',
  '四、想改端口',
  '  改 小宿主\\配置.json 的「端口」（或设环境变量 CM_PORT + PORT 两个一起）。',
  '',
  '五、包里没带的东西',
  '  MCP 本机清单（需要自己在 程序\\插件\\mcp\\mcp.json 配）、向量检索的 onnx 依赖（可选件，想要再跑 npm install）、',
  '  语音配置（程序\\工具\\tts桥配置.example.json 是样板）、测试与文档。',
  '',
  '六、开发模式',
  '  这份源码的仓库根目录里直接跑 桌面壳\\start.cmd 也行——桌面壳的路径是从自己所在目录的上一级推的，两种布局通用。',
  '',
].join('\r\n'), 'utf8')
拷的文件们.push('启动长命.cmd', '使用说明.txt')

// 7) 自检：不该进包的东西一个都不该在
const 缺 = []
if (!existsSync(join(输出, '桌面壳', 'node_modules', 'electron', 'dist', 'electron.exe'))) 缺.push('electron.exe')
for (const x of ['小宿主/配置.json', '小宿主/.env', '小宿主/sessions', '家', '程序/插件/通行证/本地配置.json', '程序/核心/日志', '程序/工具/实验室']) {
  if (existsSync(join(输出, x))) 缺.push('不该带：' + x)
}
if (缺.length > 0) 停('包内容检查没过：' + 缺.join('、'))

function 大小(目录) {
  let 共 = 0
  const 走 = (p) => {
    for (const d of readdirSync(p, { withFileTypes: true })) {
      const 全 = join(p, d.name)
      if (d.isDirectory()) 走(全)
      else { try { 共 += statSync(全).size } catch { /* 读不到不算 */ } }
    }
  }
  走(目录)
  return 共
}
console.log('[封箱] 输出：' + 输出)
console.log('[封箱] 体积：' + (大小(输出) / 1024 / 1024).toFixed(1) + ' MB')
console.log('[封箱] 跳过（' + 跳过的.length + ' 项，前 8 条）：' + 跳过的.slice(0, 8).join('、'))
console.log('[封箱] 完成。下一步：双击「启动长命.cmd」或在包目录里跑 桌面壳\\start.cmd 自检。')
