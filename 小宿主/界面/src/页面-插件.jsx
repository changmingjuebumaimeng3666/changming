import { useState, useEffect, useCallback } from 'react'
import { RefreshCw } from 'lucide-react'
import { 接口 } from './接口.js'

export function 插件页({ 设框 }) {
  const [宿主插件们, 设宿主插件们] = useState([])
  const [界面插件们, 设界面插件们] = useState([])
  const [沙箱, 设沙箱] = useState(null)
  const 拉沙箱 = useCallback(async () => {
    try {
      const r = await fetch(接口('/sandbox'))
      设沙箱(r.ok ? await r.json() : null)
    } catch { 设沙箱(null) }
  }, [])
  useEffect(() => { 拉沙箱() }, [拉沙箱])
  const 拉宿主 = useCallback(async () => {
    try {
      const r = await fetch(接口('/kernel'))
      const j = r.ok ? await r.json() : {}
      设宿主插件们(Array.isArray(j?.插件们) ? j.插件们 : [])
    } catch { 设宿主插件们([]) }
  }, [])
  useEffect(() => { 拉宿主() }, [拉宿主])
  const 拉界面 = useCallback(async () => {
    try { const r = await fetch(接口('/ui-plugin/清单.json')); 设界面插件们(r.ok ? await r.json() : []) } catch { 设界面插件们([]) }
  }, [])
  useEffect(() => { 拉界面() }, [拉界面])
  const 拨界面插件 = async (名, 开) => {
    try {
      await fetch(接口('/ui-plugin/toggle'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ 名 }) })
      await 拉界面()
    } catch (e) { 设框?.({ 标题: '没切成', 说明: String(e?.message ?? e) }) }
  }
  const [服务们, 设服务们] = useState([])
  const [能力们, 设能力们] = useState([])
  const [话, 设话] = useState("")

  const 刷 = useCallback(async () => {
    try {
      const r = await fetch(接口('/plugins'))
      const d = await r.json()
      if (!d.ok) { 设话(d.错误 ?? "读不到"); return }
      设服务们(d.服务们 ?? [])
      设能力们(d.能力们 ?? [])
      设话("")
    } catch (e) { 设话("读不到：" + e.message) }
  }, [])

  useEffect(() => { 刷() }, [刷])

  const 拨 = async (名, 开) => {
    try {
      const r = await fetch(接口('/plugins/toggle'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ 名, 开 }),
      })
      const d = await r.json()
      if (!d.ok) { 设话(d.错误 ?? "没切成"); return }
      await 刷()
    } catch (e) { 设话("没切成：" + e.message) }
  }

  return (
    <div className="page"><div className="inner"><div className="cards">
      <div className="card">
        <div className="k">沙箱（跑命令走它：写只许下面这些地方，别处拒绝）</div>
        {沙箱 === null && <div style={{ color: 'var(--dim2)', fontSize: 12.5 }}>（读不到）</div>}
        {沙箱 !== null && (
          <div style={{ fontSize: 12.5, lineHeight: 1.9 }}>
            <div>
              状态：<span style={{ color: 沙箱.开 ? 'var(--ok, #3a9)' : 'var(--warn)' }}>{沙箱.开 ? '开着' : '关着'}</span>
              {' · '}模式：{沙箱.模式}
            </div>
            <div style={{ color: 'var(--dim)' }}>工作区：{沙箱.工作区}</div>
            <div style={{ color: 'var(--dim)' }}>额外可写：{(沙箱.额外根 ?? []).join('、') || '（无）'}</div>
            {(沙箱.审计 ?? []).length === 0 && <div style={{ color: 'var(--dim2)' }}>还没有审计记录</div>}
            {(沙箱.审计 ?? []).map((a, i) => (
              <div key={i} style={{ color: 'var(--dim2)', fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                {a.本地 ?? String(a.时间 ?? '').slice(11, 19)} {a.放宽 ? '放宽·' : ''}{a.模式} 退出{a.退出码} {a.耗时毫秒}ms · {String(a.命令 ?? '').slice(0, 40)}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="card">
        <div className="k">内核服务（直接 import，焊死在根上，坏了影响这一轮）</div>
        {服务们.length === 0 && <div style={{ color: "var(--dim2)", fontSize: 12.5 }}>（读不到）</div>}
        {服务们.map((s) => (
          <div key={s.名} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", borderBottom: "1px solid var(--line)" }}>
            <span style={{ width: 8, height: 8, borderRadius: 4, background: s.好了 ? "var(--ok, #3a9)" : "var(--warn)" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12.5 }}>{s.名}</span>
            <span style={{ flex: 1, color: "var(--dim)", fontSize: 12.5 }}>{s.好了 ? "在" : (s.错误 ?? "没起来")}</span>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="k">宿主插件（挂 Cordis，单挂单卸；挂了只丢这一样）</div>
        {(宿主插件们 ?? []).length === 0 && <div style={{ color: 'var(--dim2)', fontSize: 12.5 }}>（没有挂宿主插件）</div>}
        {(宿主插件们 ?? []).map((x) => (
          <div key={x.名} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 0', borderBottom: '1px solid var(--line)' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, width: 110 }}>{x.名}</span>
            <span style={{ flex: 1, color: 'var(--dim)', fontSize: 12.5 }}>
              {x.来源 === 'self' ? '自己的' : (x.来源 === 'external' ? '外来的' : '没登记来源')}
              {' · '}
              {x.隔离 ?? (x.来源 === 'self' ? '主进程' : '独立进程')}
              {(x.能力 ?? []).length > 0 ? ' · 能 ' + x.能力.join('、') : ''}
            </span>
            <span style={{ color: x.来源 === 'self' ? 'var(--accent)' : 'var(--warn)', fontSize: 11.5 }}>已挂</span>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="k">界面插件（浏览器侧，按清单加载；关掉就没了）</div>
        {(界面插件们 ?? []).length === 0 && <div style={{ color: 'var(--dim2)', fontSize: 12.5 }}>（还没有登记界面插件）</div>}
        {(界面插件们 ?? []).map((x) => (
          <div key={x.名} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, width: 110 }}>{x.名}</span>
            <span style={{ flex: 1, color: 'var(--dim)', fontSize: 12.5 }}>{x.说明 ?? x.文件}</span>
            <button className={'autospeak' + (x.启用 ? ' on' : '')} onClick={() => 拨界面插件(x.名, !x.启用)}>
              {x.启用 ? '开' : '关'}
            </button>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="k">内置能力（直接 import 进内核，可开关）</div>
        {能力们.length === 0 && <div style={{ color: "var(--dim2)", fontSize: 12.5 }}>（还没有登记的）</div>}
        {能力们.map((c) => (
          <div key={c.名} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12.5, width: 80 }}>{c.名}</span>
            <span style={{ flex: 1, color: "var(--dim)", fontSize: 12.5 }}>
              {c.说明}
              {c.出错 > 0 && <span style={{ color: "var(--warn)" }}>　出错 {c.出错} 次，最后：{String(c.最后错 ?? "").slice(0, 40)}</span>}
            </span>
            <button className={"autospeak" + (c.开 ? " on" : "")} onClick={() => 拨(c.名, !c.开)}>
              {c.开 ? "开" : "关"}
            </button>
      </div>
        ))}

      </div>

      {话 !== "" && <div className="card"><div style={{ color: "var(--warn)", fontSize: 12.5 }}>{话}</div></div>}
    </div></div></div>
  )
}
