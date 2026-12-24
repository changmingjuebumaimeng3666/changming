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
import { 取角色管理器 } from '../角色.js'
import { 取项目管理器 } from '../项目.js'
import { 列技能, 读技能 } from '../../../程序/核心/技能.js'

export function 注册下属(表, 依赖) {
  const { archiveRoot } = 依赖

  const 回 = (res, 数据, 码 = 200) => {
    res.writeHead(码, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(数据))
  }

  // 角色列表：名 / 状态 / 施工记录页数 / 白名单 / 允许根
  表.登记('/agents', async (req, res) => {
    try {
      const 角色们 = 取角色管理器().列角色数据()
      回(res, { ok: true, 角色们 })
    } catch (e) {
      回(res, { ok: false, 错误: String(e?.message ?? e) }, 500)
    }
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
