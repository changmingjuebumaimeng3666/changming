// 工具定义（2026-12-04 从 核心/工具.js 搬出来）
// 这里只放定义和执行体；注册权在 插件/工具-* 手里。
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { 干活, 看地盘, 设额外根, 设地盘 as 设工作台地盘 } from '../../核心/工作台.js'
import { search, renderHits } from '../../dsh-metabolism/recall.js'
import { info, warn } from '../../核心/日志.js'
import { 已放行 } from '../../核心/守门.js'
import { 列技能, 读技能 } from '../../核心/技能.js'
import { 用 as 用能力 } from '../../核心/插件表.js'
import { 问用户 } from '../../核心/问答.js'
import { 安全检查, 最大字数, 看自留地, 走目录, 模式转正则, 挡宪法, 取后台服务 } from '../../核心/工具.js'
import { 默认环境 } from '../../核心/环境.js'
import { 看沙箱 } from '../工作台.js'
import { 在真根内 } from '../真实路径.js'
import { 碰管理口 } from '../管理口.js'
import { 取实例 } from '../../核心/检查点.js'

/**
 * 算这一趟要不要放宽（2027-01-02）——纯函数，测试直接调。
 *
 * 病根：以前这段自己扫一遍命令文本里的盘符路径，只要沾到「地盘 + 沙箱额外根」外的就算
 * 「这一趟要放宽」，后台任务.js 见到额外根非空就加 --放宽，整条命令就不套沙箱跑了。
 * 而守门那边可能压根没弹过卡——路径在允许根内、命令又不「像在写」时，
 * 可疑和写越界都是空的，审批一次也没问。
 * 于是「命令里提到一个工作区外的绝对路径」= 静默拿到无沙箱的完整权限（实测复现）。
 *
 * 现在的口径（跟工作台的写路径一致，工作台.js:267）：只有用户点头过的路径才准放宽。
 * 没批过就不放宽——这一趟老老实实套着沙箱跑，写不进去就写不进去，模型看得到报错。
 *
 * @param {string} 命令文本 已经展开过环境变量的命令文本
 * @param {object} 选项 { 地盘, 沙箱额外根, 已批准, 环 }
 * @returns {string[]} 这一趟可以放宽的目录（空数组 = 不放宽）
 */
