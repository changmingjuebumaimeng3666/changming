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
    /** 开始一个工具调用（界面上就是一张卡） */
    开始工具(名, 参) {
      当前工具 = 取或建尾('tool')
      当前工具.name = String(名 ?? '')
      当前工具.args = String(参 ?? '')
      当前工具.state = '跑着'
      当前工具.failed = false
    },
    /** 长命令的实时进展（2026-12-22）：命令跑着的时候更新当前这张卡，不另起一张。 */
    工具进度(事件) {
      if (当前工具 === null) 当前工具 = 取或建尾('tool')
      当前工具.进展 = {
        秒: Number(事件?.秒 ?? 0),
        参: String(事件?.参 ?? ''),
        状态: String(事件?.状态 ?? ''),
        出: String(事件?.出 ?? ''),
      }
    },
    /** 工具出结果 */
    工具结果(出, 失败 = false) {
      if (当前工具 === null) 当前工具 = 取或建尾('tool')
      当前工具.result = String(出 ?? '')
      当前工具.failed = 失败 === true
      当前工具.state = '完成'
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
