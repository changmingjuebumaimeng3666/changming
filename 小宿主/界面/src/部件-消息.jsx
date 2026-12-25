// 一条消息（2026-12-01 最后从 App.jsx 搬出来的）：按 part 类型分派画法。
import { memo, useState, useEffect, useSyncExternalStore } from 'react'
import { Pencil, Trash2, ChevronRight, ChevronDown } from 'lucide-react'
import { 接口 } from './接口.js'
import { 渲染 } from './渲染.js'
import { 槽位 } from './挂点.jsx'
import { 切效果图 } from './效果图.js'
import { 效果图块 } from './部件-效果图.jsx'
import { 思考块, 工具块, 注入块, 心跳块, 摘要块卡, 错误卡, 委派块 } from './部件.jsx'

import { 目标块 } from './部件-目标.jsx'
import { 工具组块 } from './部件-分组.jsx'
import { 算分组 } from './分组.js'
import { 流尾巴 } from './部件-流式.jsx'
import { 流 } from './流缓冲.js'
import { 参数摘要 } from './工具摘要.js'
import { 抠交付们 } from './交付物.js'
import { 交付物区 } from './部件-交付.jsx'

/**
 * 旧轮次折起来（2026-12-02 照 DSH 的 deferCompletedTurns）：
 * 早先那些长的、工具多的消息，默认只占一行，点开才渲染整条。
 * 目的是让长会话的 DOM 别一直堆着，滚动才跟手。
 */
