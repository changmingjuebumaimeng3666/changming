// 子进程入口（2026-12-05）
// 三种连法：
//   · 默认：Node 的 IPC 通道（fork 起来时用）
//   · --桥 127.0.0.1:端口 --令 令牌：受限令牌模式（本地 TCP）
//   · --管道 名字：容器模式（命名管道；容器里连不了环回）
import { pathToFileURL } from 'node:url'
import { connect } from 'node:net'
import { readdirSync, readFileSync, writeFileSync, unlinkSync, mkdirSync, watch } from 'node:fs'
import { join as 拼 } from 'node:path'

// 2026-12-11 修：这个文件是以 data: URL 塞进容器里执行的，容器里连 E 盘都读不了。
// 之前批量清空 catch 时给它加了一行从 核心/日志.js 引入 静默 的导入，
// 相对路径在 data: URL 下根本解析不了，容器一启动就失败——零能力容器起不来。
// 所以这里自己带一个不带依赖的小出口，只往 stderr 留一句。
function 静默(e, 位置) {
  try { console.error('[子入口] ' + String(位置 ?? '') + '：' + String(e?.message ?? e)) } catch { /* 记日志本身不能再抛 */ }
}

let 插件 = null
let 能力 = null
let 序号 = 0
const 等的 = new Map()
let 套接字 = null
let 缓冲 = ''

function 发消息(消息) {
  if (globalThis.CM_STDIO === true) {
    try { process.stdout.write(JSON.stringify(消息) + '\n') } catch (e) { 静默(e, '子入口') }
    return
  }
  if (套接字 !== null) {
    try { 套接字.write(JSON.stringify(消息) + '\n') } catch (e) { 静默(e, '子入口') }
    return
  }
  try { process.send(消息) } catch (e) { 静默(e, '子入口') }
}

function 请求(kind, payload) {
  return new Promise((好, 坏) => {
    const id = ++序号
    等的.set(id, { 好, 坏 })
    发消息({ t: '请求', id, kind, payload })
  })
}

async function 处理(m) {
  if (m?.t === '回') {
    const 等 = 等的.get(m.id)
    if (等 === undefined) return
    等的.delete(m.id)
    if (m.ok) 等.好(m.value)
    else 等.坏(new Error(String(m.error ?? '被拒')))
    return
  }

  if (m?.t === 'init') {
    try {
      // 源码直送（2026-12-05）：容器里读不了盘（连 C:\ 都 stat 不了），
      // 父进程把插件源码读出来塞进消息，这里用 data URL 导入，不碰文件系统。
      if (typeof m.源码 === 'string' && m.源码 !== '') {
        插件 = await import('data:text/javascript;base64,' + Buffer.from(m.源码, 'utf8').toString('base64'))
      } else {
        插件 = await import(pathToFileURL(m.入口).href)
      }
    } catch (e) {
      发消息({ t: '错了', 文: '加载失败：' + (e?.message ?? e) })
      return
    }
    const 默认 = 插件?.default ?? null
    if (默认 === null) { 发消息({ t: '错了', 文: '没有默认导出' }); return }
    能力 = { 请求 }
    const 工具们 = Array.isArray(默认.工具们) ? 默认.工具们.map((x) => ({
      名: String(x.名 ?? x.name ?? ''),
      说明: String(x.说明 ?? x.description ?? ''),
      参数: x.参数 ?? x.schema ?? null,
    })) : []
    try { await 默认.初始化?.(能力) } catch (e) {
      发消息({ t: '错了', 文: '初始化失败：' + (e?.message ?? e) })
      return
    }
    发消息({ t: '就绪', 工具们 })
    return
  }

  if (m?.t === '调') {
    const { id, 名, 参 } = m
    try {
      const 默认 = 插件?.default
      const 定义 = (默认?.工具们 ?? []).find((x) => String(x.名 ?? x.name) === 名)
      if (定义 === undefined) throw new Error('没有这个工具：' + 名)
      const 果 = await 定义.执行(参 ?? {}, 能力)
      发消息({ t: '结果', id, ok: true, value: 果 ?? '' })
    } catch (e) {
      发消息({ t: '结果', id, ok: false, error: String(e?.message ?? e) })
    }
    return
  }

  if (m?.t === '退') process.exit(0)
}

process.on('message', (m) => { void 处理(m) })
process.on('uncaughtException', (e) => { 发消息({ t: '崩了', 文: String(e?.message ?? e) }) })
process.on('unhandledRejection', (e) => { 发消息({ t: '崩了', 文: String(e?.message ?? e) }) })

/**
 * 任务箱（容器侧）：盯「收件」，读到任务就干，结果原子写进「发件」。
 * 容器里读不了别的文件，所以这段必须长在子入口自己身上。
 */
