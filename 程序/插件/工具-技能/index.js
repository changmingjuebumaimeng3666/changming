// 插件 · 工具-技能（2026-12-04）
// 这些工具的定义还在核心里，但“注册”这一下由插件点名，不再由内核自动全量注册。
import { 注册 } from '../../核心/工具定义/工具-技能.js'

export const 名 = '工具-技能'
export const 说明 = '书架：列技能、读技能'

export default {
  inject: ['tools'],
  apply(ctx, config = {}) {
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    注册(ctx.tools)
    记('工具-技能 已注册 2 个工具')
  },
}
