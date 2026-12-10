// 一条消息（2026-12-01 最后从 App.jsx 搬出来的）：按 part 类型分派画法。
import { memo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { 接口 } from './接口.js'
import { 渲染 } from './渲染.js'
import { 槽位 } from './挂点.jsx'
import { 思考块, 工具块, 注入块, 心跳块, 摘要块卡 } from './部件.jsx'
import { 审批卡 } from './部件-审批.jsx'
import { 头像 } from './部件-头像.jsx'
import { 渲染行内 } from './渲染行内.jsx'

/**
 * 旧轮次折起来（2026-12-02 照 DSH 的 deferCompletedTurns）：
 * 早先那些长的、工具多的消息，默认只占一行，点开才渲染整条。
 * 目的是让长会话的 DOM 别一直堆着，滚动才跟手。
 */
export const 折叠条 = memo(function 折叠条({ 条, 删, 改, 开预览 }) {
  const [开, 设开] = useState(false)
  if (开) {
    return (
      <div>
        <button className="iconbtn foldbar" onClick={() => 设开(false)}>收起这一段</button>
        <一条 条={条} 删={删} 改={改} 开预览={开预览} />
      </div>
    )
  }
  const 文 = (条.parts ?? []).filter((p) => p.type === 'text').map((p) => p.text).join(' ')
  const 工具数 = (条.parts ?? []).filter((p) => p.type === 'tool').length
  const 摘要 = 文.replace(/\s+/g, ' ').trim().slice(0, 70)
  return (
    <div className="row foldrow">
      <button className="iconbtn foldbar" onClick={() => 设开(true)}>
        {条.role === 'me' ? '我' : '长命'}：{摘要 === '' ? '（这一段没有正文）' : 摘要 + (文.length > 70 ? '…' : '')}
        {工具数 > 0 ? `　· ${工具数} 次工具` : ''}
        <span className="foldmore">点开</span>
      </button>
    </div>
  )
})

export const 一条 = memo(function 一条({ 条, 删, 改, 开预览 }) {
  const 是它 = 条.role === 'you'
  const 走流 = 条.流式 === true && 是它
  // 系统消息（心跳、定时）：不挂谁的名，画一条浅灰提示（2026-12-01）
  if (条.role === 'sys') {
    return (
      <div className="sysmsg">
        {(条.parts ?? []).map((p, i) => (
          <div key={i} className="md" dangerouslySetInnerHTML={渲染(String(p.text ?? ''))} />
        ))}
      </div>
    )
  }
  return (
    <div className={'row ' + (是它 ? '' : 'me')}>
      <div className="who">
        <头像 是它={是它} />
        <span>{是它 ? '长命' : '老大'}</span>
        {条.时间 ? <span className="msgtime">{new Date(条.时间).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</span> : null}
        {条.改写 && <span className="editedmark" title="这条被老大改过">改过</span>}
        {是它 && <槽位 名="消息头" 外class="msg-slot" 传={{ 条 }} />}
        {条.seq !== undefined && 条.seq !== null && (
          <span className="ops">
            <button title="改这条并重发" onClick={() => 改?.(条)}><Pencil size={11} /></button>
            <button title="删这条" onClick={() => 删?.(条)}><Trash2 size={11} /></button>
          </span>
        )}
      </div>
      <div className={'bubble ' + (是它 ? 'you' : 'me') + (条.parts.length === 0 && 条.流式 ? ' bare' : '')}>
        {条.parts.length === 0 && 条.流式 && <div className="status"><span className="spin" />在想</div>}
        {条.注入 && <注入块 清单={条.注入} />}
        {条.parts.map((p, i) => {
          // 思考卡片一律默认收起（2026-12-02 照 DSH 改）：流式时不自动展开，
          // 不然它会一边写一边把卡片撑开，看着一直在跳。想看自己点。
          if (p.type === 'think') return <思考块 key={i} 文本={p.text} />
          if (p.type === 'tool') return <工具块 key={i} 件={p} 开预览={开预览} />
          if (p.type === 'note') return <div key={i} className={'note ' + (p.级 ?? 'cut')}>{p.text}</div>
          if (p.type === 'approval') return <审批卡 key={i} 件={p} />
          if (p.type === 'summary') return <摘要块卡 key={i} 件={p} />
          if (p.type === 'heartbeat') return <心跳块 key={i} 件={p} />
          if (p.type === 'image') return <img key={i} className="msgimg" src={接口('/file?path=' + encodeURIComponent(p.path))} alt="图" />
          // 流式中的最后一块正文用 React 元素逐字更新（2026-12-03 照 DSH）
          if (条.流式 && i === 条.parts.length - 1) {
            return <div key={i} className="md">{渲染行内(p.text)}</div>
          }
          return <div key={i} className="md" dangerouslySetInnerHTML={渲染(p.text)} />
        })}
      </div>
      <槽位 名="消息尾部" 外class="msg-slot" 传={{ 条 }} />
    </div>
  )
})









