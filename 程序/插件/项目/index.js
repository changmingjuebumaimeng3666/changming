// 插件 · 项目（2026-12-23）
// 给主脑注册项目库四件工具：建项目 / 列项目 / 读项目卡 / 记进度。
// 项目卡是主脑写的单一真值，角色只读——所以只挂在主根，派活中的子根不注册。
import { 取项目管理器 } from '../../../小宿主/宿主/项目.js'

export const 名 = '项目'
export const 说明 = '项目库：建项目/列项目/读项目卡/记进度'

export default {
  inject: ['tools'],

  apply(ctx) {
    const 管理器 = 取项目管理器()
    // 只有主根挂项目工具；子根（角色/蜂群派活）不挂——项目卡只能主脑写
    if (!管理器.该主根()) return

    const 卸们 = []

    卸们.push(ctx.tools.注册(
      {
        name: 'make_project',
        description: '建一个项目：给一个「要跨多次派活、状态得记住」的活起个名，写目标 + 验收标准。项目卡是四行单一真值（目标/验收/状态/下一步），主脑写、角色只读。一次性派活不用建项目。',
        parameters: {
          type: 'object',
          properties: {
            名: { type: 'string', description: '项目名，例如「验证回路」「changming 前端」。' },
            目标: { type: 'string', description: '一句话：这个项目要达成什么。' },
            验收: { type: 'string', description: '怎么算做完（可验收的标准）。' },
          },
          required: ['名'],
        },
      },
      async (参) => await 管理器.建项目(参),
      { 用法: '要开工一个长期、多步、可能派多个角色的活时，先用 make_project 建项目卡。', 超时: 30000 }
    ))

    卸们.push(ctx.tools.注册(
      {
        name: 'list_projects',
        description: '列出所有项目，含施工记录页数。',
        parameters: { type: 'object', properties: {} },
      },
      async () => await 管理器.列项目(),
      { 用法: '想看看手上有哪些项目、各自干到哪了时用 list_projects。', 超时: 30000 }
    ))

    卸们.push(ctx.tools.注册(
      {
        name: 'read_project',
        description: '读一个项目的项目卡（四行：目标/验收/状态/下一步）。派活给角色前先读它，把状态塞进任务上下文。',
        parameters: {
          type: 'object',
          properties: {
            名: { type: 'string', description: '读哪个项目。' },
          },
          required: ['名'],
        },
      },
      async (参) => await 管理器.读项目卡(参),
      { 用法: '派活前用 read_project 看项目现在干到哪、下一步是啥。', 超时: 30000 }
    ))

    卸们.push(ctx.tools.注册(
      {
        name: 'update_project',
        description: '记进度：更新项目卡的「状态」「下一步」两行（覆盖，不追加），详细进度下沉到施工记录。状态是单一真值，别各写各的。',
        parameters: {
          type: 'object',
          properties: {
            名: { type: 'string', description: '哪个项目。' },
            状态: { type: 'string', description: '现在干到第几步（一句话）。' },
            下一步: { type: 'string', description: '接下来该干啥（一句话）。' },
            详细: { type: 'string', description: '可选：这次进度的详细内容，会进施工记录（不进项目卡）。' },
          },
          required: ['名'],
        },
      },
      async (参) => await 管理器.记进度(参),
      { 用法: '角色干完一段活后，用 update_project 把项目卡状态往前推一步。', 超时: 30000 }
    ))

    ctx.effect(() => () => {
      for (const 卸 of 卸们) 卸()
    })
  },
}
