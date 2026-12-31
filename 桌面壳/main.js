// 长命 · 桌面壳（2026-12-02 起；2026-12-24 收进库 桌面壳/）
// 它只干四件事：把内核拉起来、开一个窗口指向它、把拖进来的文件真实路径交给页面、看护朗读桥（7870）。
// 路径全部从「本文件所在目录的上一级」推，不再写死 E:/长命、E:/cmhost、D:/...。
// 要换根用环境变量 CM_ROOT；换端口用 CM_PORT（缺省读 小宿主/配置.json 的 端口）；换 node 用 CM_NODE。
const { app, BrowserWindow, Tray, Menu, dialog, ipcMain, shell } = require('electron')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const { 装浏览器 } = require('./浏览器视图.cjs')
const { 起内嵌桥 } = require('./内嵌桥.cjs')

// 这台机器上 Chromium 的沙箱子进程会崩（STATUS_BREAKPOINT 0x80000003），
// 社区口径是加这个开关才起得来（2026-12-02 实测：不加连 --version 都不打印）。
app.commandLine.appendSwitch('no-sandbox')
app.commandLine.appendSwitch('disable-gpu-sandbox')

// 根目录：默认 = 桌面壳/ 的上一级（长命项目根）。封箱后布局变了就用 CM_ROOT 指过去。
const 根 = (() => {
  const 环境 = typeof process.env.CM_ROOT === 'string' ? process.env.CM_ROOT.trim() : ''
  if (环境 !== '') return path.resolve(环境)
  return path.resolve(__dirname, '..')
})()
const 日志目录 = path.join(根, 'logs')
try { fs.mkdirSync(日志目录, { recursive: true }) } catch {}

// 诊断日志（原先是写死的 D:/deepseek工作区/_tmp/e-log.txt / E:/长命/logs/shell-boot.log）
const 诊断日志 = path.join(日志目录, 'shell.log')
const 记 = (m) => { try { fs.appendFileSync(诊断日志, new Date().toISOString() + ' ' + m + '\n') } catch {} }
// 哨兵（2026-12-02）：main.js 一被执行就写一行，白屏时先看这里有没有
try { fs.appendFileSync(path.join(日志目录, 'shell-boot.log'), new Date().toISOString() + ' main.js 开始执行\n') } catch {}

const 小宿主目录 = path.join(根, '小宿主')
const 内核 = path.join(小宿主目录, 'server.js')
const 配置路径 = path.join(小宿主目录, '配置.json')

// 「用系统程序打开」（2026-12-25 · M1）：只认允许根内的资料文件，可执行类一律不碰。
let 允许根 = 根
try {
  const 配 = JSON.parse(fs.readFileSync(配置路径, 'utf8').replace(/^\uFEFF/, ''))
  if (typeof 配?.允许根 === 'string' && 配.允许根.trim() !== '') 允许根 = path.resolve(配.允许根.trim())
} catch {}
const 可打开后缀 = new Set(['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'md', 'csv', 'json', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg', 'mp4', 'webm', 'mp3', 'wav', 'ogg'])
ipcMain.handle('壳:打开文件', async (_e, 路径入参) => {
  try {
    const 要 = String(路径入参 ?? '')
    if (要 === '') return { ok: false, 错误: '没给路径' }
    const 全 = path.resolve(要)
    const 范围 = (允许根.replace(/[\\/]+$/, '') + path.sep).toLowerCase()
    const 归 = 全.toLowerCase()
    if (!(归 === 允许根.toLowerCase() || 归.startsWith(范围))) return { ok: false, 错误: '这个路径不在允许范围里' }
    if (!fs.existsSync(全) || fs.statSync(全).isDirectory()) return { ok: false, 错误: '找不到文件' }
    const 尾 = (path.extname(全).slice(1) || '').toLowerCase()
    if (!可打开后缀.has(尾)) return { ok: false, 错误: '这类文件不让用系统程序打开' }
    const 错 = await shell.openPath(全)
    return { ok: 错 === '', 错误: 错 === '' ? '' : String(错) }
  } catch (e) {
    return { ok: false, 错误: String(e?.message ?? e) }
  }
})

/** 端口：环境变量 CM_PORT > 小宿主/配置.json > 8123 */
function 读端口() {
  const 环境 = Number(process.env.CM_PORT)
  if (Number.isInteger(环境) && 环境 > 0 && 环境 < 65536) return 环境
  try {
    const 配 = JSON.parse(fs.readFileSync(配置路径, 'utf8').replace(/^\uFEFF/, ''))
    const 号 = Number(配?.端口)
    if (Number.isInteger(号) && 号 > 0 && 号 < 65536) return 号
  } catch {}
  return 8123
}
const 端口 = 读端口()

