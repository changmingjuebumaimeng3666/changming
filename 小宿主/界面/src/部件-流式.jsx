// 流式正文（2026-12-03 块级渲染，照 DSH 的路子）
// 思路：把正文按空行切段。已经写完的段落只解析一次、结果缓存在外面；
// 正在写的那一段按纯文本走，120 毫秒才重画一次。这样字越多，开销也不会越来越涨。
import { memo, useSyncExternalStore } from 'react'
import { 渲染 } from './渲染.js'
import { 渲染行内 } from './渲染行内.jsx'
import { 流 } from './流缓冲.js'
import { 思考块 } from './部件.jsx'

// 段落 → html 的缓存。同一个字符串永远只解析一次。
const 缓存 = new Map()
const 上限 = 400
function 拿解析(段) {
  const 有 = 缓存.get(段)
  if (有 !== undefined) return 有
  const 果 = 渲染(段)
  if (缓存.size > 上限) 缓存.clear()
  缓存.set(段, 果)
  return 果
}

// 已写完的段落：只有段数变了才重画（每 120 毫秒重画十几个 div 也是开销）
const 稳定段 = memo(
  function 稳定段({ 段们 }) {
    return (
      <>
        {段们.map((段, i) => (
          <div key={i} dangerouslySetInnerHTML={拿解析(段)} />
        ))}
      </>
    )
  },
  (前, 后) => 前.段们.length === 后.段们.length && 前.段们.every((x, i) => x === 后.段们[i])
)

export const 流式正文 = memo(function 流式正文({ 文本 }) {
  if (!文本) return null
  const 段们 = String(文本).split(/\n{2,}/)
  const 尾 = 段们.length > 0 ? 段们[段们.length - 1] : ''
  const 稳定 = 段们.slice(0, Math.max(0, 段们.length - 1))

  return (
    <div className="streambox md">
      <稳定段 段们={稳定} />
      {尾 !== '' && (
        // 尾巴用 React 元素逐字更新（2026-12-03 照 DSH）：
        // 以前 dangerouslySetInnerHTML 每批整块换掉，浏览器整块重排，看着就是闪。
        <div className="md尾">{渲染行内(尾)}</div>
      )}
    </div>
  )
})

// 只有「正在写的那一条」会挂这个组件，也就只有它会订阅流缓冲。
// 以前每条消息都订阅，每 120 毫秒整列重渲染一次——整页卡就是这么来的。
export const 流尾巴 = memo(function 流尾巴({ 显示, 并进过程 = false }) {
  const 文 = useSyncExternalStore(流.订阅, 流.快照)
  const 思 = useSyncExternalStore(流.订阅, 流.思考快照)
  if (!显示) return null
  // 过程已经收成一行时（2026-12-24）：流式思考和「在想」都并进那一行动态里，
  // 这里只负责正在写的正文，免得旁边又多一行。
  if (并进过程) return 文 !== '' ? <流式正文 文本={文} /> : null
  return (
    <>
      {思 !== '' && <div className="streambox"><思考块 文本={思} /></div>}
      {文 !== '' && <流式正文 文本={文} />}
      {/* 缓冲还空着就是在想（2026-12-10 阶段 3C） */}
      {文 === '' && 思 === '' && <div className="status"><span className="spin" />在想</div>}
    </>
  )
})
