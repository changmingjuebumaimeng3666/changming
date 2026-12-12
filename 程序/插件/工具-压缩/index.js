// 插件 · 工具-压缩（2026-12-06 22:45 自己改自己）
// 只给模型一个按钮：手动收一段。压缩还是内核那个服务，一行没改。
// 这一版不再等结果（2026-12-06）：等两分钟这一轮先结束了，回执永远丢了。
// 现在叫完就回，收完账本里会写一条记录，下一轮从历史里就能看见成没成。
export const 名 = '工具-压缩'
export const 说明 = '手动收一段上下文（立刻返回，后台收，结果进账本）'

const 端口 = Number(process.env.小宿主端口) || 8123

export default {
  inject: ['tools'],
  apply(ctx, config = {}) {
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    ctx.tools.注册(
      {
        name: 'compact_now',
        description: '手动收一段上下文：立刻返回，后台收；成没成会写进账本，下一轮能看见。',
        parameters: { type: 'object', properties: {}, required: [] },
      },
      async () => {
        try {
          // in_turn=1（2026-12-12）：这是我在回合里按的，锁本来就握在这一轮手里，
          // 服务那边照收；不带这个标记的（比如界面上的按钮）有轮在跑时会被先劝回。
          const r = await fetch(`http://127.0.0.1:${端口}/compact?in_turn=1`, { method: 'POST' })
          const j = await r.json().catch(() => ({}))
          if (j?.开始 === true) {
            return '开收了。收完账本里会写一条记录，下一轮我就能看见成没成、多少条；没成也会写一条，带原因。'
          }
          if (j?.说明) return String(j.说明)
          return '已经叫过一次了，等它收完。'
        } catch (e) {
          return '叫不动压缩服务：' + String(e?.message ?? e)
        }
      },
      { 用法: '要手动收上下文时用 compact_now；它会立刻返回，结果下一轮从账本里看。', 超时: 15000 },
    )
    记('工具-压缩 已注册 1 个工具（不等结果版）')
  },
}
