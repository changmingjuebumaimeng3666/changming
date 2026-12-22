// 工具定义（2026-12-04 从 核心/工具.js 搬出来）
// 这里只放定义和执行体；注册权在 插件/工具-* 手里。
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs'
import { 干活, 看地盘, 设额外根, 设地盘 as 设工作台地盘 } from '../../核心/工作台.js'
import { search, renderHits } from '../../dsh-metabolism/recall.js'
import { info, warn } from '../../核心/日志.js'
import { 已放行 } from '../../核心/守门.js'
import { 有通行证, 通行证留痕 } from '../../核心/通行证状态.js'
import { 列技能, 读技能 } from '../../核心/技能.js'
import { 用 as 用能力 } from '../../核心/插件表.js'
import { 问用户 } from '../../核心/问答.js'
import { 安全检查, 最大字数, 看自留地, 走目录, 模式转正则, 挡宪法, 取后台服务 } from '../../核心/工具.js'
import { 默认环境 } from '../../核心/环境.js'
import { 看问审批, 看沙箱 } from '../工作台.js'
import { 在任一根内, 筛未批 } from '../路径范围.js'

export function 注册(服务) {
  if (服务 === undefined || typeof 服务.注册 !== 'function') throw new Error('工具-命令：得给一个工具服务')
  const 注册工具 = (定义, 执行, 选项) => 服务.注册(定义, 执行, 选项)

注册工具(
  {
    name: 'run_command',
    description: '在地盘里跑一条 PowerShell 命令，等结果；超三十秒自动转后台。',
    parameters: {
      type: 'object',
      properties: {
        command: { type: 'string', description: '要跑的命令' },
        timeout_ms: { type: 'number', description: '最多等多少毫秒，默认两分钟（最多十分钟）' },
        说明: { type: 'string', description: '这条命令要干什么（越界审批时原样显示给用户看）' },
      },
      required: ['command'],
    },
  },
  async ({ command: 命令, timeout_ms: 超时 }, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    const 该停 = typeof 上下文?.该停 === 'function' ? 上下文.该停 : () => false
    const 进度 = typeof 上下文?.进度 === 'function' ? 上下文.进度 : () => {}
    if (String(命令 ?? '').trim() === '') return '命令是空的'
    // 照 DSH 的口径（2026-12-02）：超时是参数，不是硬闸；到期不杀，转后台把编号和已有输出交回去。
    // 默认两分钟，最多十分钟——以前写死三十秒，压缩这种跑几分钟的活会被杀，结果交白卷。
    const 等 = Math.min(Math.max(Number(超时) || 120000, 1000), 600000)
    const 后台 = 取后台服务()
    if (后台 === null) return '后台任务插件没挂上'

    // 越界审批（2026-12-06）：命令里出现工作区外的绝对路径时，先问一句；批了只放宽这一趟。
    let 本次额外 = []
    // 审批凭据（2026-12-13）：守门批过一次，会把「已批准哪几条路径」跟着这次调用交下来。
    // 以前这里自己又问一遍用户——同一条命令弹两张卡，就是这么来的（用户 19:00 抓到的）。
    const 批过 = Array.isArray(上下文?.已批准) ? 上下文.已批准 : []
    // 先把常见环境变量展开再扫（2026-12-06）：命令里写 $env:USERPROFILE 时，光扫盘符会漏。
    const 展开 = String(命令)
      .replace(/\$env:USERPROFILE/gi, process.env.USERPROFILE ?? '')
      .replace(/%USERPROFILE%/gi, process.env.USERPROFILE ?? '')
      .replace(/\$env:APPDATA/gi, process.env.APPDATA ?? '')
      .replace(/%APPDATA%/gi, process.env.APPDATA ?? '')
      .replace(/\$env:LOCALAPPDATA/gi, process.env.LOCALAPPDATA ?? '')
      .replace(/%LOCALAPPDATA%/gi, process.env.LOCALAPPDATA ?? '')
      .replace(/\$env:TEMP/gi, process.env.TEMP ?? '')
      .replace(/%TEMP%/gi, process.env.TEMP ?? '')
    // 管理端口不许工具碰（2026-12-07）：模型能自己发 HTTP，就能把沙箱开关拨了。
    // 这条是文字闸，挡的是它自己直连本机管理口；真要更狠，得在执行器层断网。
    if (/(127\.0\.0\.1|localhost|0\.0\.0\.0)[:：\s]*(8123)/i.test(展开) || /:8123\b/.test(展开)) {
      return '被拦住了：本机管理端口（8123）不许工具自己访问，要改设置请在界面上点。'
    }
    const 盘符路径 = 展开.match(/[A-Za-z]:\\[^\s"']*/g) ?? []
    const 根们 = [看地盘(环), ...((看沙箱(环).额外根) ?? [])]
    const 外面 = 盘符路径.filter((p) => {
      // 可执行不算写入（2026-12-06）：跑 node、跑 exe 只是启动程序，不是往那儿写。
      // 写权限仍然一点不放——沙箱那边没给白名单，命令照样写不进去。
      if (/\.(exe|cmd|bat|com)$/i.test(p)) return false
      return !在任一根内(p, 根们)
    })
    if (外面.length > 0) {
      const 目录们 = [...new Set(外面.map((p) => String(p).replace(/[\\/][^\\/]*$/, '')))].filter((d) => /^[A-Za-z]:\\/.test(d))
      // 守门批过的路径不再问第二遍（2026-12-13）：一条命令只弹一张卡。
      // 守门已经把所有外部路径合并成一张卡问过用户、用户也批了；这儿再问就是双弹。
      const 没批 = 筛未批(外面, 批过)
      // 通行证期间不弹卡（2026-12-12）：照旧放宽这一趟，但留一行痕。
      // 以前这条命令自己的闸不认通行证——守门那边放行了，这儿还会再弹一次。
      if (有通行证()) {
        通行证留痕({ 动作: '通行证放行', 工具: 'run_command', 路径们: 外面, 原因: '命令要动工作区外面的地方' })
      } else if (没批.length > 0) {
        const 问 = 看问审批(环)
        if (typeof 问 !== 'function') return '越界，且没有审批通道：' + 没批.join('、')
        let 答 = null
        try {
          答 = await 问({ 问题: '命令要动工作区外面的地方：' + 没批.join('、') + '。只准这一次？', 选项们: ['允许一次', '拒绝'] })
        } catch { 答 = null }
        if (答 !== '允许一次') return '拒绝了：' + 没批.join('、')
      }
      // 全批过了也一样放宽这趟——只是不再打扰用户。
      本次额外 = 目录们
    }

    const 起 = 后台.起(命令, { 地盘: 看地盘(环), 额外根: 本次额外, 环境: 环 })
    if (起?.错误) return '起不来：' + 起.错误
    const 编号 = 起.编号
    const 截止 = Date.now() + 等
    const 开始 = Date.now()
    // 进度往页面推（2026-12-22）：以前命令跑起来是个黑盒——在干什么、走到哪一步、
    // 为什么慢，界面一个字都不显示。现在每秒推一次，工具卡上那行灰字实时滚。
    let 上次推 = 0
    const 推进度 = (状, 强制) => {
      const 现在 = Date.now()
      if (!强制 && 现在 - 上次推 < 1000) return
      上次推 = 现在
      try {
        进度({
          kind: 'tool进度',
          名: 'run_command',
          参: String(命令).slice(0, 90),
          秒: Math.round((现在 - 开始) / 1000),
          状态: String(状?.状态 ?? '跑着'),
          出: String(状?.输出 ?? '').slice(-800),
        })
      } catch (e) { /* 推进度失败不影响命令本身 */ }
    }
    while (Date.now() < 截止) {
      const 状 = 后台.读(编号)
      if (状?.错误) return 状.错误
      if (状.状态 !== '跑着') {
        const 出 = String(状.输出 ?? '')
        // 退出码要看得见（2026-12-06）：非零时把状态附在末尾，不然失败了也像成功。
        const 状态 = String(状.状态 ?? '')
        const 尾巴 = 状态 === '完了' ? '' : '（' + 状态 + '）'
        const 用时 = Math.round((Date.now() - 开始) / 1000)
        const 收尾 = 状态 === '完了' ? `（成功 · 用了 ${用时} 秒）` : `（${状态} · 用了 ${用时} 秒）`
        推进度(状, true)
        return 出 === '' && 尾巴 === '' ? '（没有输出）' + '\n' + 收尾 : 出 + (尾巴 === '' ? '' : '\n' + 尾巴) + '\n' + 收尾
      }
      // 用户按了停止（2026-12-22）：立刻把命令连它起的子进程一起杀掉。
      // 以前这里不看停止信号，所以按停止后还得等命令自己跑完（最长十分钟）。
      if (该停() === true) {
        try { 后台.停?.(编号) } catch (e) { /* 停了就行 */ }
        const 用时 = Math.round((Date.now() - 开始) / 1000)
        const 半截 = String(状.输出 ?? '').trim()
        推进度({ 状态: '被杀', 输出: 半截 }, true)
        const 半句 = 半截 === '' ? '' : '\n（被杀前已经产生的输出：\n' + 半截.slice(-2000) + '）'
        return `（你叫停了，这条命令被杀掉，跑了 ${用时} 秒。编号 ${编号}，已被标记为「被杀」。）${半句}`
      }
      推进度(状, false)
      await new Promise((r) => setTimeout(r, 250))
    }
    const 已有 = String(后台.读(编号)?.输出 ?? '').trim()
    const 尾巴 = 已有 === '' ? '' : '\n\n已有输出（可能不全）：\n' + 已有.slice(-2000)
    return `这条跑满 ${Math.round(等 / 1000)} 秒还没完，已留在后台，编号 ${编号}。用 read_job 取结果，stop_job 停掉。${尾巴}`
  },
  { 用法: '跑命令用 run_command；可以给 timeout_ms（默认两分钟，最多十分钟）。到点不杀，转后台给编号，用 read_job 取。', 超时: 620000 },
)

注册工具(
  {
    name: 'run_background',
    description: '在后台跑一条命令，立刻返回编号。',
    parameters: {
      type: 'object',
      properties: { command: { type: 'string', description: '要跑的命令' } },
      required: ['command'],
    },
  },
  ({ command: 命令 }, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    const 后台 = 取后台服务()
    if (后台 === null) return '后台任务插件没挂上'
    const r = 后台.起(命令, { 地盘: 看地盘(环), 环境: 环 })
    return r.错误 ? '起不来：' + r.错误 : '起来了，编号 ' + r.编号 + '。用 read_job 取输出。'
  },
  { 用法: '跑得久的活直接 run_background，别干等；拿编号再用 read_job 取。' },
)
}
