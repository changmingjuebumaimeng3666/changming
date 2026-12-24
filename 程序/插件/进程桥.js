// 进程桥（2026-12-05）
// 外来插件跑在子进程里，父进程只跟它换 JSON 消息。
//
// 三种模式：
//   · 普通：fork 子入口，走 Node 的 IPC。
//   · 受限令牌：本地 TCP + 启动器-受限令牌.exe（低完整性）。
//   · 容器：标准输入输出当通道 + 启动器-容器.exe（零能力 AppContainer）。
//     容器里连不了环回，也读不到 E 盘，所以插件和 node 都复制进容器自己的包里跑。
//
// 规矩：子进程拿不到 ctx、拿不到 fs；能力请求走父进程裁决；单次调用有时限；崩了看门狗拉起。
import { fork, spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { randomUUID } from 'node:crypto'
import { join, dirname } from 'node:path'
import { existsSync, mkdirSync, copyFileSync, cpSync, readFileSync, appendFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { 静默 } from '../核心/日志.js'
// 退档链（2026-12-13）：档位探测 + 一档一档往下退。
import { 链档们, 走退档链, 探缓存, 容器备料, 专用node路径, 容器环境 } from './隔离档.js'

const 这里 = dirname(fileURLToPath(import.meta.url))

export class 子进程插件 {
  #子 = null
  #等 = new Map()
  #序号 = 0
  #工具们 = []
  #超时毫秒 = 30000
  #要停 = false
  #重试 = 0
  #重试上限 = 3
  #发 = null
  #服务 = null
  #中转 = null
  #走链中 = false

  constructor({ 入口, 名, 裁决, log = () => {}, 超时毫秒, 模式 = '普通' }) {
    this.入口 = 入口
    this.名 = 名
    this.裁决 = typeof 裁决 === 'function' ? 裁决 : async () => { throw new Error('没有能力裁决器') }
    this.log = log
    if (Number(超时毫秒) > 0) this.#超时毫秒 = Number(超时毫秒)
    this.模式 = 模式
    // 退档链（2026-12-13）：实际跑起来的那一档、为什么退到它、走过了哪几档。
    this.档位 = null
    this.档位原因 = ''
    this.退档走过 = []
    // 资源上限与审计（2026-12-05）
    this.限额 = { 内存MB: 512, 作业内存MB: 1024, 进程数: 8, cpu秒: 120 }
  }

  get 工具们() { return this.#工具们 }

  /** 审计：一行一个事件，出事后能还原容器里干了什么。 */
  #审(事件, 附 = {}) {
    try {
      const 路 = join(这里, '..', '..', 'logs', '容器审计.jsonl')
      mkdirSync(dirname(路), { recursive: true })
      appendFileSync(路, JSON.stringify({ 时间: new Date().toISOString(), 插件: this.名, 事件, ...附 }) + '\n', 'utf8')
    } catch (e) { 静默(e, '进程桥') }
  }

  async 启动() {
    this.#要停 = false
    if (this.模式 === '链') return await this.#走链()
    if (this.模式 === '容器') return await this.#开容器()
    if (this.模式 === '受限令牌') return await this.#开受限()
    return await this.#开普通()
  }

  /**
   * 退档链（2026-12-13）：从强到弱一档一档试。
   * 先探事实（这一档在这台机器上到底能不能用），再起；起不来就退下一档。
   * 走过的每一档都记下来，界面上才说得清「为什么退到这一档」。
   *
   * 规矩：容器这一档必须由宿主直起（房本第十一节铁律 1）——
   * 本方法就长在宿主进程里，不在 run_command 里面套两层。
   */
  async #走链() {
    this.#走链中 = true
    try {
      const 果 = await 走退档链({
        档们: 链档们,
        探: async (档) => await 探缓存(档),
        起: async (档) => {
          if (档 === '容器') return await this.#开容器()
          if (档 === '受限令牌') return await this.#开受限()
          return await this.#开普通()
        },
      })
      this.退档走过 = 果.走过
      this.档位原因 = 果.原因
      if (果.失败 === true) {
        this.档位 = null
        this.log('warn', '[进程桥] ' + this.名 + ' 退档链走完，没有一档成得了：' + 果.原因 + '（容器和受限令牌都不行。先跑一次管理员引导：程序\\工具\\引导.cmd）')
        return false
      }
      this.档位 = 果.档
      this.#审('退档', { 档位: 果.档, 原因: 果.原因, 走过: 果.走过 })
      this.log('info', '[进程桥] ' + this.名 + ' 跑在「' + 果.档 + '」档：' + 果.原因)
      return true
    } finally {
      this.#走链中 = false
    }
  }

  async #接消息(m, 发) {
    if (m?.t === '回') {
      const 等 = this.#等.get(m.id)
      if (等 === undefined) return
      this.#等.delete(m.id)
      clearTimeout(等.计时器)
      if (m.ok) 等.好(m.value)
      else 等.坏(new Error(String(m.error ?? '被拒')))
      return
    }
    if (m?.t === '请求') {
      try {
        const 果 = await this.裁决(m.kind, m.payload, this.名)
        发({ t: '回', id: m.id, ok: true, value: 果 })
      } catch (e) {
        发({ t: '回', id: m.id, ok: false, error: String(e?.message ?? e) })
      }
      return
    }
    if (m?.t === '结果') {
      const 等 = this.#等.get(m.id)
      if (等 === undefined) return
      this.#等.delete(m.id)
      clearTimeout(等.计时器)
      if (m.ok) 等.好(m.value)
      else 等.坏(new Error(String(m.error ?? '执行出错')))
      return
    }
    if (m?.t === '崩了') {
      this.log('warn', '[进程桥] ' + this.名 + ' 崩了：' + m.文)
      this.#万崩()
    }
  }

  #万崩() {
    for (const [, 等] of this.#等) {
      clearTimeout(等.计时器)
      try { 等.坏(new Error('插件进程没了')) } catch (e) { 静默(e, '进程桥') }
    }
    this.#等.clear()
  }

  #收消息(读到, 发) {
    let 缓冲 = ''
    return (块) => {
      缓冲 += 块
      let 切 = 缓冲.indexOf('\n')
      while (切 >= 0) {
        const 行 = 缓冲.slice(0, 切).trim()
        缓冲 = 缓冲.slice(切 + 1)
        切 = 缓冲.indexOf('\n')
        if (行 === '') continue
        let m = null
        try { m = JSON.parse(行) } catch { continue }
        if (m?.t === '起来') { 读到(m); continue }
        if (m?.t === '就绪') { 读到(m); continue }
        if (m?.t === '错了') { 读到(m); continue }
        void this.#接消息(m, 发)
      }
    }
  }

  /** 普通模式：fork + IPC。 */
  #开普通() {
    return new Promise((好) => {
      let 成了 = false
      const 子 = fork(join(这里, '子入口.mjs'), [], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'], env: { ...process.env } })
      this.#子 = 子
      const 发 = (m) => { try { 子.send(m) } catch (e) { 静默(e, '进程桥') } }
      this.#发 = 发
      const 期限内 = setTimeout(() => {
        if (成了) return
        this.log('warn', '[进程桥] ' + this.名 + ' 十秒内没就绪，杀掉')
        try { 子.kill() } catch (e) { 静默(e, '进程桥') }
        好(false)
      }, 10000)

      子.on('message', async (m) => {
        if (m?.t === '起来') { 子.send({ t: 'init', 入口: this.入口 }); return }
        if (m?.t === '就绪') {
          成了 = true
          this.#重试 = 0
          clearTimeout(期限内)
          this.#工具们 = m.工具们 ?? []
          好(true)
          return
        }
        if (m?.t === '错了') {
          this.log('warn', '[进程桥] ' + this.名 + '：' + m.文)
          if (!成了) { clearTimeout(期限内); 成了 = true; 好(false) }
          return
        }
        await this.#接消息(m, 发)
      })

      子.on('exit', (码) => {
        this.log('warn', '[进程桥] ' + this.名 + ' 退出了（码 ' + 码 + '）')
        this.#万崩()
        if (!成了) { clearTimeout(期限内); 成了 = true; 好(false) }
        this.#看门狗()
      })
    })
  }

  /** 受限令牌模式：TCP + 低完整性启动器。 */
  #开受限() {
    return new Promise((好) => {
      let 成了 = false
      const 令牌 = randomUUID()
      // 受限模式用专用 node（2026-12-05）：插件用自己那份，防火墙只禁它，不影响宿主自己的 node。
      // 2026-12-13 堵洞：原来缺副本就退回宿主自己的 node——防火墙只挡那个副本，退回去等于没挡，
      // 禁网当场失效而且没人会知道。现在缺副本就不起这一档，让链退下一档；
      // 两档都不行就失败关闭（外来插件不加载），不悄悄落到「放行」去假装没事。
      const 插件node = 专用node路径()
      if (!existsSync(插件node)) {
        this.log('warn', '[进程桥] ' + this.名 + ' 插件专用 node 副本不在，受限令牌档挡不住网（防火墙只挡那个 exe），这一档不起了')
        好(false)
        return
      }
      const 服务 = createServer((套接字) => {
        套接字.setEncoding('utf8')
        const 发 = (x) => { try { 套接字.write(JSON.stringify(x) + '\n') } catch (e) { 静默(e, '进程桥') } }
        套接字.on('data', this.#收消息((m) => {
          if (m.t === '起来') {
            if (String(m.令牌 ?? '') !== 令牌) { try { 套接字.destroy() } catch (e) { 静默(e, '进程桥') }; return }
            this.#发 = 发
            发({ t: 'init', 入口: this.入口 })
            return
          }
          if (m.t === '就绪') {
            成了 = true
            this.#重试 = 0
            this.#工具们 = m.工具们 ?? []
            好(true)
            return
          }
          if (m.t === '错了') {
            this.log('warn', '[进程桥] ' + this.名 + '：' + m.文)
            if (!成了) { 成了 = true; 好(false) }
          }
        }, 发))
        套接字.on('error', () => {})
      })

      this.#服务 = 服务
      服务.listen(0, '127.0.0.1', () => {
        const 端口 = 服务.address().port
        // 2026-12-24：受限令牌子进程同样不继承内核环境（别漏模型钥匙）
        const 子 = spawn(join(这里, '启动器-受限令牌.exe'), ['--cwd', dirname(this.入口), '--', 插件node, join(这里, '子入口.mjs'), '--桥', '127.0.0.1:' + 端口, '--令', 令牌], { stdio: ['ignore', 'inherit', 'inherit'], env: 容器环境({}, dirname(this.入口)) })
        this.#子 = 子
        子.on('exit', (码) => {
          this.log('warn', '[进程桥] ' + this.名 + ' 受限进程退出了（码 ' + 码 + '）')
          this.#万崩()
          try { 服务.close() } catch (e) { 静默(e, '进程桥') }
          if (!成了) { 成了 = true; 好(false) }
          this.#看门狗()
        })
      })

      setTimeout(() => {
        if (成了) return
        this.log('warn', '[进程桥] ' + this.名 + ' 十五秒内没就绪（受限），放弃')
        try { this.#子?.kill() } catch (e) { 静默(e, '进程桥') }
        try { 服务.close() } catch (e) { 静默(e, '进程桥') }
        好(false)
      }, 15000)
    })
  }

  /** 容器模式：备料 → 用标准流当通道（2026-12-05）。
   *  容器跟宿主不在一个命名空间，命名管道看不见；标准句柄是继承来的，不靠名字找，
   *  所以宿主把子进程的输入输出当管道用：写 JSON 行进去，读 JSON 行回来。 */
  async #开容器() {
    try {
      // 备料（2026-12-13）：跟探测用同一套——建目录、授权、降 Low、复制 node。
      const 料 = 容器备料()
      this.容器文件 = { 根: 料.根, node副本: 料.node副本 }
    } catch (e) {
      this.log('warn', '[进程桥] ' + this.名 + ' 备料失败：' + (e?.message ?? e))
      return false
    }

    return await new Promise((好) => {
      let 成了 = false
      let 源码 = ''
      try { 源码 = readFileSync(this.入口, 'utf8') } catch (e) { this.log('warn', '[进程桥] ' + this.名 + ' 读不到插件源码：' + (e?.message ?? e)) }
      let 子入口源码 = ''
      try { 子入口源码 = readFileSync(join(这里, '子入口.mjs'), 'utf8') } catch (e) { this.log('warn', '[进程桥] 读子入口失败：' + (e?.message ?? e)) }

      const 地址 = 'data:text/javascript;base64,' + Buffer.from(子入口源码, 'utf8').toString('base64')
      const 引导 = 'globalThis.CM_STDIO=true; await import(' + JSON.stringify(地址) + ')'

      // 启动器只认 --sid / --cwd / --（2026-12-13 实测：多传 --内存MB 这些，
      // 它会把头一个参数当成「要执行的程序」去创建进程 → 报「创建进程失败 2」，
      // 容器档一开就废，链只能退到受限令牌）。
      // 资源上限由启动器自己写死（单进程 1GB、最多 16 个进程、启动器一死全收）。
      const 子 = spawn(join(这里, '启动器-容器.exe'), [
        '--cwd', this.容器文件.根, '--',
        this.容器文件.node副本, '--input-type=module', '-e', 引导,
      ], { stdio: ['pipe', 'pipe', 'inherit'], env: 容器环境({}, this.容器文件.根) })
      this.#子 = 子
      const 发 = (x) => { try { 子.stdin.write(JSON.stringify(x) + '\n') } catch (e) { 静默(e, '进程桥') } }
      this.#发 = 发

      子.stdout.setEncoding('utf8')
      子.stdout.on('data', this.#收消息((m) => {
        if (m.t === '起来') {
          this.#发 = 发
          发({ t: 'init', 源码 })
          return
        }
        if (m.t === '就绪') {
          成了 = true
          this.#重试 = 0
          this.#工具们 = m.工具们 ?? []
          好(true)
          return
        }
        if (m.t === '错了') {
          this.log('warn', '[进程桥] ' + this.名 + '：' + m.文)
          if (!成了) { 成了 = true; 好(false) }
        }
      }, 发))
      子.stdin.on('error', () => {})

      子.on('exit', (码) => {
        this.log('warn', '[进程桥] ' + this.名 + ' 容器进程退出了（码 ' + 码 + '）')
        this.#万崩()
        if (!成了) { 成了 = true; 好(false) }
        this.#看门狗()
      })

      setTimeout(() => {
        if (成了) return
        this.log('warn', '[进程桥] ' + this.名 + ' 二十秒内没就绪（容器），放弃')
        try { 子.kill() } catch (e) { 静默(e, '进程桥') }
        好(false)
      }, 20000)
    })
  }

  #看门狗() {
    try { this.#服务?.close() } catch (e) { 静默(e, '进程桥') }
    if (this.#要停) return
    if (this.#走链中) return   // 链正在往下退，别同时拉起第二个
    if (this.#重试 >= this.#重试上限) {
      this.log('warn', '[进程桥] ' + this.名 + ' 重试 ' + this.#重试上限 + ' 次仍失败，不再拉起')
      return
    }
    this.#重试 += 1
    const 等多久 = 500 * this.#重试
    this.log('info', '[进程桥] ' + this.名 + ' ' + 等多久 + 'ms 后重起（第 ' + this.#重试 + ' 次）')
    setTimeout(() => { if (!this.#要停) void this.启动() }, 等多久)
  }

  执行(名, 参) {
    const 子 = this.#子
    const 没起来 = 子 === null || 子 === undefined || 子.killed || 子.exitCode !== null
    if (没起来) return Promise.reject(new Error('插件进程不在'))
    const 发 = this.#发
    if (typeof 发 !== 'function') return Promise.reject(new Error('插件通道没接上'))
    return new Promise((好, 坏) => {
      const id = ++this.#序号
      const 计时器 = setTimeout(() => {
        this.#等.delete(id)
        this.log('warn', '[进程桥] ' + this.名 + ' 执行 ' + 名 + ' 超时，杀掉')
        发({ t: '退' })
        try { 子.kill() } catch (e) { 静默(e, '进程桥') }
        坏(new Error('执行超时（' + this.#超时毫秒 + 'ms）'))
      }, this.#超时毫秒)
      const 起 = Date.now()
      this.#审('调用', { 工具: 名 })
      this.#等.set(id, {
        好: (值) => { this.#审('结果', { 工具: 名, 耗时毫秒: Date.now() - 起 }); 好(值) },
        坏: (错) => { this.#审('失败', { 工具: 名, 耗时毫秒: Date.now() - 起, 错: String(错?.message ?? 错) }); 坏(错) },
        计时器,
      })
      发({ t: '调', id, 名, 参 })
    })
  }

  停() {
    this.#要停 = true
    try { this.#发?.({ t: '退' }) } catch (e) { 静默(e, '进程桥') }
    try { this.#子?.kill() } catch (e) { 静默(e, '进程桥') }
    try { this.#中转?.kill() } catch (e) { 静默(e, '进程桥') }
    try { this.#服务?.close() } catch (e) { 静默(e, '进程桥') }
  }
}
