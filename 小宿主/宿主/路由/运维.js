// 宿主 · 路由 · 运维（2026-12-04）
// 这一域只管“屋子本身还好吗”：健康检查、用量、日志。不碰对话，不碰记忆。
import { appendFileSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { 查家, 查盘, 汇总, 看模型结果 } from '../../../程序/核心/探活.js'
import { 静默 } from '../../../程序/核心/日志.js'
import { 日志目录 } from '../../../程序/核心/路径.js'

/** 切档的一次性令牌（2026-12-08）：60 秒有效，用一次就作废。 */
let 切档令牌 = null

/**
 * 充值页按接口给（2026-12-24）：余额挂在各家自己的平台上，
 * 换一家模型服务商，充值按钮就得指到对的地方，不能永远指 DeepSeek。
 */
const 充值页们 = {
  deepseek: 'https://platform.deepseek.com/top_up',
  minimax: 'https://platform.minimax.io',
}
function 充值页(接口名) {
  const 名 = String(接口名 ?? '').toLowerCase()
  for (const [键, 页] of Object.entries(充值页们)) {
    if (名.includes(键)) return 页
  }
  return ''
}

/**
 * 心跳自己写的状态（2026-12-13）：家\记忆\代谢日志\心跳状态.json。
 * 心跳是活的，这个文件也是活的。以前右栏那行「看门」读的是 DSH 的看门狗，停在 12-02。
 */
function 读心跳状态(路径) {
  try {
    const j = JSON.parse(readFileSync(路径, 'utf8'))
    return {
      今日次数: Number(j?.今日次数) || 0,
      下次醒: Number(j?.下次醒) || 0,
      来源: String(j?.来源 ?? ''),
      原因: String(j?.原因 ?? ''),
    }
  } catch (e) { return { 今日次数: 0, 下次醒: 0, 来源: '', 原因: '' } }
}

export function 注册运维(表, 依赖) {
  const { 取会话, dayStr, 取根, 取上次清单, 取上次提示, 判模型, readBody, UI错误日志, 服务说明, 取选项, 位置, 取最近注入, 取假家根, 看预算, 看体检, archiveRoot, 读日志最近, 看首启, 取轮状态, 取授权档, 取当前号 } = 依赖

  表.登记('/health', async (req, res) => {
    const 会话 = 取会话()
    // 2026-12-11：以前固定回 ok:true，等于不管好坏都说好。
    // 现在返本地两条现算（家可写、盘剩余），加后台十分钟探一次的模型结果。
    const 项们 = [查家(archiveRoot), 查盘(archiveRoot)]
    const 模 = 看模型结果()
    if (模 !== null) 项们.push(模)
    const 汇 = 汇总(项们)
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({
      ok: 汇.好,
      说明: 汇.说明,
      项们: 汇.项们,
      step: 6,
      day: dayStr(),
      表层: 会话?.surface?.nodes?.length ?? 0,
      账本: 会话?.allEvents?.().length ?? 0,
      路由: 表.路径们().length,
      // 授权档（2027-01-01）：这一份实例在哪一档，写要不要点头。
      授权档: 取授权档 ? { 档: 取授权档().档, 说明: 取授权档().说明, 只读: 取授权档().只读, 审批策略: 取授权档().审批策略 } : null,
    }))
  })
  表.登记('/ui-error', async (req, res) => {
    try {
      const body = await readBody(req).catch(() => ({}))
      const 行 = JSON.stringify({
        时: new Date().toISOString(),
        消息: String(body?.消息 ?? '').slice(0, 400),
        栈: String(body?.栈 ?? '').slice(0, 2000),
        地址: String(body?.地址 ?? '').slice(0, 300),
      })
      appendFileSync(UI错误日志, 行 + '\n', 'utf8')
      console.log('[界面报错] ' + String(body?.消息 ?? '').slice(0, 200))
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/probe-judge', async (req, res) => {
    try {
      const 文 = await 判模型('你把下面这句话缩成一句不超过二十字的中文，只输出那一句。', '今天我们修压缩的挑段逻辑，先量水位再选段，最后写摘要替换表层。', 6000)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ 长度: String(文 ?? '').length, 开头: String(文 ?? '').slice(0, 80) }))
    } catch (e) {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ 错误: String(e?.message ?? e).slice(0, 200) }))
    }
  })

  表.登记('/usage', async (req, res) => {
    try {
      const 估 = (s) => {
        const 文 = String(s ?? '')
        const 中 = (文.match(/[\u4e00-\u9fff]/g) ?? []).length
        return Math.ceil(中 / 1.6 + (文.length - 中) / 4)
      }
      const 上次清单 = 取上次清单()
      let 上次提示 = Number(取上次提示()) || 0
      // 切回会话后用量归零（2026-12-06）：进程里的上次提示是 0，就从账本最后一条用量记录里捞回来。
      if (上次提示 === 0) {
        try {
          const 事件们 = 取会话()?.allEvents?.() ?? []
          for (let i = 事件们.length - 1; i >= 0; i -= 1) {
            const 值 = Number(事件们[i]?.data?.记下提示 ?? 0)
            if (值 > 0) { 上次提示 = 值; break }
          }
        } catch (e) { 静默(e, '运维') }
      }
      const 段 = 上次清单.filter((x) => x?.类 === '段落')
      const 注 = 上次清单.filter((x) => x?.类 === '注入')
      const 史 = 上次清单.filter((x) => x?.类 === '历史')
      // 中文按 1.6 字一个词估（2026-12-06）：以前按 4 字算，中文字数被压掉两三倍，水位拼不拢。
      const 估字 = (n) => Math.ceil((Number(n) || 0) / 1.6)
      const 系统 = 段.reduce((a, x) => a + 估字(x?.字), 0)
      const 注入 = 注.reduce((a, x) => a + 估字(x?.字), 0)
      const 对话 = 史.length > 0
        ? 史.reduce((a, x) => a + 估字(x?.字), 0)
        : Math.max(0, 上次提示 - 系统 - 注入)
      let 工具 = 0
      try {
        const 声明 = 取根()?.tools?.声明?.() ?? []
        工具 = 估(JSON.stringify(声明))
      } catch (e) { 静默(e, '运维') }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      const 合计 = 系统 + 工具 + 注入 + Math.max(0, 对话)
      // 差额说明（2026-12-06）：接口报的才是真数，分段是估的；差的那些单独列出来，别让它凭空消失。
      const 其他 = Math.max(0, 上次提示 - 合计)
      res.end(JSON.stringify({ ok: true, 窗口: 1000000, 已用: 上次提示, 系统, 工具, 注入, 对话: Math.max(0, 对话), 其他 }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/balance', async (req, res) => {
    try {
      const 配 = 取根()?.models?.读 ? 取根().models.读() : { 接口们: [] }
      const 名 = 配?.默认 ?? ''
      const 条 = (配?.接口们 ?? []).find((x) => x.名 === 名) ?? (配?.接口们 ?? [])[0]
      const 钥匙 = String(条?.钥匙 ?? process.env.DEEPSEEK_API_KEY ?? '')
      if (钥匙 === '') {
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 说明: '没有钥匙，查不了余额' }))
        return
      }
const 基 = String(条?.地址 ?? 'https://api.deepseek.com/v1').replace(/\/v1\/?$/, '')
      // 2026-12-24：余额是 deepseek 这家挂在自家平台上的接口（/user/balance）。
      // 换一家（比如 MiniMax）就没有这个接口——明说「查不了」，
      // 别拿一个错数字糊弄人；充值按钮按接口指到对的地方。
      if (!/deepseek/i.test(基)) {
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({
          ok: false,
          说明: '这个接口查不了余额（余额挂在服务商自己的平台上）',
          接口: String(条?.名 ?? ''),
          充值页: 充值页(String(条?.名 ?? '')),
        }))
        return
      }
      const r = await fetch(基 + '/user/balance', { headers: { authorization: 'Bearer ' + 钥匙 }, signal: AbortSignal.timeout(15000) })
      const 文 = await r.text()
      if (!r.ok) {
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 说明: '查不到：回了 ' + r.status + ' ' + 文.slice(0, 120) }))
        return
      }
      const j = JSON.parse(文)
      const 币 = (j?.balance_infos ?? [])[0] ?? {}
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({
        ok: true,
        能用: j?.is_available === true,
        余额: Number(币?.total_balance ?? 0),
        币种: String(币?.currency ?? 'CNY'),
        充值: Number(币?.topped_up_balance ?? 0),
        赠送: Number(币?.granted_balance ?? 0),
        充值页: 充值页(String(条?.名 ?? '')),
      }))
    } catch (e) {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 说明: String(e?.message ?? e) }))
    }
  })
  表.登记('/kernel', async (req, res) => {
    try {
      const 根 = 取根()
      const 选项 = 取选项()
      const 表们 = [
        ['session', '会话'],
        ['memory', '记忆'],
        ['compaction', '压缩'],
        ['hydrate', '水合'],
        ['tools', '工具'],
        ['approval', '审批'],
        ['models', '模型接口'],
        ['heartbeat', '心跳'],
      ].map(([名, 短]) => ({ 名, 短, 说明: 服务说明[名] ?? '', 活着: 根?.[名] !== undefined }))
      const 阈值 = {
        软线: Number(选项.softTokens ?? 500000),
        硬线: Number(选项.thresholdTokens ?? 550000),
        压完留: Number(选项.retainTokens ?? 560000),
        单次最多: Number(选项.maxSingleCutTokens ?? 120000),
        保底: Number(选项.minKeepTokens ?? 80000),
        挤出线: Number(选项.overflowThresholdTokens ?? 850000),
        折叠预算: Number(选项.summaryBudgetTokens ?? 120000),
        生成上限: Number(位置.生成上限 ?? 256000),
      }
      const 注入们 = (取最近注入() ?? []).map((x) => ({ 名: x.名, 字: Number(x.字) || 0 }))
      const 插件们 = Array.isArray(根?.插件登记)
        ? 根.插件登记
        : (Array.isArray(根?.插件名单) ? 根.插件名单.map((名) => ({ 名, 来源: 'unknown', 能力: [] })) : [])
      const 工具名们 = 根?.tools?.名字表 ? 根.tools.名字表() : []
      const 工具版本号 = 根?.tools?.版本 ? 根.tools.版本() : 0
      const 花费 = 看预算(取假家根(), Number(选项.每日上限 ?? 8))
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({
        ok: true, 服务们: 表们, 插件们,
        工具用法: 根?.tools?.用法表 ? 根.tools.用法表() : {},
        阈值, 注入们, 工具们: 工具名们, 工具版本: 工具版本号, 花费, 体检: 看体检(),
        心跳: 根?.heartbeat?.看 ? 根.heartbeat.看() : null,
        // 授权档（2027-01-01）：这一份实例现在在哪一档，写要不要点头。
        授权档: 取授权档 ? { 档: 取授权档().档, 说明: 取授权档().说明, 只读: 取授权档().只读, 审批策略: 取授权档().审批策略 } : null,
      }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })
   // 沙箱现状（2026-12-06）：模式、白名单、最近审计。面板用。
   // 切沙箱档位（2026-12-06）：仅可查看 / 工作区内修改 / 完全权限，立刻生效并写进配置。
   // 补标签（2026-12-06）：让内核以正常身份把某个根下已有文件标成低完整性。
  表.登记('/sandbox/relabel', async (req, res) => {
    let 体 = {}
    try { 体 = await readBody(req) } catch (e) { 静默(e, '运维') }
    try {
      const { 干活 } = await import('../../../程序/核心/工作台.js')
      const 果 = await 干活({ 做: '重标', 路径: String(体?.路径 ?? ''), 额外根: (Array.isArray(体?.额外根) ? 体.额外根 : []) })
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: !果?.错误, ...果 }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })
  // 路由名用 ASCII（2026-12-13）：浏览器会把中文路径转成百分号编码，宿主按原样匹配，
  // 中文路由一律 404。项目里所有路由都是 ASCII，这里也照着来。
  表.登记('/plugin-tier', async (req, res) => {
    // 当前档位（2026-12-13）：外来代码现在跑在哪一档，退档原因是哪句。
    const 档 = 取根()?.插件档位 ?? null
    const 首启 = typeof 看首启 === 'function' ? 看首启() : null
    // 三档在这台机器上能不能用——后台探，不阻塞界面。
    let 快照 = null
    try {
      const { 档位快照 } = await import('../../../程序/插件/隔离档.js')
      快照 = await 档位快照()
    } catch (e) { 静默(e, '运维') }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true, 档位: 档, 快照, 首启 }))
  })
  // 机器准备情况（2026-12-13）：外来插件要安全地跑，得先做一次管理员引导——
  // 插件专用 node 副本、防火墙规则、容器档案。缺哪几件，这里说了算。
  表.登记('/setup', async (req, res) => {
    try {
      const { 查引导 } = await import('../../../程序/插件/引导.js')
      const 引导 = await 查引导()
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, ...引导 }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })
 表.登记('/sandbox/token', async (req, res) => {
    // 一次性令牌（2026-12-08）：给界面切档用。工具碰不到管理端口，也就拿不到它。
    const 令牌 = randomUUID()
    切档令牌 = { 值: 令牌, 到: Date.now() + 60000 }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true, 令牌, 有效秒: 60 }))
  })
 表.登记('/sandbox/mode', async (req, res) => {
    let 体 = {}
    try { 体 = await readBody(req) } catch (e) { 静默(e, '运维') }
    const 要 = String(体?.模式 ?? '')
    // 切档要人点一下（2026-12-08 改）：以前走审批卡，可这张卡只在对话轮里才有人挂，
    // 界面自己发的请求等不到人点，就永远是“无人应答”。改成界面先弹确认框，
    // 再拿一个一次性令牌来换——工具碰不到管理端口，拿不到令牌，照样绕不过去。
    const 令 = String(体?.令牌 ?? '')
    const 验 = 切档令牌 !== null && 切档令牌.值 === 令 && Date.now() < 切档令牌.到
    切档令牌 = null
    if (!验) {
      res.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: '切沙箱要人点一下：令牌不对或过期' }))
      return
    }
    if (!['read-only', 'workspace-write', 'full'].includes(要)) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: '模式只能是 read-only / workspace-write / full' }))
      return
    }
    try {
      const { 设沙箱 } = await import('../../../程序/核心/工作台.js')
      const { 设默认模式 } = await import('../../../程序/核心/沙箱策略.js')
      const 开 = 要 !== 'full'
      const 模式 = 要 === 'read-only' ? 'read-only' : 'workspace-write'
      设沙箱({ 开, 模式 }, 取根()?.环境)
      设默认模式(模式)
      try {
        const { ROOT } = await import('../../宿主/位置.js')
        const 路 = join(ROOT, '配置.json')
        const 配置 = JSON.parse(readFileSync(路, 'utf8'))
        配置.沙箱开 = 开
        配置.沙箱模式 = 模式
        // 末尾补换行（2026-12-13）：原来写回不带换行，切一次档就把配置文件末尾啃一口，
        // git diff 天天报「No newline at end of file」。通行证插件写配置时是带换行的，照它来。
        writeFileSync(路, JSON.stringify(配置, null, 2) + '\n', 'utf8')
      } catch (e) { 静默(e, '运维') }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 开, 模式 }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  // 状态右栏（2026-12-13 定调「素面」第 2 步）：常驻那条窄栏的数据，一次给全。
  // 为什么要有：长命是常驻的本地程序，「它现在在干什么、跑在哪一档、今天花了多少」
  // 这些事以前只写日志、只散在各页里——用户得自己去找。右栏把它们摆在一处。
  表.登记('/rail', async (req, res) => {
    const 记忆 = String(位置.记忆根 ?? '')
    const 今日目录 = join(archiveRoot, dayStr())
    const 读一个 = (名, 取默认) => {
      try {
        const 身 = readFileSync(join(记忆, 名), 'utf8')
        return JSON.parse(身)
      } catch (e) {
        // 文件还没有是常态（比如还没派过活，待办.json 根本不存在）——不算错，别刷 静默.log（2027-01-01）。
        if (e?.code !== 'ENOENT') 静默(e, '运维')
        return 取默认
      }
    }
    // 沙箱：跟 /sandbox 一样现读配置，别拿开机时那份。
    let 开 = false
    let 模式 = 'workspace-write'
    let 工作区 = ''
    try {
      const { 读位置 } = await import('../../宿主/位置.js')
      const 新 = 读位置()
      开 = 新.沙箱开 === true
      模式 = 新.沙箱模式 ?? 'workspace-write'
      工作区 = String(新.地盘 ?? '')
    } catch (e) { 静默(e, '运维') }
    // 外来代码档位：跟 /plugin-tier 同源，快照有五分钟缓存，不要每次都探。
    let 插件档 = ''
    let 插件原因 = ''
    try {
      const { 档位快照 } = await import('../../../程序/插件/隔离档.js')
      const 快照 = await 档位快照()
      插件档 = String(快照?.档位 ?? '')
      插件原因 = String(快照?.原因 ?? '')
    } catch (e) { 静默(e, '运维') }
    // 命令行档：M4-a 定的那一条轴——跑自己的命令现在落在哪一档。
    // 降级不静默，这一行就是让降级在界面上看得见。
    let 命令行档 = ''
    let 命令行原因 = ''
    try {
      const { 看命令行档 } = await import('../../../程序/核心/工作台.js')
      const 档 = 看命令行档()
      命令行档 = String(档?.档 ?? '')
      命令行原因 = String(档?.原因 ?? '')
    } catch (e) { 静默(e, '运维') }
    // 今日归档：今天那天目录里有多少个归档文件。
    let 今日归档 = 0
    try {
      今日归档 = readdirSync(今日目录).filter((x) => x.endsWith('.jsonl')).length
    } catch (e) { /* 今天还没归档 */ }
    // 心跳：心跳自己写的账（活的）。DSH 的 看门.json 不用了——它停在 12-02，是死的。
    const 心跳状态 = 读心跳状态(join(日志目录(archiveRoot), '心跳状态.json'))
    const 待办表 = 读一个('待办.json', null)
    const 待办们 = (Array.isArray(待办表?.items) ? 待办表.items : []).slice(0, 8).map((x) => ({
      标题: String(x?.标题 ?? ''),
      卡在哪: String(x?.卡在哪 ?? ''),
      下一步: String(x?.下一步 ?? ''),
      截止: String(x?.截止 ?? ''),
    }))
    // 体检：这套机器缺了几件。全好就一条都不报。
    let 缺口 = []
    try {
      const 体检 = 看体检()
      缺口 = (Array.isArray(体检) ? 体检 : []).filter((x) => x.好了 !== true).map((x) => String(x.名 ?? ''))
    } catch (e) { 静默(e, '运维') }
    // 今日说了几句：从今天的账本里数（不是从归档数——归档是压缩时才写的）。
    // 事件结构照账本真样：{ seq, type, data: { message: { content: [...] } }, time }。
    let 今日句 = 0
    try {
      const 会话 = 取会话()
      const 今天 = new Date().toDateString()
      const 事件们 = 会话?.allEvents?.() ?? []
      for (const e of 事件们) {
        const 时 = Number(e?.time ?? 0)
        if (!时 || new Date(时).toDateString() !== 今天) continue
        // 说了 = 用户说的话（user/message）加长命回的话（assistant/message）。
        if (e?.type === 'user/message' || e?.type === 'assistant/message') 今日句 += 1
      }
    } catch (e) { 静默(e, '运维') }
    // 这一轮跑了多久：在跑就现算，跑完了就报最后一次开轮到现在。
    let 本轮秒 = 0
    let 在跑 = false
    let 上一轮秒 = 0
    try {
      const 轮 = 取轮状态?.()
      在跑 = 轮?.有轮在跑 === true
      上一轮秒 = Number(轮?.上一轮秒 ?? 0)
      const 开始于 = Number(轮?.开始于 ?? 0)
      // 只在跑的时候算这一轮。空闲时那个「开始于」是上一轮的，算下去会一直涨。
      if (在跑 && 开始于 > 0) 本轮秒 = Math.max(0, Math.round((Date.now() - 开始于) / 1000))
    } catch (e) { 静默(e, '运维') }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({
      ok: true,
      沙箱: { 开, 模式, 工作区 },
      插件档, 插件原因,
      命令行档, 命令行原因,
      缺口,
      本轮: { 在跑, 秒: 本轮秒, 上一轮秒 },
      今日: {
        归档: 今日归档,
        说了: 今日句,
        心跳次数: Number(心跳状态?.今日次数 ?? 0),
        下次醒: Number(心跳状态?.下次醒 ?? 0),
        心跳来源: String(心跳状态?.来源 ?? ''),
      },
      待办们,
    }))
  })

  // 侧栏计数（2026-12-13 定调「素面」）：每一页有多少条，摆在这个页签右边。
  // 为什么要有：以前只有会话那条有数字，其余页签点进去才知道里面有多少。
  // 数据都是现算的，不另存一份——存了就会跟真东西对不上。
  表.登记('/counts', async (req, res) => {
    const 数 = { 对话: 0, 记忆: 0, 人格: 0, 插件: 0, 内核: 0, 待办: 0 }
    try {
      // 对话：账本上一共记了多少条（跟 /health 的「账本」同源）。
      // 不从会话列表数——当前会话还没落盘，那个列表里根本没有它。
      // 记忆：表层上现在有多少条节点（/health 的「表层」）。
      const 会话 = 取会话()
      数.对话 = Number(会话?.allEvents?.().length ?? 0)
      数.记忆 = Number(会话?.surface?.nodes?.length ?? 0)
    } catch (e) { 静默(e, '运维') }
    try {
      // 人格：判断 + 关系史，两份都算
      const 目 = join(位置.记忆根, '人格')
      const 数行 = (名) => {
        try { return readFileSync(join(目, 名), 'utf8').split('\n').filter((x) => x.trim() !== '').length } catch { return 0 }
      }
      数.人格 = 数行('判断.jsonl') + 数行('关系史.jsonl')
    } catch (e) { 静默(e, '运维') }
    try {
      // 插件：根上挂了多少个
      const 根 = 取根()
      const 名单 = Array.isArray(根?.插件登记) ? 根.插件登记 : []
      数.插件 = 名单.length
    } catch (e) { 静默(e, '运维') }
    try {
      // 内核：装了几个服务（体检结果就是服务清单）
      const 体检 = 看体检()
      数.内核 = Array.isArray(体检) ? 体检.length : 0
    } catch (e) { 静默(e, '运维') }
    try {
      // 待办：还悬着几件。
      // 文件还没有是常态（还没派过活）——别当错。以前这里每 5 秒往 静默.log 写一条 ENOENT，
      // 静默.log 都快 1MB 了，别的错埋在里面都找不着（2027-01-01）。
      const 待办路 = join(位置.记忆根, '待办.json')
      if (existsSync(待办路)) {
        const 身 = JSON.parse(readFileSync(待办路, 'utf8'))
        数.待办 = Array.isArray(身?.items) ? 身.items.length : 0
      }
    } catch (e) { 静默(e, '运维') }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    res.end(JSON.stringify({ ok: true, 数, 会话号: String(取当前号?.() ?? '') }))
  })

  // 界面版本（2026-12-13）：宿主这边换了新包，界面自己好知道。
  // 为什么要有：壳里的窗口不会自动刷新，用户看到的还是旧界面，还以为改动没生效。
  // 这条路由回当前 bundle.js 的时间戳，界面拿它跟自己载入时的那份比——不一样就是有新包。
  表.登记('/build', async (req, res) => {
    let 版本 = 0
    let 时刻 = ''
    try {
      const { ROOT } = await import('../../宿主/位置.js')
      const { statSync } = await import('node:fs')
      const 包 = join(ROOT, 'public', 'bundle.js')
      版本 = Math.round(statSync(包).mtimeMs)
      时刻 = new Date(版本).toISOString()
    } catch (e) { 静默(e, '运维') }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    res.end(JSON.stringify({ ok: true, 版本, 时刻 }))
  })

  表.登记('/sandbox', async (req, res) => {
    // 现读配置（2026-12-08）：以前回的是开机时读的那份 位置，运行时改了它不知道，
    // 界面上就会出现“配置是开的、显示是完全权限”。
    let 开 = 位置.沙箱开 === true
    let 模式 = 位置.沙箱模式 ?? 'workspace-write'
    let 额外根 = Array.isArray(位置.沙箱额外根) ? 位置.沙箱额外根 : []
    try {
      const { 读位置 } = await import('../../宿主/位置.js')
      const 新 = 读位置()
      开 = 新.沙箱开 === true
      模式 = 新.沙箱模式 ?? 'workspace-write'
      额外根 = Array.isArray(新.沙箱额外根) ? 新.沙箱额外根 : 额外根
    } catch (e) { 静默(e, '运维') }
    let 审计 = []
    try {
      const 路 = join(位置.记忆根, '..', '..', 'logs', '沙箱审计.jsonl')
      const 行 = readFileSync(路, 'utf8').trim().split('\n').filter(Boolean)
      审计 = 行.slice(-8).map((x) => { try { return JSON.parse(x) } catch { return null } }).filter(Boolean)
    } catch (e) { 静默(e, '运维') }
    // 档位（2026-12-13，M4）：沙箱现在在哪一档、为什么在这档。
    // 还没探过就现探一次——界面点开就能看到答案。
    let 档位 = { 档: '未知', 原因: '还没探过', 缺口们: [], 自检: null }
    try {
      const { 探命令行档, 看命令行档 } = await import('../../../程序/核心/工作台.js')
      档位 = 看命令行档().档 === '未知' ? await 探命令行档({ 沙: 取根()?.环境?.沙箱 }) : 看命令行档()
    } catch (e) { 静默(e, '运维') }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true, 开, 模式, 工作区: 位置.地盘, 额外根, 审计, 档位 }))
  })
 表.登记('/stats', async (req, res) => {
    const 数行 = (p) => { try { return readFileSync(p, 'utf8').split('\n').filter((l) => l.trim() !== '').length } catch { return 0 } }
    const 会话 = 取会话()
    const 记忆 = join(archiveRoot, '..')
    let 归档 = 0
    try {
      for (const d of readdirSync(archiveRoot)) {
        try { 归档 += readdirSync(join(archiveRoot, d)).filter((x) => x.endsWith('.jsonl')).length } catch (e) { 静默(e, '运维') }
      }
    } catch (e) { 静默(e, '运维') }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({
      判断: 数行(join(记忆, '人格', '判断.jsonl')),
      关系史: 数行(join(记忆, '人格', '关系史.jsonl')),
      时间线: 数行(join(记忆, '时间线.jsonl')),
      归档,
      表层: 会话.surface.nodes.length,
      账本: 会话.allEvents().length,
    }))
  })

  表.登记('/memory/search', async (req, res, url) => {
    const 问 = String(url?.searchParams?.get('q') ?? '').trim()
    if (问 === '') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 说明: '搜点什么？' }))
      return
    }
    try {
      const { searchArchive } = await import('../../../程序/dsh-metabolism/recall.js')
      const 果 = searchArchive(archiveRoot, 问, { limit: 20 })
      const 命中 = (果.hits ?? []).map((h) => ({
        文: String(h.text ?? ''), 天: String(h.day ?? ''), 时: Number(h.time ?? 0),
        角色: String(h.role ?? ''), 分: Number(h.score ?? 0), 出处: String(h.file ?? ''),
      }))
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 问, 扫了: 果.scanned, 词: 果.terms, 命中 }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })
  表.登记('/memory/timeline', async (req, res) => {
    try {
      const 记忆 = join(archiveRoot, '..')
      const 行 = readFileSync(join(记忆, '时间线.jsonl'), 'utf8').split('\n').filter((l) => l.trim() !== '')
      const 条 = 行.map((x) => { try { return JSON.parse(x) } catch { return null } }).filter(Boolean)
      // 时间线按日期倒排（新在前），不依赖文件本身的顺序（2026-12-13）
      条.sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')))
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 条数: 条.length, 条 }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })
  表.登记('/logs', async (req, res, url) => {
    const 条 = Math.max(1, Math.min(200, Number(url?.searchParams?.get('n')) || 30))
    const 行们 = 读日志最近(条)
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ 条数: 行们.length, 行们 }, null, 2))
  })
}
