// 插件 · 看表（2026-12-08）
// 干什么：给长命一个“看表”的动作。点一下，返回此刻真正能调用的工具名。
// 为什么要有它：新插件挂上后，我常常猜“表里有没有”，一猜不准就顺手摸命令行。
// 有了这个工具，不确定就点它，不用拿命令去探路。
export const 名 = '看表'
export const 说明 = '点一下，列出此刻能调用的工具'

export default {
  inject: ['tools'],
  apply(ctx, config = {}) {
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    ctx.tools.注册(
      {
        name: 'list_tools',
        description: '列出此刻真正能调用的工具名（含刚挂上的插件）。不确定表里有什么时，先点它，别先发命令。',
        parameters: { type: 'object', properties: {}, required: [] },
      },
      async () => {
        const 声明 = ctx.tools.声明()
        const 名们 = 声明.map((d) => String(d?.function?.name ?? d?.name ?? '')).filter((x) => x !== '').sort()
        return '现在有 ' + 名们.length + ' 个工具：\n' + 名们.join('、')
      },
      { 用法: '不确定表里有没有某个工具时，先点 list_tools。', 超时: 5000 },
    )
    记('看表 已注册 list_tools')
  },
}
