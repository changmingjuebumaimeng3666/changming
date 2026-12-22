// 插件 · 工具-容器（2026-12-05）
// 把「在零能力容器里跑一段代码」包成一个工具：run_sandbox。
// 容器没网、只能写自己的包目录；发起权在宿主，超时就杀。
import { 任务箱 } from '../任务箱.js'

export const 名 = '工具-容器'
export const 说明 = '在零能力容器里跑代码（断网、只写自己目录）'

export default {
  inject: ['tools'],
  apply(ctx, config = {}) {
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    const 箱 = new 任务箱({ log: (文) => 记(文) })
    let 已起 = false

    const 确保 = async () => {
      if (已起 && 箱.还在()) return true
      已起 = await 箱.启动()
      return 已起
    }

    ctx.tools.注册(
      {
        name: 'run_sandbox',
        description: '在零能力容器里跑一段代码：没有网络，只能读写自己的目录，超时会被杀掉。适合影子测试、批量解析、转码这类离线活。',
        parameters: {
          type: 'object',
          properties: {
            代码: { type: 'string', description: '一段 ESM 代码，默认导出 async 函数，参数是输入，返回值就是产物' },
            输入: { type: 'object', description: '传给那段函数的 JSON 输入' },
            限时秒: { type: 'number', description: '最长跑多久，默认 30 秒' },
          },
          required: ['代码'],
        },
      },
      async (参) => {
        const 好 = await 确保()
        if (!好) throw new Error('容器起不来')
        const 秒 = Math.max(1, Math.min(300, Number(参?.限时秒) || 30))
        const 产物 = await 箱.跑(String(参?.代码 ?? ''), 参?.输入 ?? null, 秒 * 1000)
        return typeof 产物 === 'string' ? 产物 : JSON.stringify(产物)
      },
      { 用法: '离线、不可信、或怕它把环境弄脏的活丢给它；要读写茅房、要联网的活别用它。', 超时: 60000 },
    )
    记('工具-容器 已注册 run_sandbox')
  },
}
