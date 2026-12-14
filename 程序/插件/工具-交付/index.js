// 插件 · 工具-交付（2026-12-04）
// 这些工具的定义还在核心里，但“注册”这一下由插件点名，不再由内核自动全量注册。
import { 注册 } from '../../核心/工具定义/工具-交付.js'

export const 名 = '工具-交付'
export const 说明 = '问用户一句、交付文件'

export default {
  inject: ['tools'],
  apply(ctx, config = {}) {
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    注册(ctx.tools)
    记('工具-交付 已注册 2 个工具')
  },
}
