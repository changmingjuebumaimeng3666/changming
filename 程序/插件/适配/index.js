// 插件 · 模型适配器（2026-12-04）
//
// 搬出内核：内核不再 import 任何一家的拼请求代码，只问根上的服务。
//   根.适配器.取(配置) → { 拼请求(参数), 名 }
//
// 加一家：在这个目录里加一行预设，内核一个字都不用改。
import { 造兼容适配器 } from './兼容.js'

export const 名 = '适配器'
export const 说明 = '把「要思考、多少字」翻成各家的请求字段'

// 预设表（2026-12-24 导出：测试要能直接断言这一档配了什么）。
export const 预设们 = {
  deepseek: { 思考方式: 'deepseek', 思考字段: 'reasoning_content' },
  openai: { 思考方式: 'effort', 思考字段: 'reasoning' },
  普通: { 思考方式: '无' },
  // MiniMax（2026-12-24 加）：思考自适应（发 enabled/disabled 会被拒），
  // 思考内容在 reasoning_content（跟 deepseek 同名，所以折叠和退化闸不用改），
  // 输出上限要 max_completion_tokens（max_tokens 它标了废弃）。
  minimax: { 思考方式: 'minimax', 思考字段: 'reasoning_content', 输出字段: 'max_completion_tokens' },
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
        // 2026-12-24：适配器跟着配置走（配置.适配器）。以前这里永远 deepseek——
        // 预设表里虽然有 openai 和普通两档，可谁也选不到（readConfig 不带这个字段）。
        const 名 = String(配置?.适配器 ?? '').toLowerCase()
        const 项 = 预设们[名] ?? 预设们.deepseek
        const 键 = 名 + '|' + 项.思考方式 + '|' + (项.输出字段 ?? '')
        if (!缓存.has(键)) {
          缓存.set(键, 造兼容适配器({
            名: 名 === '' ? 'deepseek' : 名,
            思考方式: 项.思考方式,
            思考字段: 项.思考字段 ?? 'reasoning_content',
            输出字段: 项.输出字段 ?? 'max_tokens',
          }))
        }
        return 缓存.get(键)
      }

      有哪些() {
        return Object.keys(预设们)
      }
    }

    ctx.plugin(适配器服务)
    记('适配器 已挂到根上（预设：' + Object.keys(预设们).join('、') + '）')
  },
}
