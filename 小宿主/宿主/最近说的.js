// 宿主 · 最近说的（2026-12-13）
//
// 右栏「最近说过」的数据源：真·对话记录。
// 以前读的是记忆时间线（家\记忆\时间线.jsonl），但时间线只到 2026-12-07 ——
// 那天以后的对话还没压出带日期的 L1 块，天摘要没东西可合，时间线就不动。
// 摆一个停在一周前的数字在右栏，看着像死数据，其实它是「记忆」，不是「刚才说过的话」。
//
// 这里从会话表面事件里挑最后几句人话，带毫秒时间戳，界面自己算「几分钟前」。
import { 静默 } from '../../程序/核心/日志.js'

/** 取一条消息里的正文（不含思考、不含工具）。 */
function 文本(e) {
  return (e.data?.content ?? e.data?.message?.content ?? []).map((b) => b?.text ?? '').join('')
}

/** 这条事件发生在什么时候（毫秒）。取不到就 0。 */
function 时刻(会话, e) {
  try {
    return Number(会话.eventAt?.(e.seq)?.time ?? 0)
  } catch (err) {
    静默(err, '最近说的')
    return 0
  }
}
/**
 * 最近说过的几句话。倒着扫，倒数着取，取够就停。
 * @param {object} 会话 账本会话
 * @param {number} 要几条 取几条
 * @returns {Array<object>} [{谁, 文, 时间, seq}]，最新的在后
 */
export function 最近说的(会话, 要几条 = 3) {
  const 出 = []
  let 事件们 = []
  try {
    事件们 = 会话.surfaceEvents?.() ?? []
  } catch (e) {
    静默(e, '最近说的')
    return 出
  }
  for (let i = 事件们.length - 1; i >= 0 && 出.length < 要几条; i -= 1) {
    const e = 事件们[i]
    const 文 = String(文本(e) ?? '').trim()
    if (文 === '') continue
    if (e?.type === 'user/message') {
      // 系统注入（提示、压缩回注）不算「说过」，跳过。
      if (typeof e.data?.来源 === 'string' && e.data.来源 !== '') continue
      出.push({ 谁: '用户', 文, 时间: 时刻(会话, e), seq: Number(e.seq ?? 0) })
    } else if (e?.type === 'assistant/message') {
      出.push({ 谁: '长命', 文, 时间: 时刻(会话, e), seq: Number(e.seq ?? 0) })
    }
  }
  return 出.reverse()
}
