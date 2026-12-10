// 插件 · 文档（2026-12-04）
// 从内核搬出来：文档解析不再被内核 import。
//   · 根上服务 ctx.文档：转文本(路径) → { ok, 文本?, 错误? }
//   · 工具 read_document：给模型读文档用
import { 文档转文本 } from './文档.js'

export const 名 = '文档'
export const 说明 = '把 docx/pptx/xlsx 转成文字（服务 + 工具 read_document）'

export default {
  inject: ['tools'],

  apply(ctx, config = {}) {
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    const Service = config?.Service

    if (typeof Service !== 'function') {
      记('没有 Service 基类，文档插件不挂')
      return
    }

    class 文档服务 extends Service {
      constructor(子根) {
        super(子根, '文档')
      }
      转文本(路径) {
        return 文档转文本(String(路径))
      }
    }

    try {
      ctx.plugin(文档服务)
      记('文档 服务已挂上')
    } catch (e) {
      记('文档 服务挂不上：' + (e?.message ?? e))
    }

    const 卸 = ctx.tools.注册(
      {
        name: 'read_document',
        description: '把一份文档（docx/pptx/xlsx）转成文字读进来。',
        parameters: {
          type: 'object',
          properties: {
            path: { type: 'string', description: '文档路径' },
          },
          required: ['path'],
        },
      },
      async ({ path }) => {
        try {
          const r = 文档转文本(String(path))
          if (!r || r.ok !== true) return '读不了：' + (r?.错误 ?? '不知道为啥')
          const 文 = String(r.文本 ?? '')
          const 上限 = 30000
          return 文.length > 上限
            ? 文.slice(0, 上限) + `\n…（太长，只取前 ${上限} 字，共 ${文.length} 字）`
            : 文
        } catch (e) {
          return '读不了：' + (e?.message ?? e)
        }
      },
      { 用法: '要看文档就用 read_document（docx/pptx/xlsx）；别用 read_file 直接读，那是压缩包会乱码。', 超时: 60000 }
    )

    ctx.effect(() => 卸)
    记('read_document 已由插件注册')
  },
}