export const 折叠条 = memo(function 折叠条({ 条, 删, 改, 开预览, 开审查, 重发 }) {
  const [开, 设开] = useState(false)
  if (开) {
    return (
      <div>
        <button className="iconbtn foldbar" onClick={() => 设开(false)}>收起这一段</button>
        <一条 条={条} 删={删} 改={改} 开预览={开预览} 开审查={开审查} 重发={重发} />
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

/** 正文块（2026-12-24）：含 ```html / ```svg 围栏的按效果图卡片画，其余还是 markdown。 */
function 文本块({ 文本 }) {
  const 段们 = 切效果图(文本)
  if (段们.length === 1 && 段们[0].类 === '文') {
    return <div className="md" dangerouslySetInnerHTML={渲染(段们[0].文)} />
  }
  return (
    <>
      {段们.map((段, i) => (段.类 === '图'
        ? <效果图块 key={'图' + i} 种={段.种} 码={段.码} />
        : (String(段.文 ?? '').trim() === '' ? null : <div key={'文' + i} className="md" dangerouslySetInnerHTML={渲染(段.文)} />)))}
    </>
  )
}

/**
 * 画一个块（2026-12-24）：过程折叠之后，正文块和过程块要分开画，
 * 画法却还是同一套——所以把「怎么画一个块」抽出来，两边共用。
 */
function 画块(p, i, 传) {
  const { 开预览, 开审查, 重发, 全开 } = 传
  // 键要稳（2026-12-25）：拿数组下标当键，前面多插一个块（心跳标记塞在开头…），
  // 后面那个块的键就变了 → React 把它拆了重建 → 卡片跳一下，连已点的状态都丢。
  // 审批卡、工具卡自带 id，就用 id 当键；没 id 的块才退回下标。
  const 键 = p.type === 'approval' ? '审' + String(p.id ?? i)
    : p.type === 'tool' ? '工' + String(p.id ?? i)
    : i
  // 思考卡片一律默认收起（2026-12-02 照 DSH 改）：流式时不自动展开，
  // 不然它会一边写一边把卡片撑开，看着一直在跳。想看自己点。
  // 目标卡（2026-12-24）：这一轮的头，不折、不进过程折叠里
  if (p.type === 'goal') return <目标块 key={键} 件={p} />
  if (p.type === 'think') return <思考块 key={键} 文本={p.text} 全量={全开} />
  // 派活给子智能体的工具卡走专属卡（2026-12-24）：
  // 派活的参数是一整件活、回报又长，用普通工具卡看不出派了什么。
  if (p.type === 'tool' && (p.名 === 'spawn_task' || p.名 === 'delegate_to_agent')) {
    return <委派块 key={键} 件={p} 开预览={开预览} 全量={全开} />
  }
  if (p.type === 'tool') return <工具块 key={键} 件={p} 开预览={开预览} 开审查={开审查} 全量={全开} />
  if (p.type === 'note') return <div key={键} className={'note ' + (p.级 ?? 'cut')}>{p.text}</div>
  if (p.type === 'error') return <错误卡 key={键} 件={p} 重发={重发} />
  
  if (p.type === 'summary') return <摘要块卡 key={键} 件={p} />
  if (p.type === 'heartbeat') return <心跳块 key={键} 件={p} />
  if (p.type === 'image') return <img key={键} className="msgimg" src={接口('/file?path=' + encodeURIComponent(p.path))} alt="图" />
  return <文本块 key={键} 文本={p.text} />
}

/** 这一轮跑了多久（秒）。
 * 只认算好的整轮时长（2026-12-24）：历史那条路后端已经算好（历史投影.js），
 * 正在跑的这一轮由 发送.js 收尾时自己算。
 * 以前这里拿「消息时间 − 用户开口时间」兜底，还 Math.max(1,…) 兜成 1 秒：
 * 那个差值是模型第一声响应的延迟，不是这一轮的时长——「共执行 1 秒」就是这么来的。
 * 算不出来就不显示时长（标题退回「执行过程」），不编数字。
 */
function 共执行秒(条) {
  const 秒 = Math.round(Number(条.秒 ?? 0))
  return Number.isFinite(秒) && 秒 > 0 ? 秒 : 0
}

/** 人话版时长：46 秒 / 1 分 26 秒。 */
function 时长文(秒) {
  if (秒 < 60) return 秒 + ' 秒'
  return Math.floor(秒 / 60) + ' 分 ' + (秒 % 60) + ' 秒'
}

const 不订阅 = () => () => {}
const 空串 = () => ''

/** 运行中那行的「最新动静」（2026-12-24）：流式思考 > 正在跑的工具 > 正在写正文 > 最后一块过程。 */
function 最新动静(过程们, 思, 文) {
  const 思文 = String(思 ?? '').trim()
  if (思文 !== '') {
    const 句 = 思文.split('\n').map((x) => x.trim()).filter((x) => x !== '')[0] ?? ''
    return 句 === '' ? '在思考…' : ('思考：' + (句.length > 28 ? 句.slice(0, 28) + '…' : 句))
  }
  const 们 = Array.isArray(过程们) ? 过程们 : []
  const 跑 = [...们].reverse().find((p) => p?.type === 'tool' && p.态 === '跑着')
  if (跑) {
    const 摘 = 参数摘要(String(跑.参 ?? ''))
    const 进展 = 跑.进展 && Number(跑.进展.秒) > 0 ? ' · 已跑 ' + String(跑.进展.秒) + 's' : ''
    return '正在跑 ' + String(跑.名 ?? '') + (摘 === '' ? '' : ' ' + 摘) + 进展
  }
  if (String(文 ?? '').trim() !== '') return '正在写…'
  const 尾 = 们[们.length - 1]
  if (尾 === undefined) return '在想…'
  if (尾.type === 'think') {
    const 句 = String(尾.text ?? '').split('\n').map((x) => x.trim()).filter((x) => x !== '')[0] ?? ''
    return 句 === '' ? '在思考…' : ('思考：' + (句.length > 28 ? 句.slice(0, 28) + '…' : 句))
  }
  if (尾.type === 'tool') {
    const 摘 = 参数摘要(String(尾.参 ?? ''))
    return (尾.态 === '跑着' ? '正在跑 ' : '刚完成 ') + String(尾.名 ?? '') + (摘 === '' ? '' : ' ' + 摘)
  }
  return ''
}

/** 过程折叠那一行的头（2026-12-24）：跑着的时候秒数自己走、动作跟着最新事件变；跑完显示总时长。 */
function 过程头({ 走流, 秒, 起时, 计数, 过程们 }) {
  const 思 = useSyncExternalStore(走流 ? 流.订阅 : 不订阅, 走流 ? 流.思考快照 : 空串)
  const 文 = useSyncExternalStore(走流 ? 流.订阅 : 不订阅, 走流 ? 流.快照 : 空串)
  const [此刻, 设此刻] = useState(() => Date.now())
  useEffect(() => {
    if (!走流) return undefined
    设此刻(Date.now())
    const 钟 = setInterval(() => 设此刻(Date.now()), 500)
    return () => clearInterval(钟)
  }, [走流])
  const 起 = Number(起时 ?? 0)
  const 跑秒 = 走流 && 起 > 0 ? Math.max(0, Math.floor((此刻 - 起) / 1000)) : 0
  const 题 = 走流
    ? (跑秒 > 0 ? '正在执行 ' + 时长文(跑秒) : '正在执行…')
    : (秒 > 0 ? '共执行 ' + 时长文(秒) : '执行过程')
  const 动 = 走流 ? 最新动静(过程们, 思, 文) : ''
  const 副 = 走流 ? [动, 计数].filter((x) => x !== '').join(' · ') : 计数
  return (
    <>
      <span className={'rf-dot' + (走流 ? ' run' : '')} />
      <span className="rf-title">{题}</span>
      <span className="rf-sub">{副}</span>
    </>
  )
}

export const 一条 = memo(function 一条({ 条, 删, 改, 开预览, 开审查, 重发 }) {
  const 是它 = 条.role === 'you'
  const 走流 = 条.流式 === true && 是它
  // 本条消息的「全展开 / 全收起」总开关（2026-12-24）：
  // 主流都给一条全量通道（Claude Code 的 Ctrl+O 看整段会话、Codex 的 Ctrl+T 看某条命令），
  // 不用一张张点。这里只管这一条消息里的思考卡/工具卡/委派卡。
  const [全开, 设全开] = useState(false)
  const [折开, 设折开] = useState(false)
  const 有卡 = (条.parts ?? []).some((p) => p.type === 'think' || p.type === 'tool')
  // 过程块（思考 + 普通工具）跟正文块分开（2026-12-24）：
  // 一轮跑下来几十个单行卡铺满屏，看着就是一长串噪音。
  // 主流是跑完收成一行（DSH：共执行 46 秒 ›），点开才看过程。
  // 派活卡不折：派给谁、干了什么是要紧的事，得一眼看见。
  const 传 = { 开预览, 开审查, 重发, 全开 }
  const 全部们 = 条.parts ?? []
  const 是委派 = (p) => p.type === 'tool' && (p.名 === 'spawn_task' || p.名 === 'delegate_to_agent')
  // 目标卡（2026-12-24）：单独拎出来画在最前面。它是这一轮的头，
  // 既不折进过程里，也不跟正文混排——用户盯着的是「走到第几步、哪步成了」。
  const 目标们 = 全部们.filter((p) => p.type === 'goal')
  // 审批卡（2026-12-25 18:30）不在流里了：改成盖在输入框上面的弹层，
  // 点完就下去。这儿只负责把它从这条消息里摘出去（别在流里再画一张）。
  const 过程们 = 全部们.filter((p) => (p.type === 'think' || p.type === 'tool') && !是委派(p))
  // 过程按工具归组（2026-12-24）：连续的同名工具合成一组，
  // 组头一句人话概括（「读了 3 个文件」）。展开后是几条能扫的轨，不是一堵墙。
  const 组们 = 算分组(过程们)
  // 交付物（2026-12-24）：present 标出的产物从过程流里拎出来，正文下面单独出大卡。
  const 交付们 = 抠交付们(全部们)
  const 其余们 = 全部们.filter((p) => p.type !== 'goal' && p.type !== 'approval' && p.type !== 'ask' && (!(p.type === 'think' || p.type === 'tool') || 是委派(p)))
  const 秒 = 共执行秒(条)
  // 2026-12-24：跑着也收成一行（点开才展开）；跑完照样收着。
  const 折过程 = 过程们.length > 0
  const 过程摘要 = (() => {
    const 思 = 过程们.filter((p) => p.type === 'think').length
    const 工 = 过程们.length - 思
    const 派 = 全部们.filter((p) => 是委派(p)).length
    const 些 = []
    if (思 > 0) 些.push('思考 ' + 思)
    if (工 > 0) 些.push('工具 ' + 工)
    if (派 > 0) 些.push('派活 ' + 派)
    return 些.join(' · ')
  })()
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
        
        {目标们.map((p, i) => 画块(p, '目' + i, 传))}
        {折过程 && (
          <details className={'runfold' + (走流 ? ' running' : '')} open={折开} onToggle={(e) => 设折开(e.currentTarget.open)}>
            <summary>
              {折开 ? <ChevronDown size={13} className="foldcaret" /> : <ChevronRight size={13} className="foldcaret" />}
              <过程头 走流={走流} 秒={秒} 起时={条.时间} 计数={过程摘要} 过程们={过程们} />
              <span className="rf-more">{折开 ? '收起' : '展开'}</span>
            </summary>
            <div className="runfoldbody">
              {组们.map((组, i) => (组.类型 === '工具'
                ? <工具组块 key={'组' + i} 组={组} 开预览={开预览} 开审查={开审查} 全量={全开} />
                : 画块(组.块们[0], '过' + i, 传)))}
            </div>
          </details>
        )}
        {!折过程 && 过程们.map((p, i) => 画块(p, i, 传))}
        {其余们.map((p, i) => 画块(p, '其' + i, 传))}
        {/* 正在写的那一段（2026-12-10 阶段 3C）：只由尾巴订阅流缓冲自己画，
            不再每三帧换整页 state。已落定的块在上面照常画，两边不重叠。 */}
        {走流 && <流尾巴 显示={true} 并进过程={折过程} />}
        {交付们.length > 0 && <交付物区 件们={交付们} 开预览={开预览} />}
      </div>
      <槽位 名="消息尾部" 外class="msg-slot" 传={{ 条 }} />
    </div>
  )
})









