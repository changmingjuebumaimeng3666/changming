// MCP 管理器（2026-12-21）
// 宿主级单例：起 MCP server 进程、连协议、列工具、调工具。
// 为什么不放 程序\核心：这里 import 官方 SDK（@modelcontextprotocol/client），核心零依赖。
// 为什么是单例：server.js 的 开会话() 每切会话重建根、重装插件，MCP server 进程绝不能跟着重起。
//   插件 index.js 每次重跑只把缓存的工具重新注册到新根，连接和进程都复用这一份。
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { randomBytes } from 'node:crypto'
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { 读配置, 校验, 组传输参数, 全名, 压平参数 } from './mcp配置.js'

let 单例 = null

/** 取管理器单例。选项.配置 直接给对象（测试用），选项.配置路径 给 mcp.json 路径（插件用）。 */
export function 取mcp管理器(选项 = {}) {
  if (单例 === null) 单例 = new MCP管理器(选项)
  return 单例
}

/** 测试用：关掉所有连接、清掉单例，下一取重新起。 */
export async function 重置mcp管理器() {
  if (单例 !== null) await 单例.关()
  单例 = null
}

const 图后缀 = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' }

/**
 * 杀整棵进程树（2027-01-02）。
 * 为什么：文件只读档下 server 是执行器（启动器-沙箱.exe）的子进程，
 * 只杀执行器，server 那边就剩个孤儿在跑（Windows 上父进程退了它照样活着）。
 */
function 杀树(pid) {
  const 号 = Number(pid)
  if (!Number.isFinite(号) || 号 <= 0) return false
  try {
    const r = spawnSync('taskkill', ['/PID', String(号), '/T', '/F'], { windowsHide: true, stdio: 'ignore' })
    if (r.status === 0) return true
  } catch { /* taskkill 不可用就退回 kill */ }
  try { process.kill(号, 'SIGKILL') } catch { /* 已经退了 */ }
  return false
}

/**
 * 把 SDK 的 callTool 结果规整成给模型/界面看的东西。isError 抛错，不伪造成功。
 * 2026-12-24（A 浏览器自检）：图片不再吞成「[图片]」——给了 存图目录 就把 base64 落盘，
 * 文本照旧拼，另回 { 文本, 图们:[{ type:'image', path, mimeType }] }。
 * 没给存图目录（老调用/测试）仍回字符串，行为跟以前一样。
 */
export function 规整结果(果, 选项 = {}) {
  if (果?.isError === true) {
    const 文本 = (果?.content ?? []).filter((b) => b?.type === 'text').map((b) => b.text).join('\n')
    throw new Error('MCP 工具报错：' + (文本 || '（没给原因）'))
  }
  const 存图目录 = typeof 选项?.存图目录 === 'string' ? 选项.存图目录 : ''
  const 段们 = []
  const 图们 = []
  for (const b of 果?.content ?? []) {
    if (b?.type === 'text') { 段们.push(b.text ?? ''); continue }
    if (b?.type !== 'image') continue
    const 数据 = typeof b.data === 'string' ? b.data : ''
    const 种 = String(b.mimeType ?? 'image/png')
    if (存图目录 === '' || 数据 === '') { 段们.push('[图片]'); continue }
    try {
      mkdirSync(存图目录, { recursive: true })
      const 名 = 'mcp-' + Date.now() + '-' + randomBytes(3).toString('hex') + '.' + (图后缀[种] ?? 'png')
      const 全 = join(存图目录, 名)
      writeFileSync(全, Buffer.from(数据, 'base64'))
      图们.push({ type: 'image', path: 全, mimeType: 种 })
    } catch {
      段们.push('[图片]')
    }
  }
  const 拼 = 段们.join('\n').trim()
  if (图们.length > 0) return { 文本: 拼 === '' ? '（截图见下）' : 拼, 图们 }
  return 拼 === '' ? '（工具没回东西）' : 拼
}

class MCP管理器 {
  #配置 = null
  #配置路径 = ''
  #起过 = false
  #服务器们 = new Map()   // 名 → { 客户端, 工具们, 超时毫秒 }
  #离线 = new Set()
  #错误们 = []
  #存图目录 = ''
  // 沙箱执行器 + 私有临时根（2027-01-02）：给「文件只读」档用。
  #执行器 = ''
  #临时根 = ''

  constructor(选项 = {}) {
    this.#配置 = 选项.配置 ?? null
    this.#配置路径 = typeof 选项.配置路径 === 'string' ? 选项.配置路径 : ''
    this.#存图目录 = typeof 选项.存图目录 === 'string' ? 选项.存图目录 : ''
    this.#执行器 = typeof 选项.执行器 === 'string' ? 选项.执行器 : ''
    this.#临时根 = typeof 选项.临时根 === 'string' ? 选项.临时根 : ''
  }

