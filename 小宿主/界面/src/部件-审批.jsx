// 审批卡（2026-12-25 18:30 改成弹层）：盖在输入框上面，不长在对话流里。
//
// 为什么改：长在流里的那张卡，两轮摸索下来越改越怪——贴在消息里会跟正文叠在一起，
// 钉在顶上又会盖住字。主流做法就一条：审批来了，弹一条在输入框上面，
// 你点「允许一次」或者「拒绝」，它立刻下去。这儿就照这个来。
//
// 状态由外面管（部件-对话.jsx 有一份「已答」表）：点完就收起来；
// 要是没发出去（过期 / 网络不对），让它回来，并说清楚为什么。
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'

export function 审批卡({ 件, 设答, 通知 }) {
  const 路径们 = Array.isArray(件.路径们) ? 件.路径们 : (Array.isArray(件.路径) ? 件.路径 : [])

  const 回 = async (允许) => {
    // 先收起来：点完就该下去，等网络往返才收，手感不对
    设答?.(件.id, 允许 ? '允许' : '拒绝')
    try {
      const r = await fetch(接口('/approve'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: 件.id, 允许 }),
      })
      const d = await r.json().catch(() => ({}))
      if (d.ok === false) {
        // 过期了 / 答过了：让它回来，别让人以为批过了
        设答?.(件.id, '')
        通知?.(String(d.说明 ?? d.错误 ?? '这张审批没成'))
      }
    } catch (e) {
      设答?.(件.id, '')
      通知?.('审批没发出去：' + (e?.message ?? e))
      静默(e, '部件-审批')
    }
  }

  return (
    <div className="appcard">
      <div className="apphead">
        <i className="appdot" />
        等待审批
      </div>
      <div className="appbody">
        工具 <b>{件.工具}</b> 想动地盘外的东西{件.原因 ? '：' + 件.原因 : '。'}
      </div>
      {路径们.length > 0 && <pre className="appcode">{路径们.join('\n')}</pre>}
      <div className="appactions">
        <button className="appno" onClick={() => 回(false)}>拒绝</button>
        <button className="appyes" onClick={() => 回(true)}>允许一次</button>
      </div>
    </div>
  )
}