export function 算放宽目录(命令文本, { 地盘 = '', 沙箱额外根 = [], 已批准 = [], 环 = 默认环境 } = {}) {
  const 文本 = String(命令文本 ?? '')
  // 盘符路径：正斜杠也认（2027-01-02 修正）。
  // 以前这里只认反斜杠，而守门那边（路径范围.js 的 认路径）正斜杠也认——
  // 两边口径不一致：模型写 E:/长命/... 时守门会弹卡问，写完批了却因为这边没认出来
  // 而不放宽，命令照套沙箱跑，写不进去，用户看着像「批了也没用」。
  // 口径跟 认路径 保持一致：正斜杠、盘符绝对路径都认；协议:// 不认。
  const 盘符路径 = [...文本.matchAll(/(?<![A-Za-z0-9])([A-Za-z]:[\\/](?!\/)[^\s"`;,|)>]*)/g)].map((m) => m[1])
  const 沙箱根们 = [地盘, ...(Array.isArray(沙箱额外根) ? 沙箱额外根 : [])]
  const 批过们 = Array.isArray(已批准) ? 已批准.filter((x) => typeof x === 'string') : []
  const 批过 = (p) => 批过们.some((b) => String(b).toLowerCase() === String(p).toLowerCase()) || 已放行(p, 环)
  const 目录们 = []
  for (const p of 盘符路径) {
    // 可执行不算写入（2026-12-06）：跑 node、跑 exe 只是启动程序，不是往那儿写。
    if (/\.(exe|cmd|bat|com)$/i.test(p)) continue
    const 全 = resolve(p)
    if (在真根内(全, 沙箱根们)) continue   // 2027-01-03：按真实路径判，跟守门同一口径
    // 没批过 = 不放宽。
    if (!批过(全) && !批过(p)) continue
    const 目录 = dirname(全)
    if (目录 === '' || 目录 === 全) continue
    目录们.push(目录)
  }
  return [...new Set(目录们)]
}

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
    if (!后台) return '后台任务插件没挂上'

    // 沙箱自检（2027-01-03）：没出结论就不跑命令。
    // 以前首轮那一趟是「自检还没跑完，先按机制可用处理」——等于没验过就上。
    // 现在等一下结论（自检 1 秒多就完）；等不到就拒，并告诉人怎么自己跑一遍。
    if (typeof 后台.等自检 === 'function') {
      const 检 = await 后台.等自检({ 环境: 环 })
      if (检 && 检.有结论 === false) {
        return '被拦住了：沙箱自检还没出结论，这条命令没跑（不放行）。等宿主预热完再试，或者自己跑一次：node 程序\\工具\\沙箱自检.mjs。'
      }
    }

    // 这一趟要放宽给沙箱的目录。2026-12-25 收口：要不要问人只由守门一家管，
    // 这里不再自己判越界、不再问第二遍（两层「外面」的判据不一样，问两遍就是两张卡）。
    let 本次额外 = []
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
    // 管理端口不许工具碰（2026-12-07，2026-12-31 统一判据）：模型能自己发 HTTP，就能把沙箱开关拨了。
    // 这条是文字闸，挡的是它自己直连本机管理口；真要更狠，得在执行器层断网。
    // 判据在 核心/管理口.js：端口跟配置走，变量拼接、子表达式、相邻串拼接、前导零端口都认得出来。
    const 碰口 = 碰管理口(展开)
    if (碰口) return '被拦住了：' + 碰口
    // 放宽只认「用户点头过的」（2027-01-02）。病根与口径见 算放宽目录 的注释。
    本次额外 = 算放宽目录(展开, {
      地盘: 看地盘(环),
      沙箱额外根: 看沙箱(环).额外根 ?? [],
      已批准: 上下文?.已批准,
      环,
    })

    // 命令前像（2026-12-31）：这条命令要是改了「关键文件」，事后查得出来、退得回去。
    // 前像必须在命令起之前留（后台任务那边拿不到会话上下文）；
    // 比对放在后台任务的退出回调里——退出码和「真的结束了」只有那儿知道。
    const 检查点 = 取实例(上下文)
    const 会话号 = String(上下文?.会话号 ?? 上下文?.会话 ?? '')
    let 档号 = ''
    if (检查点?.命令前像) {
      try {
        const 前 = await 检查点.命令前像({ 环境: 环, 会话号, 命令: String(命令) })
        档号 = String(前?.档号 ?? '')
      } catch (e) { 档号 = '' }
    }
    const 有前像 = 档号 !== ''
    let 解校 = null
    const 校果 = new Promise((解) => { 解校 = 解 })
    const 结束回调 = async (信息) => {
      if (!档号) return null
      const 号 = 档号
      档号 = ''            // 同一条命令只校一次
      let r = null
      try {
        r = await 检查点?.命令后校验?.({ 档号: 号, 环境: 环, 会话号, 命令: String(命令), ...信息 })
      } catch (e) { r = { 错误: String(e?.message ?? e) } }
      解校?.(r)
      return r
    }
    const 起 = 后台.起(命令, { 地盘: 看地盘(环), 额外根: 本次额外, 环境: 环, 结束回调 })
    if (起?.错误) {
      // 命令压根没起来：前像用不上，扔掉，别让它一直占着对象库。
      if (档号) { try { await 检查点?.丢弃前像?.(档号) } catch (e) { /* 扔不掉就等清理 */ } 档号 = '' }
      return '起不来：' + 起.错误
    }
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
        // 2026-12-31：成败改看结构化的 退出码，不再靠「状态」这两个字：
        // 状态是人看的字符串（出错（码 3）），拿它当判据就是把显示格式当契约。
        const 状态 = String(状.状态 ?? '')
        const 码 = (状.退出码 === null || 状.退出码 === undefined) ? null : Number(状.退出码)
        const 成 = 码 === 0 || (码 === null && 状态 === '完了')
        const 尾巴 = 成 ? '' : '（' + 状态 + (码 === null ? '' : '，退出码 ' + 码) + '）'
        const 用时 = Math.round((Date.now() - 开始) / 1000)
        const 收尾 = 成 ? `（成功 · 用了 ${用时} 秒）` : `（失败 · 用了 ${用时} 秒${码 === null ? '' : ' · 退出码 ' + 码}）`
        推进度(状, true)
        // 命令后校验的结果要带回去（2026-12-31）：模型得知道这条命令动了什么，
        // 别让它以为「命令跑完了就等于什么都没变」。
        let 校注 = ''
        if (有前像) {
          // 超时从 5 秒放到 20 秒（2027-01-03）：后校验现在多扫一遍整根（秒级），
          // 5 秒不够的话，模型看到的就跟真实情况对不上。
          const r = await Promise.race([校果, new Promise((解) => setTimeout(() => 解(null), 20000))])
          const 附注 = []
          if (r?.改动数 > 0) {
            const 名们 = (Array.isArray(r.文件们) ? r.文件们 : []).slice(0, 3).map((p) => String(p).split(/[\\/]/).pop()).join('、')
            附注.push('\n（这条命令跑的时候改了 ' + r.改动数 + ' 个关键文件' + (名们 ? '：' + 名们 : '') +
              '。已经存成检查点 ' + r.点号 + '，可以在检查点页预览退回。）')
          } else if (r?.错误) {
            附注.push('\n（命令后校验没跑成：' + r.错误 + '）')
          }
          // 全量发现（2027-01-03）：白名单外的改动以前没人知道，现在知道了——
          // 但那一层只存了元数据、没存内容，所以退不回去，这话得说清楚，不能让人误以为能退。
          if (r?.发现数 > 0) {
            const 样 = (Array.isArray(r.发现们) ? r.发现们 : []).slice(0, 3).map((p) => String(p).split(/[\\/]/).pop()).join('、')
            附注.push('\n（这条命令还动了 ' + r.发现数 + ' 个关键文件以外的文件' + (样 ? '：' + 样 : '') +
              '。只发现了变化、没存内容，所以退不回去。完整清单在 ' + (r.发现清单 || '检查点库') + '。）')
          }
          校注 = 附注.join('')
        }
        const 正文 = 出 === '' && 尾巴 === '' ? '（没有输出）' + '\n' + 收尾 : 出 + (尾巴 === '' ? '' : '\n' + 尾巴) + '\n' + 收尾
        return 正文 + 校注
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
  async ({ command: 命令 }, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    const 后台 = 取后台服务()
    if (!后台) return '后台任务插件没挂上'
    // 沙箱自检（2027-01-03）：没出结论就不跑命令——后台命令也一样。
    if (typeof 后台.等自检 === 'function') {
      const 检 = await 后台.等自检({ 环境: 环 })
      if (检 && 检.有结论 === false) {
        return '被拦住了：沙箱自检还没出结论，这条命令没跑（不放行）。等宿主预热完再试，或者自己跑一次：node 程序\\工具\\沙箱自检.mjs。'
      }
    }
    // 命令前像（2026-12-31）：后台命令一样可能改关键文件，同样留前像、跑完比对。
    // 后台命令没人等着看结果，所以结果落在检查点页、审计和事件里。
    const 检查点 = 取实例(上下文)
    const 会话号 = String(上下文?.会话号 ?? 上下文?.会话 ?? '')
    let 档号 = ''
    if (检查点?.命令前像) {
      try {
        const 前 = await 检查点.命令前像({ 环境: 环, 会话号, 命令: String(命令) })
        档号 = String(前?.档号 ?? '')
      } catch (e) { 档号 = '' }
    }
    const 结束回调 = async (信息) => {
      if (!档号) return null
      const 号 = 档号
      档号 = ''
      try {
        return await 检查点?.命令后校验?.({ 档号: 号, 环境: 环, 会话号, 命令: String(命令), ...信息 })
      } catch (e) { return { 错误: String(e?.message ?? e) } }
    }
    const r = 后台.起(命令, { 地盘: 看地盘(环), 环境: 环, 结束回调 })
    if (r.错误) {
      if (档号) { try { await 检查点?.丢弃前像?.(档号) } catch (e) { /* 扔不掉就等清理 */ } }
      return '起不来：' + r.错误
    }
    return '起来了，编号 ' + r.编号 + '。用 read_job 取输出。'
  },
  { 用法: '跑得久的活直接 run_background，别干等；拿编号再用 read_job 取。' },
)
}
