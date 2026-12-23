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
    // 只有主根挂角色工具；派活中建的角色根不挂（该主根 看深度）
    if (!管理器.该主根()) return

    const 卸们 = []

    卸们.push(ctx.tools.注册(
      {
        name: 'make_agent',
        description: '建一个角色型子智能体（长期下属，不是用完就丢的临时工）。给它起个名、写张角色卡（职责/边界/汇报/默认模型）。建好是「冻结」状态，派活时自动唤醒。',
        parameters: {
          type: 'object',
          properties: {
            名: { type: 'string', description: '角色名，例如「前端」「后端」「测试」。' },
            角色卡: { type: 'string', description: '角色的职位说明：职责是什么、边界到哪（越界先问）、怎么汇报。可加一行「默认模型：xxx」指定它用哪个模型。' },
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
      async (参, 上下文) => await 管理器.派角色(参, 上下文),
      { 用法: '把某类活交给对应的角色下属干，拿回结论。', 超时: 300000 }
    ))

    卸们.push(ctx.tools.注册(
      {
        name: 'delete_agent',
        description: '删一个角色型子智能体（目录留档不物理删，施工记录还在；再用同名建会接着老账干）。',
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

    ctx.effect(() => () => {
      for (const 卸 of 卸们) 卸()
    })
  },
}
