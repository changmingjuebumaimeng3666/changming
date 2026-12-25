// 审批卡（2026-12-25 18:30 改成弹层）：盖在输入框上面，不长在对话流里。
//
// 为什么改：长在流里的那张卡，两轮摸索下来越改越怪——贴在消息里会跟正文叠在一起，
// 钉在顶上又会盖住字。主流做法就一条：审批来了，弹一条在输入框上面，
// 你点「允许一次」或者「拒绝」，它立刻下去。这儿就照这个来。
//
// 状态由外面管（部件-对话.jsx 有一份「已答」表）：点完就收起来；
// 要是没发出去（过期 / 网络不对），让它回来，并说清楚为什么。
import { useState } from 'react'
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

// 提问卡（2026-12-25）：跟审批卡同一个弹层位置——问的是「是什么」，不是「许不许」。
// 以前它走 App 的整屏弹框（设框），跟审批卡像两个世界；现在都从输入框上面出来，
// 点一个选项（或自己写一句）就下去，POST /answer。
export function 提问卡({ 件, 设答, 通知 }) {
  const 选项们 = Array.isArray(件.选项们) ? 件.选项们 : []
  const [自己写, 设自己写] = useState('')

  const 回 = async (答案) => {
    设答?.(件.id, '答了') // 先收起来：点了就下去，不答等网络来回
    try {
      const r = await fetch(接口('/answer'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: 件.id, 答案: String(答案 ?? '') }),
      })
      const d = await r.json().catch(() => ({}))
      if (d.ok === false) {
        // 过期了 / 答过了：让它回来，别让人以为答上了
        设答?.(件.id, '')
        通知?.(String(d.说明 ?? d.错误 ?? '这个回答没送到'))
      }
    } catch (e) {
      设答?.(件.id, '')
      通知?.('回答没发出去：' + (e?.message ?? e))
      静默(e, '部件-审批')
    }
  }

  return (
    <div className="appcard">
      <div className="apphead">
        <i className="appdot" />
        它要问你一句
      </div>
      <div className="appbody">{件.问题}</div>
      {选项们.length > 0 && (
        <div className="appchoices">
          {选项们.map((x, i) => (
            <button key={i} className="appchoice" onClick={() => 回(x)}>{x}</button>
          ))}
        </div>
      )}
      <div className="appactions">
        <input
          className="appinput"
          value={自己写}
          placeholder={选项们.length > 0 ? '或者自己写' : '写点什么'}
          onChange={(e) => 设自己写(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') 回(自己写) }}
        />
        <button className="appyes" onClick={() => 回(自己写)}>回答</button>
      </div>
    </div>
  )
}