// 插件 · 角色（2026-12-23）
// 给主脑注册角色型四件工具：建角色 / 列角色 / 派角色 / 删角色。
// 角色型 = 长期资产（有角色卡、有落盘的施工记录），跟蜂群任务型的「用完即弃」不一样。
// 派活中的角色根不注册这四件工具——防角色再建角色（无限递归）。
import { 取角色管理器 } from '../../../小宿主/宿主/角色.js'

export const 名 = '角色'
export const 说明 = '角色型子智能体：建角色/列角色/派角色/删角色'

export default {
  inject: ['tools'],

  apply(ctx) {
    const 管理器 = 取角色管理器()
    // 子根一律不挂（2026-12-24）：子根是临时工或角色根，
    // 让它再能建角色、再能改别人的角色权限，隔离就没了。
    // 以前靠两个管理器各数各的深度挡，挡不住跨域（实测：角色根拿到了 spawn_task）。
    if (ctx.是子根 === true) return
    // 兜底：正在派活的时候也不挂（防递归）
    if (!管理器.该主根()) return

    const 卸们 = []

    卸们.push(ctx.tools.注册(
      {
        name: 'make_agent',
        description: '建一个角色型子智能体（长期下属，不是用完就丢的临时工）。给它起个名、写张角色卡（职责/边界/汇报/默认模型）。建好是「冻结」状态，派活时自动唤醒。可选工具白名单/允许根收窄权限。',
        parameters: {
          type: 'object',
          properties: {
            名: { type: 'string', description: '角色名，例如「前端」「后端」「测试」。' },
            角色卡: { type: 'string', description: '角色的职位说明：职责是什么、边界到哪（越界先问）、怎么汇报。可加一行「默认模型：xxx」指定它用哪个模型。' },
            工具白名单: { type: 'array', items: { type: 'string' }, description: '可选：只许它用的工具名。不给=全放行。' },
            允许根: { type: 'array', items: { type: 'string' }, description: '可选：只许它动的目录。不给=主脑允许根。' },
          },
          required: ['名'],
        },
      },
      async (参) => await 管理器.建角色(参),
      { 用法: '要一个长期帮我干某类活的下属时用 make_agent。角色卡写清楚职责和边界。', 超时: 30000 }
    ))

    卸们.push(ctx.tools.注册(
      {
        name: 'list_agents',
        description: '列出所有角色型子智能体，含状态（冻结/启用）和施工记录页数。',
        parameters: { type: 'object', properties: {} },
      },
      async () => await 管理器.列角色(),
      { 用法: '想看看有哪些角色下属、都干过多少活时用 list_agents。', 超时: 30000 }
    ))

    卸们.push(ctx.tools.注册(
      {
        name: 'delegate_to_agent',
        description: '派一件活给某个角色，同步等它干完、把回报拿回来。角色会带上它之前的施工记录接着干（有连续性）。',
        parameters: {
          type: 'object',
          properties: {
            名: { type: 'string', description: '派给哪个角色。' },
            任务: { type: 'string', description: '任务：写清楚要干什么、怎么算干完。' },
          },
          required: ['名', '任务'],
        },
      },
      async (参, 上下文) => {
        // 派活痕迹（2026-12-24）：跟蜂群同一个道理——在插件层发 agent 事件，
        // 不在循环层发（循环层是共用的，在那儿发会混进子代理内部的工具事件）。
        const 推 = 上下文?.进度
        const id = 'ag-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
        const 名 = String(参?.名 ?? '')
        const 发 = (状态, 额外) => {
          try { 推?.({ kind: 'agent', id, 类型: '角色', 名, 状态, ...(额外 ?? {}) }) } catch { /* 推不动不堵活 */ }
        }
        发('开始', { 任务: String(参?.任务 ?? ''), 项目: String(参?.项目 ?? '') })
        try {
          const 结果 = await 管理器.派角色(参, 上下文)
          发('收工', { 结果: String(结果 ?? '').slice(0, 2000) })
          return 结果
        } catch (e) {
          发('出错', { 错误: String(e?.message ?? e) })
          throw e
        }
      },
      { 用法: '把某类活交给对应的角色下属干，拿回结论。', 超时: 300000 }
    ))

    卸们.push(ctx.tools.注册(
      {
        name: 'delete_agent',
        description: '删一个角色型子智能体（会先问用户确认；目录留档不物理删，施工记录还在；再用同名建会接着老账干）。',
        parameters: {
          type: 'object',
          properties: {
            名: { type: 'string', description: '要删哪个角色。' },
          },
          required: ['名'],
        },
      },
      async (参) => await 管理器.删角色(参),
      { 用法: '角色用不上了用 delete_agent 删。', 超时: 30000 }
    ))

    卸们.push(ctx.tools.注册(
      {
        name: 'freeze_agent',
        description: '冻结一个角色：释放它的进程（丢表层），施工记录都落盘在。复活或再派活会重建、接着老账干。',
        parameters: {
          type: 'object',
          properties: {
            名: { type: 'string', description: '要冻结哪个角色。' },
          },
          required: ['名'],
        },
      },
      async (参) => await 管理器.冻结(参),
      { 用法: '角色暂时不用了用 freeze_agent 冻起来省资源，别删。', 超时: 30000 }
    ))

    卸们.push(ctx.tools.注册(
      {
        name: 'revive_agent',
        description: '复活一个冻结的角色（派活时自动重建根，施工尾部会接上，上下文连续）。',
        parameters: {
          type: 'object',
          properties: {
            名: { type: 'string', description: '要复活哪个角色。' },
          },
          required: ['名'],
        },
      },
      async (参) => await 管理器.复活(参),
      { 用法: '把冻结的角色唤醒用 revive_agent。', 超时: 30000 }
    ))

    卸们.push(ctx.tools.注册(
      {
        name: 'authorize_agent',
        description: '改一个角色的权限：工具白名单（只许它用这几个工具）+ 允许根（只许它动这几个目录）。白名单实时生效，允许根下次派活生效。',
        parameters: {
          type: 'object',
          properties: {
            名: { type: 'string', description: '给哪个角色授权。' },
            工具白名单: { type: 'array', items: { type: 'string' }, description: '只许它用的工具名，例如 ["read_file","list_dir"]。不给=全放行。' },
            允许根: { type: 'array', items: { type: 'string' }, description: '只许它动的目录（绝对路径）。不给=主脑允许根。' },
          },
          required: ['名'],
        },
      },
      async (参) => await 管理器.授权(参),
      { 用法: '要收窄角色权限用 authorize_agent（安全第一：角色权限 ⊆ 主脑权限）。', 超时: 30000 }
    ))

    ctx.effect(() => () => {
      for (const 卸 of 卸们) 卸()
    })
  },
}
