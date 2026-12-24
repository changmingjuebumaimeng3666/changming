// 一条消息（2026-12-01 最后从 App.jsx 搬出来的）：按 part 类型分派画法。
import { memo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { 接口 } from './接口.js'
import { 渲染 } from './渲染.js'
import { 槽位 } from './挂点.jsx'
import { 思考块, 工具块, 注入块, 心跳块, 摘要块卡, 错误卡, 委派块 } from './部件.jsx'
import { 审批卡 } from './部件-审批.jsx'
import { 流尾巴 } from './部件-流式.jsx'

/**
 * 旧轮次折起来（2026-12-02 照 DSH 的 deferCompletedTurns）：
 * 早先那些长的、工具多的消息，默认只占一行，点开才渲染整条。
 * 目的是让长会话的 DOM 别一直堆着，滚动才跟手。
 */
export const 折叠条 = memo(function 折叠条({ 条, 删, 改, 开预览, 重发 }) {
  const [开, 设开] = useState(false)
  if (开) {
    return (
      <div>
        <button className="iconbtn foldbar" onClick={() => 设开(false)}>收起这一段</button>
        <一条 条={条} 删={删} 改={改} 开预览={开预览} 重发={重发} />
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

export const 一条 = memo(function 一条({ 条, 删, 改, 开预览, 重发 }) {
  const 是它 = 条.role === 'you'
  const 走流 = 条.流式 === true && 是它
  // 本条消息的「全展开 / 全收起」总开关（2026-12-24）：
  // 主流都给一条全量通道（Claude Code 的 Ctrl+O 看整段会话、Codex 的 Ctrl+T 看某条命令），
  // 不用一张张点。这里只管这一条消息里的思考卡/工具卡/委派卡。
  const [全开, 设全开] = useState(false)
  const 有卡 = (条.parts ?? []).some((p) => p.type === 'think' || p.type === 'tool')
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
      {/* 消息头（2026-12-13 定调「素面」）：纯文字「名字 · 时间」，不要头像。
          头像那两块小方块在长会话里排成一片竖着的碎色，抢眼又占地方——
          名字 + 时间已经够认人了。 */}
      <div className="who">
        <span className="who-name">{是它 ? '长命' : '用户'}</span>
        {条.时间 ? <span className="msgtime">{new Date(条.时间).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</span> : null}
        {条.改写 && <span className="editedmark" title="这条被用户改过">改过</span>}
        {是它 && <槽位 名="消息头" 外class="msg-slot" 传={{ 条 }} />}
        {有卡 && (
          <button className="fl-all" onClick={() => 设全开(!全开)} title="这一条消息里的卡片，全展开或全收起">
            {全开 ? '全收起' : '全展开'}
          </button>
        )}
        {条.seq !== undefined && 条.seq !== null && (
          <span className="ops">
            <button title="改这条并重发" onClick={() => 改?.(条)}><Pencil size={14} /></button>
            <button title="删这条" onClick={() => 删?.(条)}><Trash2 size={14} /></button>
          </span>
        )}
      </div>
      <div className={'bubble ' + (是它 ? 'you' : 'me') + (条.parts.length === 0 && 条.流式 ? ' bare' : '')}>
        {/* 「在想」挪进流尾巴（2026-12-10 阶段 3C）：缓冲空了才显示，
            不然会跟正在写的字同时出现，看着像多了一行。 */}
        {条.注入 && <注入块 清单={条.注入} />}
        {条.parts.map((p, i) => {
          // 思考卡片一律默认收起（2026-12-02 照 DSH 改）：流式时不自动展开，
          // 不然它会一边写一边把卡片撑开，看着一直在跳。想看自己点。
          // key 里带全开档位：切总开关时让卡片整个重挂载，
          // 卡内「用户手动开合过没有」的状态也就跟着重置——
          // 否则上一次手动收起某张卡，会一直粘着不肯展开。
          if (p.type === 'think') return <思考块 key={i + (全开 ? '-全' : '-单')} 文本={p.text} 全量={全开} />
          // 派活给子智能体的工具卡走专属卡（2026-12-24）：
          // 派活的参数是一整件活、回报又长，用普通工具卡看不出派了什么。
          if (p.type === 'tool' && (p.名 === 'spawn_task' || p.名 === 'delegate_to_agent')) {
            return <委派块 key={i + (全开 ? '-全' : '-单')} 件={p} 开预览={开预览} 全量={全开} />
          }
          if (p.type === 'tool') return <工具块 key={i + (全开 ? '-全' : '-单')} 件={p} 开预览={开预览} 全量={全开} />
          if (p.type === 'note') return <div key={i} className={'note ' + (p.级 ?? 'cut')}>{p.text}</div>
          if (p.type === 'error') return <错误卡 key={i} 件={p} 重发={重发} />
          if (p.type === 'approval') return <审批卡 key={i} 件={p} />
          if (p.type === 'summary') return <摘要块卡 key={i} 件={p} />
          if (p.type === 'heartbeat') return <心跳块 key={i} 件={p} />
          if (p.type === 'image') return <img key={i} className="msgimg" src={接口('/file?path=' + encodeURIComponent(p.path))} alt="图" />
          return <div key={i} className="md" dangerouslySetInnerHTML={渲染(p.text)} />
        })}
        {/* 正在写的那一段（2026-12-10 阶段 3C）：只由尾巴订阅流缓冲自己画，
            不再每三帧换整页 state。已落定的块在上面照常画，两边不重叠。 */}
        {走流 && <流尾巴 显示={true} />}
      </div>
      <槽位 名="消息尾部" 外class="msg-slot" 传={{ 条 }} />
    </div>
  )
})