/** 便携 node：环境变量 CM_NODE > 根/nodejs/node.exe > PATH 里的 node */
function 找node() {
  const 环境 = typeof process.env.CM_NODE === 'string' ? process.env.CM_NODE.trim() : ''
  if (环境 !== '' && fs.existsSync(环境)) return 环境
  const 便携 = path.join(根, 'nodejs', 'node.exe')
  if (fs.existsSync(便携)) return 便携
  return 'node'
}
const node = 找node()
let 服 = null

// ── 语音看护（2026-12-13 改过端口）────────────────────────
// 只做一件事：7870 不在，就把朗读桥拉起来。不杀进程、不动别的；起不来就写一行日志，绝不拦壳。
const 语音端口 = 7870
const 语音脚本 = path.join(根, '程序', '工具', 'tts桥.cjs')
const 语音cwd = path.dirname(语音脚本)
let 语音进程 = null
let 语音定时 = null

/** 端口有没有应答（只探，不动） */
function 探一下(端口号, 路径 = '/v1/models', 超时 = 1200) {
  return new Promise((好) => {
    const req = http.get({ host: '127.0.0.1', port: 端口号, path: 路径, timeout: 超时 }, (r) => {
      r.resume()
      好(r.statusCode === 200)
    })
    req.on('error', () => 好(false))
    req.on('timeout', () => { try { req.destroy() } catch {}; 好(false) })
  })
}

/** 看一次：不在就拉起。失败只记日志，不抛。 */
async function 看语音() {
  try {
    if (await 探一下(语音端口)) return
    if (语音进程 !== null) return // 上一只还在启动中，别叠着起
    if (!fs.existsSync(语音脚本)) return // 没有朗读桥脚本就不管（例如精简包）
    语音进程 = spawn(node, [语音脚本], {
      cwd: 语音cwd,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    const 落 = fs.createWriteStream(path.join(日志目录, 'tts-shell.log'), { flags: 'a' })
    落.write('\n===== 拉起朗读桥 ' + new Date().toISOString() + ' =====\n')
    语音进程.stdout.on('data', (b) => 落.write(b))
    语音进程.stderr.on('data', (b) => 落.write(b))
    语音进程.on('exit', (码) => { 记('朗读桥退出 码=' + 码); 语音进程 = null })
    语音进程.on('error', (e) => { 记('朗读桥拉起失败：' + (e && e.message)); 语音进程 = null })
    记('已拉起朗读桥（7870）')
  } catch (e) {
    记('看语音出错：' + (e && e.message))
  }
}

function 开始看语音() {
  看语音()
  if (语音定时 !== null) return
  语音定时 = setInterval(() => { 看语音() }, 60000)
}

function 停语音看护() {
  try { if (语音定时 !== null) clearInterval(语音定时) } catch {}
  语音定时 = null
}

/** 等内核把端口起来；只有真应答才返回 true（2026-12-02 修：以前到时无条件返回 true，导致从不拉内核） */
function 等起来(剩余毫秒 = 30000) {
  return new Promise((好) => {
    const 起 = Date.now()
    const 试一次 = () => {
      const req = http.get({ host: '127.0.0.1', port: 端口, path: '/stats', timeout: 800 }, (r) => {
        r.resume()
        if (r.statusCode === 200) { 好(true); return }
        再来()
      })
      req.on('error', () => 再来())
      req.on('timeout', () => { try { req.destroy() } catch {}; 再来() })
    }
    const 再来 = () => {
      if (Date.now() - 起 > 剩余毫秒) { 好(false); return }
      setTimeout(试一次, 300)
    }
    试一次()
  })
}
async function 拉内核() {
  const 早就在 = await 等起来(1200)
  if (早就在) return
  if (!fs.existsSync(内核)) {
    const 话 = '找不到内核文件：\n' + 内核 + '\n\n确认桌面壳放在长命根目录下，或者用 CM_ROOT 指向项目根。'
    记('内核文件不存在：' + 内核)
    try { dialog.showErrorBox('长命起不来', 话) } catch {}
    return
  }
  // 内核的输出别再吞了（2026-12-02）：白屏时得有地方看它为什么起不来
  服 = spawn(node, ['--max-old-space-size=8192', 内核], {
    cwd: 小宿主目录,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })
  try {
    const 落 = fs.createWriteStream(path.join(日志目录, 'kernel-shell.log'), { flags: 'a' })
    服.stdout.on('data', (b) => 落.write(b))
    服.stderr.on('data', (b) => 落.write(b))
    落.write('\n===== 拉起内核 ' + new Date().toISOString() + ' =====\n')
  } catch (e) {}
  服.on('error', (e) => { try { fs.appendFileSync(path.join(日志目录, 'kernel-shell.log'), '拉起失败：' + e.message + '\n') } catch {} })
  服.on('exit', () => { 服 = null })
  const 好了 = await 等起来(30000)
  if (!好了) {
    // 2026-12-13：内核起不来，把原因摆出来，别只给白屏
    const 话 = '长命的内核没起来。\n\n看 ' + path.join(日志目录, 'kernel-shell.log') + ' 里的原因。\n常见的是端口 ' + 端口 + ' 被别的程序占了。'
    try { 记('内核 30 秒没起来') } catch {}
    try { dialog.showErrorBox('长命起不来', 话) } catch {}
  }
}

let 窗 = null
let 托盘 = null
let 浏览器 = null
let 桥 = null
app.退出中 = false
const 图标 = path.join(__dirname, 'icon.ico')

/** 托盘：点一下显示/收起，右键退出（2026-12-02 老大要的） */
function 建托盘() {
  try {
    if (托盘 !== null) return
    托盘 = new Tray(图标)
    托盘.setToolTip('长命')
    const 菜单 = Menu.buildFromTemplate([
      { label: '显示 / 收起', click: () => 切窗口() },
      { type: 'separator' },
      { label: '退出长命', click: () => { app.退出中 = true; app.quit() } },
    ])
    托盘.setContextMenu(菜单)
    托盘.on('click', () => 切窗口())
  } catch (e) {
    记('托盘没建起来：' + (e && e.message))
  }
}

function 切窗口() {
  if (窗 === null) return 开窗()
  if (窗.isVisible()) 窗.hide()
  else { 窗.show(); 窗.focus() }
}
function 开窗() {
  窗 = new BrowserWindow({
    width: 1400,
    height: 900,
    backgroundColor: '#f6f2ea',
    title: '长命',
    icon: 图标,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      // 2026-12-25（M1）：打开 Chromium 自带 PDF 阅读器，工作台里 pdf 页签用 iframe 直接看
      plugins: true,
    },
  })
  窗.setMenuBarVisibility(false)
  // 版本戳：每次开窗都带上当前时刻，逼 Electron 丢掉旧缓存拉新页面。
  窗.loadURL(`http://127.0.0.1:${端口}/?t=${Date.now()}`)
  窗.on('close', (e) => {
    // 关窗只是收起来，进程留着（托盘还在）；要真退，从托盘右键退出
    if (!app.退出中) { e.preventDefault(); 窗.hide() }
  })
  窗.on('closed', () => { 窗 = null })
}

process.on('uncaughtException', (e) => 记('崩：' + (e && e.stack || e)))
记('启动，argv=' + process.argv.join(' '))

// 只允许一个实例（2026-12-02）：再点一次图标就把原来那个叫出来，不再多开一个托盘
const 只有一个 = app.requestSingleInstanceLock()
if (!只有一个) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (窗 === null) return 开窗()
    if (!窗.isVisible()) 窗.show()
    窗.focus()
  })
}

