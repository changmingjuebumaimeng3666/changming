// 宿主 · 路由 · 下属（2026-12-24）
//
// 这一域只管「下面的人和数据长什么样」：角色（长期下属）、项目（主脑的活）、技能（书架）。
// 全是只读接口——面板要的是「列表」，不是「模型这一轮说过什么」。
// 为什么不让前端直读盘：前端不能知道家目录在哪，也踩不到沙箱和路径规则；
// 盘上的东西一律从宿主这层出去，路径规则只有一处。
//
// 注意（2026-12-24）：这一域不提供「建/删/改」接口。
// 角色、项目、技能都是主脑的活（模型调工具改），面板只负责看和看得到。
// 要改，走主脑的工具（freeze_agent / update_project / write_skill…），
// 这样每次改动都留得下账——面板直接改盘就成了另一条没有账的路。
//
// 2026-12-24 晚 · 团队面板的四只手（冻结/启用/换模型/改名）：
// 不是绕开上面那条规矩另开一条写盘的路——调的是角色管理器同一批方法
// （冻结/复活/改模型/改名，跟主脑工具同一个单例），成功后往会话账本里
// 追加一条「谁（团队）/ 何时（事件时间）/ 改了什么」，再由 存账本 落盘。
// 这样主脑下一轮看得到「有人动过它的人」，账还是那本账。
import { 取角色管理器 } from '../角色.js'
import { 取项目管理器 } from '../项目.js'
import { 列技能, 读技能 } from '../../../程序/核心/技能.js'
import { 静默 } from '../../../程序/核心/日志.js'

