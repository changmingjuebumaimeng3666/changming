// 插件 · 蜂群（2026-12-23）
// 给主脑注册 spawn_task 工具：派一件活给子代理（任务型），同步等它干完，拿回结果摘要。
// 子代理零上下文：不记得主脑的过去、不注人格，只带任务本身和工具去干（社区主流）。
// 派工中的子根不注册 spawn_task——防无限递归（Claude Code 的子代理默认也用不了 Task）。
import { 取蜂群管理器 } from '../../../小宿主/宿主/子智能体.js'

export const 名 = '蜂群'
export const 说明 = '派活给子代理：spawn_task'

export default {
  inject: ['tools'],

  apply(ctx) {
    const 管理器 = 取蜂群管理器()
    // 只有主根挂 spawn_task；派工中建的子根不挂（该主根 看深度）
    if (!管理器.该主根()) return

    const 卸 = ctx.tools.注册(
      {
        name: 'spawn_task',
        description: '派一件活给一个子代理，等它干完、把结果摘要拿回来。子代理是零上下文的临时工：不记得你的过去、不知道你是谁，只带任务本身和工具去干。适合跑测试、读文档、查日志、调研这类自成一体的活——中间那堆冗长输出留在子代理那里，只回结果。',
        parameters: {
          type: 'object',
          properties: {
            task: { type: 'string', description: '交给子代理的任务。写清楚要干什么、怎么算干完（验收标准）。' },
          },
          required: ['task'],
        },
      },
      async ({ task }, 上下文) => {
        return await 管理器.派工({ task }, 上下文)
      },
      { 用法: '把一件自成一体的活（跑测试、读文档、查日志、调研）派给子代理，只拿结果摘要回来。', 超时: 300000 }
    )

    ctx.effect(() => 卸)
  },
}
