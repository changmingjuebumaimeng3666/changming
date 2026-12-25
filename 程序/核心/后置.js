// 一轮的后置（2026-12-23 从 一轮.js 抽出）：压缩 / 折叠 / 天摘要，每一步单独兜住。
// 一轮和干活共用的收尾段——压对话、折窗口、补天摘要，跟「怎么收工」无关。
// 2026-12-25：自动压缩改成两拍——到线只挂账（表层不动），主脑在完整正上下文里写摘要稿，
// 下一轮开头再由 应用待压 替换表层。手动 /compact 仍走 压一轮 立即式。
import { 压一轮挂账, 写摘要, 存摘要稿 } from './压缩.js'
import { 折叠一轮 } from './折叠.js'
import { 补天摘要 } from './天摘要.js'
import { 造主脑写摘要 } from './主脑摘要.js'

/**
 * 后置四件：压缩、折叠、天摘要，每一步都单独 try，哪一步失败都不许把这一轮带走。
 * @returns {Promise<{压果:any, 折果:any, 天果:any}>}
 */
export async function 后置四件({ 会话, 选项, ctx, 判模型, 调模型静, 稳定, archiveRoot, log, 通知, 该停 }) {
  let 压果 = null
  try {
    // 摘要额度抬到 20000（2026-12-06）：判模型默认给 1200，思考一吃就空，摘要只能留指针
    const 摘要机 = 判模型 ? (s, u) => 判模型(s, u, 20000) : null
    // 到线只挂账：挑好待压段记进账本，表层原文一个字不动、不写归档。
    const 挂 = 压一轮挂账(会话, 选项, log)
    if (挂 !== null) {
      // 主脑在完整正上下文里写这段摘要（范围由系统标记圈出），不是只拿被压段另拼一个片段。
      // 走静默通道——摘要不是回复，不能流到页面上去。
      let 稿 = null
      if (挂.摘要稿 !== true) {
        const 主脑写摘要 = 造主脑写摘要({ 调模型静, 稳定, archiveRoot, 通知, 该停 })
        const 范围 = { start: 挂.start, end: 挂.end, startIdx: 挂.startIdx, endIdx: 挂.endIdx, tokens: 挂.tokens }
        const digest = await 写摘要(会话, 范围, 选项, log, 摘要机, 主脑写摘要)
        if (digest !== null && typeof digest.long === 'string' && digest.long.trim() !== '') {
          稿 = 存摘要稿(会话, 挂, digest, log)
        } else {
          log('warn', `摘要稿没写成（待压 seq ${挂.start}–${挂.end} 留着，下一轮再试）`)
        }
      }
      压果 = { ...挂, 摘要稿: 挂.摘要稿 === true || 稿 !== null }
    }
  } catch (error) {
    log('warn', `压缩挂了：${error?.message ?? error}`)
  }
  // 掐中段那一步撤了（2026-12-02 照 DSH）：截断只在工具出口做一次，
  // 超长的已经落盘、只带尾巴和路径回来，这里再掐就是多一刀、白丢信息。
  let 折果 = null
  try {
    // 折叠：总量满十二万才动，按层配额降级，降级调模型批量写
    折果 = await 折叠一轮(会话, 选项, log, 判模型 ?? null)
  } catch (error) {
    log('warn', `折叠挂了：${error?.message ?? error}`)
  }

  // 天摘要（2026-12-13）：把昨天及更早的 L1 事件摘要合成一天一条天摘要，写进时间线。
  // 跟折叠链是两码事：折叠管窗口里的摘要总量，天摘要管记忆页今天那条记什么。
  // 没有待补的天时这一步一步都不走（该补的天 只读两个文件，很便宜）。
  let 天果 = null
  try {
    if (选项?.天摘要 !== false) {
      天果 = await 补天摘要(选项, 判模型 ?? null, log)
    }
  } catch (error) {
    log('warn', `天摘要挂了：${error?.message ?? error}`)
  }

  return { 压果, 折果, 天果 }
}
