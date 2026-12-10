// 任务箱（宿主侧）——2026-12-05
// 不起子目录（容器里建目录被权限和标签卡住），直接用带前缀的文件：
//   tb-task-<编号>.json  宿主写，容器读完删
//   tb-res-<编号>.json   容器写，宿主读完删
//   tb-ready.flag        容器启动时写，表示活了
// 发起权全在宿主。
import { spawn } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, unlinkSync, writeFileSync, copyFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const 这里 = dirname(fileURLToPath(import.meta.url))

export function 容器包目录() {
  const 基 = process.env.LOCALAPPDATA ?? join(process.env.USERPROFILE ?? 'C:\\Users\\Public', 'AppData', 'Local')
  return join(基, 'Packages', 'changming.box9', 'LocalState')
}

export class 任务箱 {
  constructor({ log = () => {} } = {}) {
    this.log = log
    this.根 = 容器包目录()
    this.子 = null
  }

  清残留() {
    try {
      for (const f of readdirSync(this.根)) {
        if (f.startsWith('tb-task-') || f.startsWith('tb-res-') || f === 'tb-ready.flag' || f.endsWith('.json.tmp')) {
          try { unlinkSync(join(this.根, f)) } catch {}
        }
      }
    } catch {}
  }

  备料() {
    // 先让容器档案建出来，再建 LocalState（建在包目录下会继承低标签），最后授给容器身份。
    let sid = ''
    try { sid = execFileSync(join(这里, '启动器-容器.exe'), ['--sid'], { encoding: 'utf8' }).trim().replace(/^SID=/i, '') } catch {}
    try { mkdirSync(this.根, { recursive: true }) } catch {}
    if (sid !== '') { try { execFileSync('icacls', [this.根, '/grant', '*' + sid + ':(OI)(CI)F', '/T'], { stdio: 'ignore' }) } catch {} }
    this.清残留()
    const node副本 = join(this.根, 'node.exe')
    if (!existsSync(node副本)) copyFileSync(process.execPath, node副本)
    return node副本
  }

  async 启动(限时毫秒 = 20000) {
    const node副本 = this.备料()
    let 引导 = ''
    try {
      const 源码 = readFileSync(join(这里, '子入口.mjs'), 'utf8')
      引导 = 'globalThis.CM_TASKKIT=' + JSON.stringify(this.根) +
        "; await import('data:text/javascript;base64," + Buffer.from(源码, 'utf8').toString('base64') + "')"
    } catch (e) { this.log('[任务箱] 读子入口失败：' + (e?.message ?? e)); return false }

    // 2026-12-09：Electron 的作业对象会拦住创建进程，这里要求脱离作业\n    let 起错 = null
    try {
      this.log('[任务箱] 根=' + this.根 + ' node=' + node副本 + ' 引导长=' + 引导.length)
    this.子 = spawn(join(这里, '启动器-容器.exe'), ['--cwd', this.根, '--', node副本, '--input-type=module', '-e', 引导], { stdio: ['ignore', 'inherit', 'inherit'], detached: true, windowsHide: true })
    } catch (e) { 起错 = e; this.子 = null }
    if (this.子 === null) { this.log('[任务箱] 起不来：' + (起错 === null ? 'spawn 返回空' : (起错.code ?? '') + ' ' + (起错.message ?? 起错))); return false }
    this.子.on('exit', (码) => this.log('[任务箱] 容器退出（码 ' + 码 + '）'))

    const 起 = Date.now()
    while (Date.now() - 起 < 限时毫秒) {
      if (existsSync(join(this.根, 'tb-ready.flag'))) { try { unlinkSync(join(this.根, 'tb-ready.flag')) } catch {}; return true }
      await new Promise((r) => setTimeout(r, 100))
    }
    this.log('[任务箱] 等就绪超时')
    return false
  }

  async 跑(代码, 输入 = null, 限时毫秒 = 30000) {
    if (this.子 === null) throw new Error('任务箱没启动')
    const 编号 = 't' + Date.now() + randomUUID().slice(0, 6)
    const 任务文件 = join(this.根, 'tb-task-' + 编号 + '.json')
    writeFileSync(任务文件, JSON.stringify({ 编号, 代码, 输入 }), 'utf8')

    const 起 = Date.now()
    while (Date.now() - 起 < 限时毫秒) {
      const 结果文件 = join(this.根, 'tb-res-' + 编号 + '.json')
      if (existsSync(结果文件)) {
        let 结果 = null
        try { 结果 = JSON.parse(readFileSync(结果文件, 'utf8')) } catch {}
        try { unlinkSync(结果文件) } catch {}
        try { unlinkSync(任务文件) } catch {}
        if (结果 === null) throw new Error('结果文件读不出来')
        if (结果.好 === true) return 结果.产物
        throw new Error('任务失败：' + (结果.错误 ?? '未知'))
      }
      await new Promise((r) => setTimeout(r, 50))
    }
    try { unlinkSync(任务文件) } catch {}
    this.停()
    throw new Error('任务超时（' + 限时毫秒 + 'ms）')
  }

  停() {
    try { this.子?.kill() } catch {}
    this.子 = null
    this.清残留()
  }
}