  async #连(项) {
    const 传输 = new StdioClientTransport(组传输参数(项, { 执行器: this.#执行器, 临时根: this.#临时根 }))
    const 客户端 = new Client({ name: 'changming', version: '0.1.0' })
    await 客户端.connect(传输)
    const { tools } = await 客户端.listTools()
    // 记下传输和 pid（2026-12-24）：退出时要能亲手杀子进程。
    // MCP server 是独立进程，Windows 上父进程退了它照样活着（孤儿）。
    this.#服务器们.set(项.名, { 客户端, 传输, 进程号: 传输.pid ?? null, 工具们: tools ?? [], 超时毫秒: 项.超时毫秒 })
  }

  /**
   * 列出要注册的工具（已脱敏、已压平、已命名）。
   * 第一次调用时读配置、连 server；之后只返回缓存。
   * @param {object} [筛选] { 服务器们?: string[] } —— 子智能体口子：按根筛 server 子集，缺省全量。
   */
  async 列工具(筛选 = {}) {
    if (!this.#起过) {
      this.#起过 = true
      const 配置 = this.#配置 ?? (this.#配置路径 !== '' ? 读配置(this.#配置路径) : null)
      const 果 = 校验(配置)
      this.#错误们 = 果.错误们
      if (果.开) {
        for (const 项 of 果.服务器们) {
          try {
            await this.#连(项)
          } catch (e) {
            this.#错误们.push('「' + 项.名 + '」起不来：' + String(e?.message ?? e))
            this.#离线.add(项.名)
          }
        }
      }
    }
    const 允许 = Array.isArray(筛选.服务器们) ? new Set(筛选.服务器们.map(String)) : null
    const 出 = []
    for (const [名, 项] of this.#服务器们) {
      if (允许 !== null && !允许.has(名)) continue
      if (this.#离线.has(名)) continue
      for (const 工具 of 项.工具们) {
        出.push({
          全名: 全名(名, 工具.name),
          server名: 名,
          tool名: String(工具.name),
          description: String(工具.description ?? ''),
          parameters: 压平参数(工具.inputSchema),
          超时毫秒: 项.超时毫秒,
        })
      }
    }
    return 出
  }

  /** 起不来/坏配置的错误们（给界面看）。 */
  错误们() {
    return [...this.#错误们]
  }

  /** 调一个工具。server 离线或连接断了就抛错（上层工具服务收口），绝不炸宿主。 */
  async 调(server名, tool名, 参数) {
    const 名 = String(server名)
    const 项 = this.#服务器们.get(名)
    if (项 === undefined) throw new Error('没有这个 MCP server：' + 名)
    if (this.#离线.has(名)) throw new Error('MCP server「' + 名 + '」离线')
    try {
      const 果 = await 项.客户端.callTool({ name: String(tool名), arguments: (参数 ?? {}) }, { timeout: 项.超时毫秒 })
      return 规整结果(果, { 存图目录: this.#存图目录 })
    } catch (e) {
      // 连接断了就标离线，别再连打；超时/业务错照常抛。
      if (/connection closed|not connected|disconnect|ECONN|EPIPE|closed/i.test(String(e?.message ?? e))) this.#离线.add(名)
      throw e
    }
  }

  async 关() {
    for (const [, 项] of this.#服务器们) {
      try { await 项.客户端.close() } catch { /* 关不掉不拦 */ }
      try { await 项.传输?.close?.() } catch { /* 关不掉不拦 */ }
      // 传输关掉只收了执行器，server 那个孙进程还在——补一刀杀整棵树。
      if (typeof 项.进程号 === 'number' && 项.进程号 > 0) 杀树(项.进程号)
    }
    this.#服务器们.clear()
    this.#离线.clear()
    this.#起过 = false
  }

  /**
   * 立刻关（2026-12-24）：不等协议握手，直接按 pid 杀子进程。
   * 为什么要有这一路：进程的 'exit' 事件里没法 await（异步还没做完就退出了），
   * 而 MCP server 是独立进程——Windows 上父进程退了就剩一堆孤儿进程占着内存和端口。
   */
  立刻关() {
    for (const [, 项] of this.#服务器们) {
      const 号 = 项.进程号
      if (typeof 号 === 'number' && 号 > 0) 杀树(号)
    }
    this.#服务器们.clear()
    this.#离线.clear()
    this.#起过 = false
  }

  /** 现在连着的 MCP server 进程（名 + pid），给面板和测试看。 */
  进程们() {
    return [...this.#服务器们].map(([名, 项]) => ({ 名, 进程号: 项.进程号 ?? null }))
  }
}
