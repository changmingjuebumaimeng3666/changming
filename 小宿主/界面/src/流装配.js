// 流装配器（2026-12-03，照 DSH 的 assembler 思路重做）
//
// 只干一件事：把 SSE 的增量，装配成「一条消息的块数组」。
// 块就是界面要画的东西，顺序由下标保证，不靠到达时间。
//
// 块形状：
//   { kind: 'text',      text: '...' }
//   { kind: 'reason',    text: '...' }
//   { kind: 'tool',      callId, name, args, result, failed, state }
//
// 这个文件是纯数据，不引 React、不碰 DOM，能单独跑测试。

export function 建装配器() {
  let 块们 = []
  let 当前工具 = null

  const 取或建尾 = (kind) => {
    const 真类 = kind === 'reason' ? 'think' : kind
    const 尾 = 块们[块们.length - 1]
    if (尾 && 尾.kind === 真类) return 尾
    const 新块 = kind === 'tool'
      ? { kind: 'tool', callId: '', name: '', args: '', result: '', failed: false, state: '跑着' }
      : { kind: kind === 'reason' ? 'think' : kind, text: '' }
    块们.push(新块)
    return 新块
  }

  /**
   * 新起一个工具块（2026-12-24）。
   * 为什么不再走 取或建尾('tool')：那个函数见尾块是 tool 就直接复用，
   * 于是连着两个工具调用（并发，或者中间没有正文）会合成一张卡——
   * 第二个调用的名字和参数把第一个覆盖掉，第一个的结果也被第二个顶掉。
   * 实测：串行两个工具 → 只剩 1 个块，A 的参数和结果全丢。
   */
  const 新工具块 = (callId) => {
    const 新块 = { kind: 'tool', callId: String(callId ?? ''), name: '', args: '', result: '', failed: false, state: '跑着' }
    块们.push(新块)
    return 新块
  }

  /**
   * 按 callId 找那张工具卡（2026-12-24）。
   * 并发下结果回来的顺序和调用顺序不一样，靠「当前工具」一个游标会配错；
   * 有 callId 就只认 callId——找不到就当没见过（返回 null，让调用方新起一块），
   * 绝不能退回去劫持别的卡：批间叫停那批工具从没发过「开始」，它们的
   * 「结果」要是落到游标上，就会把「用户叫停」记到正在跑的那张卡头上。
   * 没给 id（老事件：主脑写摘要、验链路脚本）才退到游标，再退到最后一个还在跑的。
   */
  const 找工具 = (id) => {
    const 号 = String(id ?? '')
    if (号 !== '') {
      for (let i = 块们.length - 1; i >= 0; i -= 1) {
        if (块们[i].kind === 'tool' && 块们[i].callId === 号) return 块们[i]
      }
      return null
    }
    if (当前工具 !== null) return 当前工具
    for (let i = 块们.length - 1; i >= 0; i -= 1) {
      if (块们[i].kind === 'tool' && 块们[i].state === '跑着') return 块们[i]
    }
    return null
  }

  return {
    /** 正文增量 */
    正文(增量) {
      if (!增量) return
      取或建尾('text').text += String(增量)
    },
    /** 思考增量 */
    思考(增量) {
      if (!增量) return
      取或建尾('think').text += String(增量)
    },
    /** 开始一个工具调用（界面上就是一张卡）。每次调用都新起一块，不复用尾块。 */
    开始工具(名, 参, callId) {
      当前工具 = 新工具块(callId)
      当前工具.name = String(名 ?? '')
      当前工具.args = String(参 ?? '')
      当前工具.state = '跑着'
      当前工具.failed = false
    },
    /** 长命令的实时进展（2026-12-22）：更新 callId 对上的那张卡，不另起一张。 */
    工具进度(事件) {
      当前工具 = 找工具(事件?.id) ?? 新工具块(事件?.id)
      // 进度先到、开始没到（或者压根没开始）时，这张卡得自己把名字补上
      if (当前工具.name === '') 当前工具.name = String(事件?.名 ?? '')
      当前工具.进展 = {
        秒: Number(事件?.秒 ?? 0),
        参: String(事件?.参 ?? ''),
        状态: String(事件?.状态 ?? ''),
        出: String(事件?.出 ?? ''),
      }
    },
    /** 工具出结果 */
    工具结果(出, 失败 = false, callId, 名, 图们 = []) {
      当前工具 = 找工具(callId) ?? 新工具块(callId)
      // 没发过「开始」的工具（批间叫停那批）：新起的卡自己把名字补上，别留一张空名卡
      if (当前工具.name === '') 当前工具.name = String(名 ?? '')
      当前工具.result = String(出 ?? '')
      当前工具.failed = 失败 === true
      当前工具.state = '完成'
      // 工具回图（2026-12-24）：截图跟着结果挂在这张卡上
      当前工具.图们 = Array.isArray(图们)
        ? 图们.filter((g) => g && typeof g.path === 'string').map((g) => ({ path: String(g.path), mimeType: String(g.mimeType ?? '') }))
        : []
      当前工具 = null
    },
    /** 一轮结束：把没回来的工具标成中断，别留悬空 */
    收尾() {
      for (const 块 of 块们) {
        if (块.kind === 'tool' && 块.state === '跑着') {
          块.state = '中断'
          块.result = 块.result || '（这一轮被中断，工具没有返回结果）'
        }
      }
      当前工具 = null
    },
    快照() {
      return 块们
    },
    清空() {
      块们 = []
      当前工具 = null
    },
  }
}
