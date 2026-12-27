// 主脑审摘要（2026-12-27）
//
// 摘要机先只读被压那一段，写一份候选稿；主脑再只看同一段原文和这份候选，
// 判收 / 改 / 弃。主脑视野里没有当前对话和段外的话，不会再拿眼前的事去套旧段。
//
// 两件事要分清：
//   · 模型调用不走正文流（不然审稿会混成助手说的话）；
//   · 但它不是静默的——正文里会出一张「审摘要」的工具卡，决断与定稿你看得见。
import { 造片段请求 } from './配平.js'
import { 取提示词 } from './提示词库.js'
import { 静默 } from './日志.js'

function 取栏(文, 名) {
  const 样 = String(文)
  const 起 = 样.indexOf(`【${名}】`)
  if (起 < 0) return ''
  let 后 = 样.slice(起 + 名.length + 2).replace(/^[\s:：]+/, '')
  const 下 = 后.search(/\n\s*【(?:决断|短句|正文|理由)】/)
  if (下 >= 0) 后 = 后.slice(0, 下)
  return 后.trim()
}

/** 解析四栏：决断、短句、正文、理由。格式不对或该填的没填，返回 null。 */
function 析审稿(文) {
  const 断原 = 取栏(文, '决断').replace(/[\[\]【】\s]/g, '')
  const 断 = 断原.match(/^(收|改|弃)/)?.[1] ?? null
  if (断 === null) return null
  const 短句 = 取栏(文, '短句').replace(/^[【\[].*?[】\]]\s*/, '').trim().slice(0, 40)
  const 正文 = 取栏(文, '正文').trim()
  const 理由 = 取栏(文, '理由').trim()
  if (断 === '改' && (短句 === '' || 正文 === '')) return null
  if (断 === '弃' && 理由 === '') return null
  return { 决断: 断, 短句: 断 === '改' ? 短句 : '', 正文: 断 === '改' ? 正文 : '', 理由 }
}

export function 造主脑审摘要({ 调模型静, 稳定 = '', archiveRoot = '', 通知 = null, 该停 = null } = {}) {
  return async (会话, 范围, 候选, 选项, log = () => {}, 追问 = '') => {
    if (typeof 调模型静 !== 'function') return null
    // 开关：选项.主脑写摘要 = false 就不叫主脑审，摘要机候选两次审不过时直接转述兜底。
    if (选项?.主脑写摘要 === false) return null
    // 这次调用是主模型、在水位最满的时候发，用户叫停时不该再花这个钱。
    if (typeof 该停 === 'function' && 该停()) return null
    const 卡 = (事件) => { try { 通知?.(事件) } catch (e) { 静默(e, '主脑摘要') } }
    const 段 = 'seq ' + String(范围?.start ?? '?') + '–' + String(范围?.end ?? '?')
    卡({ kind: 'tool', 名: '审摘要', 参: '审摘要机替 ' + 段 + ' 写的候选稿' })
    try {
      const 请求 = 造片段请求(会话, 范围, 稳定, '')
      if (请求.length <= 1) {
        卡({ kind: 'tool结果', 名: '审摘要', 出: '这一段没东西可审。', 失败: true })
        return null
      }
      const 候选块 = [
        '【摘要机候选·待审】',
        '这不是原对话里的一段，是另一位模型替你写的草稿，只供你审。',
        '第一行短句：' + String(候选?.short ?? '（无）'),
        '正文：',
        String(候选?.long ?? ''),
        '【候选结束】',
      ].join('\n')
      请求.push({ role: 'user', content: 候选块 })
      const 指令 = 取提示词(archiveRoot, '审摘要') + (追问 === '' ? '' : '\n\n' + 追问)
      请求.push({ role: 'system', content: 指令 })
      const 消息 = await 调模型静(请求, [])
      const 文 = String(消息?.content ?? '').trim()
      if (文 === '') {
        log('warn', '主脑审稿回了空的')
        卡({ kind: 'tool结果', 名: '审摘要', 出: '主脑回了空的，这轮审稿无效。', 失败: true })
        return null
      }
      const 审 = 析审稿(文)
      if (审 === null) {
        log('warn', '主脑审稿格式不对或缺少必填栏：' + 文.slice(0, 80))
        卡({ kind: 'tool结果', 名: '审摘要', 出: '格式不对或缺少必填栏，这轮审稿无效：\n' + 文, 失败: true })
        return null
      }
      卡({ kind: 'tool结果', 名: '审摘要', 出: 文 })
      return 审
    } catch (error) {
      log('warn', '主脑审摘要挂了：' + (error?.message ?? error))
      卡({ kind: 'tool结果', 名: '审摘要', 出: '主脑审摘要挂了：' + String(error?.message ?? error), 失败: true })
      return null
    }
  }
}