function 开任务箱(根) {
  // 平铺模式（2026-12-05）：容器里建子目录会被权限和完整性标签卡住，
  // 所以不建目录，直接在包目录里用带前缀的文件传话。
  const 任务前缀 = 'tb-task-'
  const 结果前缀 = 'tb-res-'
  try {
    // 2026-12-10 改：直接写正式文件名。容器里改名（rename）会被拒（EPERM），改一步到位。
    writeFileSync(拼(根, 'tb-ready.flag'), 'ok', 'utf8')
  } catch (e) { console.error('就绪写失败：' + (e?.code ?? '') + ' ' + (e?.message ?? e)) }

  const 处理一个 = async (文件) => {
    if (!文件.startsWith(任务前缀) || !文件.endsWith('.json')) return
    const 路径 = 拼(根, 文件)
    let 任务 = null
    try { 任务 = JSON.parse(readFileSync(路径, 'utf8')) } catch { return }
    // 删任务由宿主做：容器是低完整性，删中完整性的文件会被拒。
    const 编号 = String(任务?.编号 ?? '')
    if (编号 === '') return

    let 结果 = null
    try {
      const 源码 = String(任务?.代码 ?? '')
      if (源码.trim() === '') throw new Error('任务里没有代码')
      const 模 = await import('data:text/javascript;base64,' + Buffer.from(源码, 'utf8').toString('base64'))
      const 函数 = 模?.default
      if (typeof 函数 !== 'function') throw new Error('任务代码要默认导出一个函数')
      const 产物 = await 函数(任务?.输入 ?? null)
      结果 = { 编号, 好: true, 产物: 产物 ?? null }
    } catch (e) {
      结果 = { 编号, 好: false, 错误: String(e?.message ?? e) }
    }
    try {
      // 2026-12-10 改：直接写正式文件名（容器里改名会被拒）。
      writeFileSync(拼(根, 结果前缀 + 编号 + '.json'), JSON.stringify(结果), 'utf8')
    } catch (e) { console.error('结果写失败：' + (e?.code ?? '') + ' ' + (e?.message ?? e)) }
  }

  const 扫一遍 = () => { try { for (const f of readdirSync(根)) void 处理一个(f) } catch (e) { 静默(e, '子入口') } }
  try { watch(根, () => 扫一遍()) } catch (e) { 静默(e, '子入口') }
  setInterval(扫一遍, 500)
  扫一遍()
  console.log('任务箱开了：' + 根)
}

const 参 = process.argv.slice(2)
const 取 = (名) => { const i = 参.indexOf(名); return i >= 0 ? 参[i + 1] : undefined }

if (globalThis.CM_STDIO === true) {
  // 标准流模式（2026-12-05）：容器里继承标准输入输出当通道，不靠命名对象。
  process.stdin.setEncoding('utf8')
  let 余 = ''
  process.stdin.on('data', (块) => {
    余 += 块
    let 切 = 余.indexOf('\n')
    while (切 >= 0) {
      const 行 = 余.slice(0, 切).trim()
      余 = 余.slice(切 + 1)
      if (行 !== '') { try { void 处理(JSON.parse(行)) } catch (e) { 静默(e, '子入口') } }
      切 = 余.indexOf('\n')
    }
  })
  process.stdin.on('end', () => process.exit(0))
  发消息({ t: '起来', 令牌: '' })
} else {
const 任务箱根 = globalThis.CM_TASKKIT ?? 取('--任务箱')
if (任务箱根 !== undefined) {
  开任务箱(String(任务箱根))
} else {
const 管道参数 = globalThis.CM_PIPE ?? 取('--管道')
if (管道参数 !== undefined) {
  // 容器模式：命名管道
  套接字 = connect('\\\\.\\pipe\\' + String(管道参数))
  套接字.setEncoding('utf8')
  套接字.on('connect', () => { 套接字.write(JSON.stringify({ t: '起来', 令牌: '' }) + '\n') })
  套接字.on('data', (块) => {
    缓冲 += 块
    let 切 = 缓冲.indexOf('\n')
    while (切 >= 0) {
      const 行 = 缓冲.slice(0, 切).trim()
      缓冲 = 缓冲.slice(切 + 1)
      if (行 !== '') { try { void 处理(JSON.parse(行)) } catch (e) { 静默(e, '子入口') } }
      切 = 缓冲.indexOf('\n')
    }
  })
  套接字.on('close', () => { process.exit(0) })
  套接字.on('error', (e) => {
    // 宿主主动断开时这里是 ECONNRESET/EPIPE，属于正常收工，不刷屏也不报错
    const 码 = String(e?.code ?? '')
    if (码 === 'ECONNRESET' || 码 === 'EPIPE' || 码 === 'ERR_STREAM_DESTROYED') { process.exit(0) }
    try { console.error('管道连接失败：' + 码 + ' ' + (e?.message ?? '')) } catch (e) { 静默(e, '子入口') }
    process.exit(1)
  })
} else if (取('--桥') !== undefined) {
  // 受限令牌模式：本地 TCP
  const [主机, 端口文] = String(取('--桥')).split(':')
  const 令牌 = String(取('--令') ?? '')
  套接字 = connect(Number(端口文), 主机, () => { 套接字.write(JSON.stringify({ t: '起来', 令牌 }) + '\n') })
  套接字.setEncoding('utf8')
  套接字.on('data', (块) => {
    缓冲 += 块
    let 切 = 缓冲.indexOf('\n')
    while (切 >= 0) {
      const 行 = 缓冲.slice(0, 切).trim()
      缓冲 = 缓冲.slice(切 + 1)
      if (行 !== '') { try { void 处理(JSON.parse(行)) } catch (e) { 静默(e, '子入口') } }
      切 = 缓冲.indexOf('\n')
    }
  })
  套接字.on('close', () => { process.exit(0) })
  套接字.on('error', (e) => {
    // 宿主主动断开时这里是 ECONNRESET/EPIPE，属于正常收工，不刷屏也不报错
    const 码 = String(e?.code ?? '')
    if (码 === 'ECONNRESET' || 码 === 'EPIPE' || 码 === 'ERR_STREAM_DESTROYED') { process.exit(0) }
    try { console.error('管道连接失败：' + 码 + ' ' + (e?.message ?? '')) } catch (e) { 静默(e, '子入口') }
    process.exit(1)
  })
} else {
  发消息({ t: '起来' })
}
}
}
