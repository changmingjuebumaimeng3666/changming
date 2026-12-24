// 任务箱（宿主侧）——2026-12-05
// 不起子目录（容器里建目录被权限和标签卡住），直接用带前缀的文件：
//   tb-task-<编号>.json  宿主写，容器读完删
//   tb-res-<编号>.json   容器写，宿主读完删
//   tb-ready.flag        容器启动时写，表示活了
// 发起权全在宿主。
import { spawn, execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, unlinkSync, writeFileSync, copyFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { 报一次, 静默 } from '../核心/日志.js'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { 容器环境 } from './隔离档.js'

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
          try { unlinkSync(join(this.根, f)) } catch (e) { 静默(e, '任务箱') }
        }
      }
    } catch (e) { 静默(e, '任务箱') }
  }

  备料() {
    // 先让容器档案建出来，再建 LocalState（建在包目录下会继承低标签），最后授给容器身份。
    let sid = ''
    try { sid = execFileSync(join(这里, '启动器-容器.exe'), ['--sid'], { encoding: 'utf8' }).trim().replace(/^SID=/i, '') } catch (e) { 报一次(e, '任务箱-取SID') }
    try { mkdirSync(this.根, { recursive: true }) } catch (e) { 报一次(e, '任务箱-建目录') }
    if (sid !== '') { try { execFileSync('icacls', [this.根, '/grant', '*' + sid + ':(OI)(CI)F', '/T'], { stdio: 'ignore' }) } catch (e) { 报一次(e, '任务箱-授权') } }
    this.清残留()
    const node副本 = join(this.根, 'node.exe')
    if (!existsSync(node副本)) copyFileSync(process.execPath, node副本)
    // 2026-12-10 收口：目录必须降到 Low。容器是低完整性，写不了中完整性目录——哪怕 ACL 授了权也不行。
    try { execFileSync('icacls', [this.根, '/setintegritylevel', 'Low', '/T'], { stdio: 'ignore' }) } catch (e) { 报一次(e, '任务箱-降Low') }
    return node副本
  }

  async 启动(限时毫秒 = 20000) {
    const node副本 = this.备料()
    let 参们 = null
    try {
      const 源码 = readFileSync(join(这里, '子入口.mjs'), 'utf8')
      const b64 = Buffer.from(源码, 'utf8').toString('base64')
      // 2026-12-10 定案：容器里 node 跑不了脚本文件——解析路径要 lstat C:\，AppContainer 直接 EPERM（实测抓到）。
      // 所以代码不落盘：整段引导 base64 后走 -e 执行。base64 全是字母数字，不碰路径解析，也不碰引号转义。
      const 引导 = 'globalThis.CM_TASKKIT=' + JSON.stringify(this.根) +
        ';import("data:text/javascript;base64,' + b64 + '").catch(function(e){console.error(e)})'
      const 引导b64 = Buffer.from(引导, 'utf8').toString('base64')
      参们 = ['--cwd', this.根, '--', node副本, '-e', "eval(Buffer.from('" + 引导b64 + "','base64').toString('utf8'))"]
    } catch (e) { this.log('[任务箱] 读子入口失败：' + (e?.message ?? e)); return false }

    let 起错 = null
    try {
      this.log('[任务箱] 根=' + this.根 + ' node=' + node副本)
      // 2026-12-24：环境白名单化——别把内核 .env 里的模型钥匙带进容器
      this.子 = spawn(join(这里, '启动器-容器.exe'), 参们, { stdio: ['ignore', 'inherit', 'inherit'], detached: true, windowsHide: true, env: 容器环境({}, this.根) })
    } catch (e) { 起错 = e; this.子 = null }
    if (this.子 === null) { this.log('[任务箱] 起不来：' + (起错 === null ? 'spawn 返回空' : (起错.code ?? '') + ' ' + (起错.message ?? 起错))); return false }
    this.子.on('exit', (码) => this.log('[任务箱] 容器退出（码 ' + 码 + '）'))

    const 起 = Date.now()
    while (Date.now() - 起 < 限时毫秒) {
      if (existsSync(join(this.根, 'tb-ready.flag'))) { try { unlinkSync(join(this.根, 'tb-ready.flag')) } catch (e) { 静默(e, '任务箱') }; return true }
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
        try { 结果 = JSON.parse(readFileSync(结果文件, 'utf8')) } catch { 结果 = null }
        // 2026-12-10 修：文件可能刚建好还没写完，解析失败就等下一轮，别一读到就判死（容器里不能改名，去掉了 tmp+rename 的原子写）。
        if (结果 !== null) {
          try { unlinkSync(结果文件) } catch (e) { 静默(e, '任务箱') }
          try { unlinkSync(任务文件) } catch (e) { 静默(e, '任务箱') }
          if (结果.好 === true) return 结果.产物
          throw new Error('任务失败：' + (结果.错误 ?? '未知'))
        }
      }
      await new Promise((r) => setTimeout(r, 50))
    }
    try { unlinkSync(任务文件) } catch (e) { 静默(e, '任务箱') }
    this.停()
    throw new Error('任务超时（' + 限时毫秒 + 'ms）')
  }

  停() {
    try { this.子?.kill() } catch (e) { 静默(e, '任务箱') }
    this.子 = null
    this.清残留()
  }

  /** 子进程还在不在（2026-12-22）：跑()超时或容器自己崩了之后，子没了，可插件还记着「已起」，
   *  得靠这个把缓存掰回来——否则 确保() 会一直误以为容器活着，run_sandbox 永远「任务箱没启动」。 */
  还在() {
    return this.子 !== null && this.子.exitCode === null && this.子.signalCode === null
  }
}





