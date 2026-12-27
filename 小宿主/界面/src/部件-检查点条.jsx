// 对话里的检查点条（2026-12-27）：一份轮询喂顶部汇总和每条用户话下面的锚点小条。
import { useCallback, useEffect, useState } from 'react'
import { Bookmark, ChevronRight } from 'lucide-react'
import { 调检查点, 订检查点, 时字, 类名表 } from './检查点数据.js'

/** 对话和它里面的锚点条共用，一次拉取、一份状态。 */
export function 用检查点列表(会话号 = '', 忙 = false) {
  const [表, 设表] = useState(null)
  const 拉 = useCallback(async () => {
    try {
      const d = await 调检查点('/checkpoints/list?limit=200&session=' + encodeURIComponent(String(会话号 || '')))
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

function 去页(去检查点) { try { 去检查点?.() } catch { /* 老壳没有这个页签也能聊天 */ } }

export function 检查点条({ 表 = null, 去检查点 = null }) {
  if (!表) return null
  const 点们 = Array.isArray(表.points) ? 表.points : []
  const 总 = Number(表.total ?? 点们.length)
  const 最新 = 点们[0]
  const 自动数 = 点们.filter((p) => p.kind === 'auto').length
  const 开 = 表.enabled === true
  return (
    <div className="cpbar" title="检查点是宿主保存的文件前像，不是 Git 或整机备份">
      <Bookmark size={13} />
      <span className="cpbar-t">
        {!开
          ? `自动检查点已关 · 已存 ${总} 个，仍可手动打点或退回已有检查点`
          : 总 === 0
            ? '检查点 · 还没有；这轮改文件时自动留前像'
            : `检查点 · ${总} 个${自动数 > 0 ? '（自动 ' + 自动数 + '）' : ''}${最新 ? ' · 最近：' + 时字(最新.createdAt) : ''}`}
      </span>
      <button type="button" className="cpbar-btn" onClick={() => 去页(去检查点)}>
        查看 <ChevronRight size={13} />
      </button>
    </div>
  )
}

/** 挂在产生它的那条用户话下面；只看本会话、本锚点。 */
export function 消息检查点条({ 表 = null, 锚seq = null, 去检查点 = null }) {
  if (!表 || 锚seq === null || 锚seq === undefined) return null
  const 点们 = (Array.isArray(表.points) ? 表.points : []).filter((p) => p && p.anchorSeq !== null && p.anchorSeq !== undefined && Number(p.anchorSeq) === Number(锚seq))
  if (点们.length === 0) return null
  return (
    <div className="msgcol">
      {点们.map((p) => (
        <div className="cpmsg" key={p.id} title="这一轮动文件前留下的检查点；点开可看/退回">
          <Bookmark size={12} />
          <span>检查点 · {类名表[p.kind] ?? p.kind}{p.title ? ' · ' + p.title : ''} · {时字(p.createdAt)} · {Number(p.fileCount ?? 0)} 个文件</span>
          <button type="button" className="cpbar-btn" onClick={() => 去页(去检查点)}>
            查看 <ChevronRight size={13} />
          </button>
        </div>
      ))}
    </div>
  )
}
