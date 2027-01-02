// 插件 · MCP（2026-12-21）
// 把外部 MCP server 的工具挂成 mcp__<server>__<tool>。
// 进程、连接、协议都归宿主（小宿主\宿主\mcp.js）管，这里只做一件薄事：
// 把管理器缓存的工具注册到这个根上。切会话时根重建、本插件重跑，管理器单例不动——
// 所以 MCP server 不会跟着重起，这是将来开子智能体（多个根共用一条连接）的底子。
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { 取mcp管理器 } from '../../../小宿主/宿主/mcp.js'
import { 读位置 } from '../../../小宿主/宿主/位置.js'

export const 名 = 'mcp'
export const 说明 = '外部 MCP 工具（mcp__<server>__<tool>）'

export default {
  inject: ['tools'],

  async apply(ctx, config = {}) {
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    const 配置路径 = fileURLToPath(new URL('./mcp.json', import.meta.url))
    // 截图落盘目录（2026-12-24）：MCP 回图片时存到工作篮附件下，/file 路由能直接供界面看
    // 沙箱执行器 + 私有临时根（2027-01-02）：给「文件只读」档用。
    // 执行器不在 → 那一档起不来（失败关闭），不静默退回「独立进程」。
    const 位置 = 读位置()
    const 管理器 = 取mcp管理器({
      配置路径,
      存图目录: join(位置.地盘, '附件'),
      执行器: join(位置.搬家根, '插件', '启动器-沙箱.exe'),
      临时根: join(位置.搬家根, '..', '临时'),
    })
    const 工具们 = await 管理器.列工具()
    const 卸们 = []
    for (const 工具 of 工具们) {
      try {
        const 卸 = ctx.tools.注册(
          { name: 工具.全名, description: 工具.description, parameters: 工具.parameters },
          (参数) => 管理器.调(工具.server名, 工具.tool名, 参数),
          // 用法留空（2026-12-23）：MCP 工具的描述已经在声明（function schema）里喂给模型，
          // 再写「外部工具（MCP · x）」只会让【工具用法】提示词里重复 76 行废话。
          { 用法: '', 超时: 工具.超时毫秒 }
        )
        卸们.push(卸)
      } catch (e) {
        记('MCP 工具注册失败：' + 工具.全名 + '（' + (e?.message ?? e) + '）')
      }
    }
    // ctx.effect 的入参是 setup，它的「返回值」才是 teardown（Cordis 语义，见 cordis/lib/index.js _execute）。
    // 写成 `() => { 卸() }` 会当场把刚注册的工具全卸掉——所以必须返回清理函数，不能当场执行。
    ctx.effect(() => () => { for (const 卸 of 卸们) 卸() })
    for (const 错 of 管理器.错误们()) 记('MCP：' + 错)
    记('MCP 工具已注册：' + 工具们.length + ' 个')
  },
}