// 证书错误一律拦下，不给「忽略继续」（2026-12-25 · M2 内嵌浏览器安全）
app.on('certificate-error', (事件, _wc, 网址, _错, _证, 回调) => {
  try { 事件.preventDefault() } catch {}
  记('拦了证书错误：' + 网址)
  try { 回调(false) } catch {}
})

app.whenReady().then(async () => {
  记('whenReady 到了')
  开始看语音()
  await 拉内核()
  // 内嵌浏览器（M2）：视图池 + 本机桥，开窗之前挂好 IPC
  浏览器 = 装浏览器({ 根, 取窗口: () => 窗, 记, 端口 })
  桥 = 起内嵌桥({
    根,
    取视图们: () => (浏览器 ? 浏览器.摘要() : []),
    执行: (动作, 参) => (浏览器 ? 浏览器.执行(动作, 参) : { ok: false, 错误: '浏览器没装好' }),
    记,
  })
  开窗()
  建托盘()
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) 开窗() })
})

app.on('before-quit', () => {
  app.退出中 = true
  try { if (浏览器) 浏览器.收尾() } catch {}
  try { if (桥) 桥.关() } catch {}
  停语音看护()
  // 退出时把语音收掉：它是壳拉起来的，别留孤儿
  try { if (语音进程 !== null) 语音进程.kill() } catch {}
  语音进程 = null
})

app.on('window-all-closed', () => {
  // 有托盘就常驻：关窗只是收起来；真要退，从托盘右键退出（2026-12-02）
  if (!app.退出中) return
  try { if (服) 服.kill() } catch {}
  app.quit()
})
