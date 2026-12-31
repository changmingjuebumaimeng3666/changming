// 对话里的检查点入口（2026-12-27）：一份轮询喂顶部胶囊和每条用户话下面的锚点小签。
import { useCallback, useEffect, useState } from 'react'
import { 调检查点, 订检查点 } from './检查点数据.js'
import { 检查点入口 } from './部件-检查点浮层.jsx'

/** 对话和它里面的锚点条共用，一次拉取、一份状态。 */
export function 用检查点列表(会话号 = '', 忙 = false) {
  const [表, 设表] = useState(null)
  const 拉 = useCallback(async () => {
    try {
      // 2026-12-31：拉全部会话的点。会话号按天变，按会话筛会让昨天的检查点第二天看不见；
      // 会话只在下面消息小签那一层筛。
      const d = await 调检查点('/checkpoints/list?limit=200')
      设表(d)
    } catch { /* 宿主没起或老接口：安静收起，不耽误聊天 */ }
  }, [会话号])

  useEffect(() => { 拉() }, [拉])
  useEffect(() => {
    const 钟 = setInterval(拉, 8000)
    const 退 = 订检查点((ev) => {
      if (ev?.类型 === '刷新' || ev?.kind === 'checkpoint') 拉()
    })
    return () => { clearInterval(钟); 退() }
  }, [拉])
  useEffect(() => { if (!忙) 拉() }, [忙, 拉])
  return 表
}

export function 检查点条({ 表 = null, 去检查点 = null, 会话号 = '', 通知 = null }) {
  if (!表) return null
  return (
    <div className="cpentry cpentry-top">
      <检查点入口 变体="顶部" 表={表} 去检查点={去检查点} 会话号={会话号} 通知={通知} />
    </div>
  )
}

/** 挂在产生它的那条用户话下面；只看本会话、本锚点。 */
export function 消息检查点条({ 表 = null, 锚seq = null, 去检查点 = null, 会话号 = '', 通知 = null }) {
  if (!表 || 锚seq === null || 锚seq === undefined) return null
  const 本会话 = String(会话号 ?? '')
  const 点们 = (Array.isArray(表.points) ? 表.points : []).filter((p) => p && p.anchorSeq !== null && p.anchorSeq !== undefined && Number(p.anchorSeq) === Number(锚seq) && (String(p.session ?? '') === '' || String(p.session) === 本会话))
  if (点们.length === 0) return null
  return (
    <div className="cpmsgs">
      <检查点入口 变体="消息" 表={表} 点们={点们} 锚seq={锚seq} 去检查点={去检查点} 会话号={会话号} 通知={通知} />
    </div>
  )
}
