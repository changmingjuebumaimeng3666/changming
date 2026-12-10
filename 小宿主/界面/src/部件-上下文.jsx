// 上下文占用气泡（2026-12-02 照 DSH 做的）：
// 点底部那个「上下文 xx k」弹出来——已用多少 / 窗口多少、一条分段进度条，
// 下面三行：系统提示词、工具定义、对话消息各占多少。
import { useState, useEffect, useRef } from 'react'
import { 接口 } from './接口.js'

const 万 = (n) => (n >= 10000 ? (n / 10000).toFixed(0) + '万' : String(Math.round(n)))

export function 上下文占用({ 已用 }) {
  const [开, 设开] = useState(false)
  const [数, 设数] = useState(null)
  const 盒 = useRef(null)

  useEffect(() => {
    if (!开) return
    let 停 = false
    fetch(接口('/usage'))
      .then((r) => r.json())
      .then((j) => { if (!停) 设数(j) })
      .catch(() => {})
    const 按 = (e) => { if (盒.current && !盒.current.contains(e.target)) 设开(false) }
    document.addEventListener('mousedown', 按)
    return () => { 停 = true; document.removeEventListener('mousedown', 按) }
  }, [开])

  const 窗口 = Number(数?.窗口) || 1000000
  const 用 = Number(数?.已用) || Number(已用) || 0
  const 百分比 = 窗口 > 0 ? Math.round((用 / 窗口) * 100) : 0
  const 系统 = Number(数?.系统) || 0
  const 工具 = Number(数?.工具) || 0
  const 对话 = Number(数?.对话) || 0
  const 其他 = Number(数?.其他) || 0
  const 总 = 系统 + 工具 + 对话 + 其他 || 1

  return (
    <span className="ctxwrap" ref={盒}>
      <button className="ctxbtn" onClick={() => 设开((v) => !v)} title="看上下文都花在哪了">
        上下文 {万(用)}　{百分比}%
      </button>
      {开 && (
        <div className="ctxpop">
          <div className="ctxhead">
            <span>上下文已用 <b>{百分比}%</b></span>
            <span className="dim">{万(用)} / {万(窗口)}</span>
          </div>
          <div className="ctxbar">
            <i className="s" style={{ width: (系统 / 总) * 100 + '%' }} />
            <i className="t" style={{ width: (工具 / 总) * 100 + '%' }} />
            <i className="d" style={{ width: (对话 / 总) * 100 + '%' }} />
            <i className="o" style={{ width: (其他 / 总) * 100 + '%', background: '#c9c2b2' }} />
          </div>
          <div className="ctxrow"><i className="s" />系统提示词<span>{万(系统)}</span></div>
          <div className="ctxrow"><i className="t" />工具定义<span>{万(工具)}</span></div>
          <div className="ctxrow"><i className="d" />对话消息<span>{万(对话)}</span></div>
          {其他 > 0 && <div className="ctxrow"><i className="o" style={{ background: '#c9c2b2' }} />其他（估算差额）<span>{万(其他)}</span></div>}
        </div>
      )}
    </span>
  )
}
