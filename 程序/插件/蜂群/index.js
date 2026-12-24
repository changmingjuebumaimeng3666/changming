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
    // 子根一律不挂（2026-12-24）：子根是临时工或角色根，
    // 让它再能派子代理、再能建角色，隔离就没了。
    // 以前靠两个管理器各数各的深度挡，挡不住跨域（实测：临时子根拿到了角色全套工具）。
    if (ctx.是子根 === true) return
    // 兜底：正在派活的时候也不挂（防递归）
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
        // 派活痕迹（2026-12-24）：往对话流里发 agent 事件，前端据此归组。
        // 为什么在插件层发而不在循环层：循环层是主脑和子代理共用的，
        // 在那儿发会把子代理内部的一堆工具事件混进主脑的流里。
        // 为什么用 上下文.进度 这个通道：循环层已经把它当「往页面推事件」的口子传进来了。
        const 推 = 上下文?.进度
        const id = 'tk-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
        const 发 = (状态, 额外) => {
          try { 推?.({ kind: 'agent', id, 类型: '蜂群', 名: '子代理', 状态, ...(额外 ?? {}) }) } catch { /* 推不动不堵活 */ }
        }
        发('开始', { 任务: String(task ?? '') })
        try {
          const 结果 = await 管理器.派工({ task }, 上下文)
          发('收工', { 结果: String(结果 ?? '').slice(0, 2000) })
          return 结果
        } catch (e) {
          发('出错', { 错误: String(e?.message ?? e) })
          throw e
        }
      },
      { 用法: '把一件自成一体的活（跑测试、读文档、查日志、调研）派给子代理，只拿结果摘要回来。', 超时: 300000 }
    )

    ctx.effect(() => 卸)
  },
}