export function 注册下属(表, 依赖) {
  const { archiveRoot, 取会话, 存账本, 位置, 读配置, 取根, readBody } = 依赖

  const 回 = (res, 数据, 码 = 200) => {
    res.writeHead(码, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(数据))
  }

  // 角色列表：名 / 状态 / 施工记录页数 / 白名单 / 允许根 / 模型 / 接口 / 在跑
  // 外加「主脑」一条（团队面板顶上那条状态条：主脑自己用什么模型、走哪条接口、能碰哪儿、有几件工具）。
  表.登记('/agents', async (req, res) => {
    try {
      const 角色们 = 取角色管理器().列角色数据()
      回(res, { ok: true, 角色们, 主脑: 看主脑() })
    } catch (e) {
      回(res, { ok: false, 错误: String(e?.message ?? e) }, 500)
    }
  })

  // 团队面板的四只手（2026-12-24）：冻结 / 启用 / 换模型 / 改名。
  // 调角色管理器同一批方法（跟主脑工具同一个单例），成功了才记账。
  // 回的是管理器原话（「（...）」开头 = 没成，别的 = 成了），界面照着显示。
  表.登记('/agent/act', async (req, res) => {
    if (req.method !== 'POST') {
      回(res, { ok: false, 错误: '只认 POST' }, 405)
      return
    }
    let body = {}
    try { body = await readBody(req) } catch { body = {} }
    const 动作 = String(body?.动作 ?? '').trim()
    const 名 = String(body?.名 ?? '').trim()
    const 值 = String(body?.值 ?? '').trim()
    if (名 === '') {
      回(res, { ok: false, 错误: '没给角色名' }, 400)
      return
    }
    let 结果 = ''
    try {
      const 管理器 = 取角色管理器()
      if (动作 === '冻结') 结果 = await 管理器.冻结({ 名 })
      else if (动作 === '启用') 结果 = 管理器.复活({ 名 })
      else if (动作 === '换模型') 结果 = 管理器.改模型({ 名, 模型: 值 })
      else if (动作 === '改名') 结果 = 管理器.改名({ 旧名: 名, 新名: 值 })
      else {
        回(res, { ok: false, 错误: '不认的动作：' + 动作 }, 400)
        return
      }
    } catch (e) {
      回(res, { ok: false, 错误: String(e?.message ?? e) }, 500)
      return
    }
    const 成 = typeof 结果 === 'string' && !结果.startsWith('（')
    if (成) 记账(动作, 名, 值)
    回(res, { ok: 成, 说明: String(结果 ?? ''), 动作, 名, 值 })
  })

  // 某个角色的施工记录页（只追加不压缩，所以要限页数）
  // 路径必须是 ASCII：服务端拿 URL.pathname 做精确匹配，中文路径在 URL 里是编码态，匹配不上
  表.登记('/agent/log', async (req, res, url) => {
    const 名 = String(url?.searchParams?.get('名') ?? '').trim()
    const 页 = Number(url?.searchParams?.get('页') ?? '') || 20
    if (名 === '') {
      回(res, { ok: false, 错误: '没给角色名' })
      return
    }
    try {
      const r = 取角色管理器().读角色施工(名, 页)
      if (r?.错) {
        回(res, { ok: false, 错误: r.错 })
        return
      }
      回(res, { ok: true, 名, 记录们: r.记录们 })
    } catch (e) {
      回(res, { ok: false, 错误: String(e?.message ?? e) }, 500)
    }
  })

  // 项目列表：四行单一真值（目标/验收/状态/下一步）+ 施工记录页数
  表.登记('/projects', async (req, res) => {
    try {
      const 项目们 = 取项目管理器().列项目数据()
      回(res, { ok: true, 项目们 })
    } catch (e) {
      回(res, { ok: false, 错误: String(e?.message ?? e) }, 500)
    }
  })

  // 技能书架：名 / 说明 / 核对日 / 多少天没核（超 30 天前端标红）
  表.登记('/skills', async (req, res) => {
    try {
      const { 技能们 } = 列技能(archiveRoot)
      回(res, { ok: true, 技能们 })
    } catch (e) {
      回(res, { ok: false, 错误: String(e?.message ?? e) }, 500)
    }
  })

  // 主脑那一条（团队面板顶上）：模型 / 接口 / 允许根 / 工具数。
  // 主脑的东西不该只有一根接口的钥匙细节露出去——这里只挑要显示的字段，不整份透传。
  function 看主脑() {
    const 出 = { 模型: '', 接口: '', 思考: true, 允许根: [], 工具数: 0 }
    try {
      const 配 = typeof 读配置 === 'function' ? 读配置() : null
      if (配 && typeof 配 === 'object') {
        出.模型 = String(配.model ?? '')
        出.接口 = String(配.接口 ?? '')
        出.思考 = 配.思考 !== false
      }
    } catch (e) { 静默(e, '下属') }
    try {
      const 们 = 位置?.允许根
      出.允许根 = Array.isArray(们) ? 们.map(String) : (typeof 们 === 'string' && 们 !== '' ? [们] : [])
    } catch (e) { 静默(e, '下属') }
    try {
      const 根们 = typeof 取根 === 'function' ? 取根() : null
      const 名们 = 根们?.tools?.名字表 ? 根们.tools.名字表() : []
      出.工具数 = Array.isArray(名们) ? 名们.length : 0
    } catch (e) { 静默(e, '下属') }
    return 出
  }

  // 面板的改动写进账本（2026-12-24）：谁（团队）、何时（事件时间）、改了什么。
  // 走的是「来源」非空的那条：投影历史会把它当系统消息挂进对话流（浅灰那条），
  // 主脑下一轮看得到——不是另开一个只有面板自己看的日志。
  function 记账(动作, 名, 值) {
    try {
      const 会话 = typeof 取会话 === 'function' ? 取会话() : null
      if (!会话 || typeof 会话.append !== 'function') return
      const 话 = 动作 === '改名'
        ? '（团队）把角色「' + 名 + '」改名为「' + 值 + '」'
        : 动作 === '换模型'
          ? (值 === ''
            ? '（团队）把角色「' + 名 + '」的默认模型清掉了（跟主脑用同一个）'
            : '（团队）把角色「' + 名 + '」的默认模型改成 ' + 值)
          : 动作 === '冻结'
            ? '（团队）冻结了角色「' + 名 + '」'
            : '（团队）启用了角色「' + 名 + '」'
      会话.append('user/message', { message: { content: [{ type: 'text', text: 话 }] }, 来源: '团队' })
      if (typeof 存账本 === 'function') 存账本(会话)
    } catch (e) { 静默(e, '下属') }
  }

  // 读一份技能全文（面板点开看）
  表.登记('/skill', async (req, res, url) => {
    const 名 = String(url?.searchParams?.get('名') ?? '').trim()
    if (名 === '') {
      回(res, { ok: false, 错误: '没给技能名' })
      return
    }
    try {
      const r = 读技能(archiveRoot, 名)
      if (!r.ok) {
        回(res, { ok: false, 错误: String(r.错误 ?? '读不到') })
        return
      }
      回(res, { ok: true, 名, 文本: r.文本, 核对日: r.核对日, 天数: r.天数, 提醒: r.提醒 })
    } catch (e) {
      回(res, { ok: false, 错误: String(e?.message ?? e) }, 500)
    }
  })
}
