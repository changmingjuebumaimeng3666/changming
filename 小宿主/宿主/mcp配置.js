// MCP 配置（2026-12-21）
// 读 mcp.json、校验字段、脱敏环境、组装 stdio 传输参数、压平 inputSchema。
// 这里全是纯函数 + 读文件，不起进程、不连服务器——进程和连接归 mcp.js 管。
// 为什么不放 程序\核心：核心保持零依赖，这里是 MCP 专用，跟 SDK 一伙，放宿主侧。
import { readFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

/** server/tool 名只留中英文字母、数字、下划线和短横，其余（空格/斜杠等）压成下划线，超长截断。 */
export function 洗名(名, 上限 = 64) {
  const 洗 = String(名 ?? '').replace(/[^\p{L}\p{N}_-]/gu, '_')
  const 截 = 洗.slice(0, 上限)
  return 截 === '' ? '_' : 截
}

/** 工具全名：mcp__<server>__<tool>（对齐 DSH / Claude Code）。raw 名才是线上名，全名只做注册键。 */
export function 全名(server名, tool名) {
  return 'mcp__' + 洗名(server名, 32) + '__' + 洗名(tool名)
}

/**
 * inputSchema → 工具服务的 parameters。
 * 只认最朴素的 {type:'object', properties, required}；遇 $ref / anyOf / 非 object
 * 就压平成「不校验」——宁可少校验，不卡死真工具。
 */
export function 压平参数(inputSchema) {
  const s = inputSchema ?? {}
  if (s && typeof s === 'object' && s.type === 'object'
    && s.properties !== null && typeof s.properties === 'object' && !Array.isArray(s.properties)) {
    return {
      type: 'object',
      properties: s.properties,
      required: Array.isArray(s.required) ? s.required : [],
    }
  }
  return { type: 'object', properties: {}, required: [] }
}

/** 读 mcp.json。没有或坏了返回 null（上层当「开=false」，软启动不拦内核）。 */
export function 读配置(路径) {
  try {
    if (!existsSync(路径)) return null
    const 文 = readFileSync(路径, 'utf8').replace(/^\uFEFF/, '')
    return JSON.parse(文)
  } catch {
    return null
  }
}

/** 环境脱敏：只给白名单键 + 配置里显式给的，绝不整份继承 process.env。 */
export function 脱敏环境(配置环境 = {}) {
  const 白名单 = ['PATH', 'SystemRoot', 'TEMP', 'TMP', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'PROGRAMFILES', 'ComSpec', 'windir', 'NUMBER_OF_PROCESSORS', 'OS']
  const 出 = {}
  for (const 键 of 白名单) {
    const 值 = process.env[键]
    if (值 !== undefined) 出[键] = 值
  }
  for (const [k, v] of Object.entries(配置环境 ?? {})) 出[k] = String(v)
  return 出
}

/** 单个 server 条目 → 规范对象。不对就抛（调用方记错误、跳过，不拖累别的）。 */
function 规范服务器(项, 序号) {
  if (项 === null || typeof 项 !== 'object') throw new Error('第 ' + 序号 + ' 个 server 不是对象')
  const 名 = 项.名
  if (typeof 名 !== 'string' || 名.length === 0 || 名.length > 32 || !/^[\p{L}\p{N}_-]+$/u.test(名)) throw new Error('第 ' + 序号 + ' 个 server 的「名」不合法（只认中英文字母/数字/下划线/短横，最多 32 字，不能有空格）')
  const 传输 = String(项.传输 ?? 'stdio')
  const 超时毫秒 = Math.max(1000, Number(项.超时毫秒) || 60000)
  if (传输 === 'stdio') {
    if (typeof 项.命令 !== 'string' || 项.命令 === '') throw new Error('「' + 名 + '」缺「命令」')
    // 隔离认两种（2027-01-02 把「文件只读」档做出来了，原计划里的步骤 7）：
    //   独立进程 —— 老样子，server 以你的身份跑，只靠环境脱敏 + 每次审批兜着。
    //   文件只读 —— 包进 启动器-沙箱.exe 的「文件只读」档：读不设限、网络不设限
    //              （server 大多要联网），写只许它自己的私有临时区。
    const 隔离 = String(项.隔离 ?? '独立进程')
    if (隔离 !== '独立进程' && 隔离 !== '文件只读') throw new Error('「' + 名 + '」的「隔离」只认「独立进程」或「文件只读」')
    return {
      名,
      传输,
      隔离,
      命令: 项.命令,
      参数: Array.isArray(项.参数) ? 项.参数.map(String) : [],
      环境: 项.环境 ?? {},
      工作目录: typeof 项.工作目录 === 'string' ? 项.工作目录 : '',
      超时毫秒,
    }
  }
  if (传输 === 'streamable-http') {
    // schema 留位：字段认了，代码分支以后接第一个远程 server 时再加（SDK 白送，半天不返工）。
    return { 名, 传输, 网址: String(项.网址 ?? ''), 头: 项.头 ?? {}, 超时毫秒 }
  }
  throw new Error('「' + 名 + '」的「传输」只认 stdio 或 streamable-http')
}

/** 校验整份配置：返回 {开, 服务器们, 错误们}。坏条目进错误们，不拖累好的（软启动）。 */
export function 校验(配置) {
  const 服务器们 = []
  const 错误们 = []
  const 见 = new Set()
  const 开 = 配置?.开 === true
  for (const [i, 项] of (配置?.服务器们 ?? []).entries()) {
    try {
      const 规范 = 规范服务器(项, i + 1)
      if (见.has(规范.名)) throw new Error('server 重名：' + 规范.名)
      见.add(规范.名)
      服务器们.push(规范)
    } catch (e) {
      错误们.push(String(e?.message ?? e))
    }
  }
  return { 开, 服务器们, 错误们 }
}

/**
 * 组装 stdio 传输参数（给 StdioClientTransport）。
 * 文件只读档（2027-01-02）：把 server 包进 启动器-沙箱.exe 的「文件只读」档。
 *   · 读不设限、网络不设限——server 大多要联网，而文件沙箱本来就不挡网络
 *     （挡网络的是容器档）；README 里「MCP 不套沙箱因为容器会断网」那条理由，
 *     对这一档不成立。
 *   · 写只许它自己的私有临时区（我们建的空目录，交给沙箱授权限）。
 *   · 拿不到执行器就起不来（失败关闭），不静默退回「独立进程」。
 */
export function 组传输参数(项, 选项 = {}) {
  const 环境 = 脱敏环境(项.环境)
  if (项.隔离 === '文件只读') {
    const 执行器 = String(选项.执行器 ?? '')
    if (执行器 === '') throw new Error('文件只读档要有沙箱执行器（没找到 启动器-沙箱.exe）')
    const 根 = join(String(选项.临时根 ?? tmpdir()), 'mcp-' + 洗名(项.名, 32))
    const 工作区 = join(根, 'ws')
    const 临时区 = join(根, 'tmp')
    mkdirSync(工作区, { recursive: true })
    mkdirSync(临时区, { recursive: true })
    环境.TEMP = 临时区
    环境.TMP = 临时区
    return {
      command: 执行器,
      args: ['--模式', '文件只读', '--工作区', 工作区, '--额外根', 临时区, '--', 项.命令, ...(项.参数 ?? [])],
      env: 环境,
      cwd: 工作区,
    }
  }
  const 出 = { command: 项.命令, args: 项.参数, env: 环境 }
  if (项.工作目录 !== '') 出.cwd = 项.工作目录
  return 出
}
