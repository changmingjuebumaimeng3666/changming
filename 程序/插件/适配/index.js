// 插件 · 模型适配器（2026-12-04）
//
// 搬出内核：内核不再 import 任何一家的拼请求代码，只问根上的服务。
//   根.适配器.取(配置) → { 拼请求(参数), 名 }
//
// 加一家：在这个目录里加一行预设，内核一个字都不用改。
import { 造兼容适配器 } from './兼容.js'

export const 名 = '适配器'
export const 说明 = '把「要思考、多少字」翻成各家的请求字段'

const 预设 = {
  deepseek: { 思考方式: 'deepseek', 思考字段: 'reasoning_content' },
  openai: { 思考方式: 'effort', 思考字段: 'reasoning' },
  普通: { 思考方式: '无' },
}

const 缓存 = new Map()

export default {
  apply(ctx, config = {}) {
    const Service = config?.Service
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    if (typeof Service !== 'function') {
      记('没有 Service 基类，适配器不挂')
      return
    }

    class 适配器服务 extends Service {
      constructor(子根) {
        super(子根, '适配器')
      }

      取(配置 = {}) {
        const 名 = String(配置?.适配器 ?? 'deepseek').toLowerCase()
        const 项 = 预设[名] ?? 预设.deepseek
        const 键 = 名 + '|' + 项.思考方式
        if (!缓存.has(键)) {
          缓存.set(键, 造兼容适配器({ 名, 思考方式: 项.思考方式, 思考字段: 项.思考字段 ?? 'reasoning_content' }))
        }
        return 缓存.get(键)
      }

      有哪些() {
        return Object.keys(预设)
      }
    }

    ctx.plugin(适配器服务)
    记('适配器 已挂到根上（预设：' + Object.keys(预设).join('、') + '）')
  },
}
