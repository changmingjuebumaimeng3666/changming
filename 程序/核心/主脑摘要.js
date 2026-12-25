// 主脑自己写摘要（2026-12-22）
//
// 压缩那段对话时，让主脑带着自己的回合、工具轨迹和当时的思考来写摘要，
// 而不是让一个旁观者从裸文本里推出来。
//
// 两件事要分清：
//   · 模型调用不走正文流（不然摘要会混成助手说的话）；
//   · 但它**不是静默的**——正文里会出一张「写摘要」的工具卡，写了什么你看得见。
// 2026-12-25：请求改成完整正上下文（不是只拼被压那一段），范围内外由系统标记圈出来。
import { 造请求 } from './配平.js'
import { 取提示词 } from './提示词库.js'
import { 静默 } from './日志.js'

export function 造主脑写摘要({ 调模型静, 稳定 = '', archiveRoot = '', 通知 = null, 该停 = null } = {}) {
  return async (会话, 范围, 选项, log = () => {}, 追加 = '') => {
    if (typeof 调模型静 !== 'function') return null
    // 开关：选项.主脑写摘要 = false 就退回老路子（摘要机写）。
    if (选项?.主脑写摘要 === false) return null
    // 这次调用是主模型、在水位最满的时候发，用户叫停时不该再花这个钱。
    if (typeof 该停 === 'function' && 该停()) return null
    const 卡 = (事件) => { try { 通知?.(事件) } catch (e) { 静默(e, '主脑摘要') } }
    卡({
      kind: 'tool',
      名: '写摘要',
      参: '把 seq ' + String(范围?.start ?? '?') + '–' + String(范围?.end ?? '?') + ' 这一段收成一块摘要',
    })
    try {
      const 请求 = 造请求(会话, 稳定, '', '', 范围)
      if (请求.length <= 1) {
        卡({ kind: 'tool结果', 名: '写摘要', 出: '这一段没东西可收。' })
        return null
      }
      const 指令 = 取提示词(archiveRoot, '蒸摘要块主脑') + (追加 === '' ? '' : '\n\n' + 追加)
      请求.push({ role: 'system', content: 指令 })
      const 消息 = await 调模型静(请求, [])
      const 文 = String(消息?.content ?? '').trim()
      if (文 === '') {
        log('info', '主脑写摘要回了空的')
        卡({ kind: 'tool结果', 名: '写摘要', 出: '主脑回了空的，降级给摘要机。', 失败: true })
        return null
      }
      卡({ kind: 'tool结果', 名: '写摘要', 出: 文 })
      return 文
    } catch (error) {
      log('warn', '主脑写摘要挂了：' + (error?.message ?? error))
      卡({ kind: 'tool结果', 名: '写摘要', 出: '主脑写摘要挂了：' + String(error?.message ?? error), 失败: true })
      return null
    }
  }
}
