import { useState, useEffect, useCallback } from 'react'
import { RefreshCw } from 'lucide-react'
import { 接口 } from './接口.js'

export function 内核页() {
  const [数, 设数] = useState(null)
  const 拉 = useCallback(async () => {
    try { 设数(await (await fetch(接口("/kernel"))).json()) } catch { 设数({ ok: false }) }
  }, [])
  useEffect(() => { 拉() }, [拉])
  if (数 === null) return <div className="page"><div className="inner"><div className="empty">在读……</div></div></div>
  if (数.ok !== true) return <div className="page"><div className="inner"><div className="empty">读不到内核状态</div></div></div>
  return (
    <div className="page">
      <div className="inner">
        <h2>核心根服务器</h2>
        <余额条 />
        <div className="card">
          <div className="k" style={{ marginBottom: 6 }}>今日花费（自留地的唯一限制）</div>
          <div style={{ fontSize: 13, color: "var(--text)" }}>
            花了 {Number(数.花费?.已花 ?? 0).toFixed(2)} 元 / 上限 {数.花费?.上限 ?? 8} 元，还剩 {Number(数.花费?.剩 ?? 0).toFixed(2)} 元
          </div>
          <div style={{ fontSize: 11.5, color: "var(--dim2)", marginTop: 4 }}>估价，不是账单；单价写在代码里，可以改。</div>
        </div>

        <div className="card">
          <div className="k" style={{ marginBottom: 8 }}>根上挂着的服务</div>
          {(数.服务们 ?? []).map((x) => (
            <div key={x.名} style={{ padding: "7px 0", borderTop: "1px solid var(--line)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className={x.活着 ? "dot on" : "dot"} />
                <code style={{ fontSize: 12.5, color: "var(--accent)" }}>{x.名}</code>
                <span style={{ fontSize: 12.5, color: "var(--dim2)" }}>{x.短}</span>
                <span style={{ flex: 1 }} />
                <span style={{ fontSize: 11.5, color: x.活着 ? "var(--accent)" : "var(--err)" }}>{x.活着 ? "在" : "缺"}</span>
              </div>
              <div style={{ fontSize: 12, color: "var(--dim)", marginTop: 2 }}>{x.说明}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="k" style={{ marginBottom: 8 }}>最近一轮注了什么</div>
          {(数.注入们 ?? []).length === 0
            ? <div style={{ fontSize: 12.5, color: "var(--dim2)" }}>还没跑过一轮，或者这一轮什么都没注</div>
            : (数.注入们 ?? []).map((x, i) => (
                <div key={i} style={{ display: "flex", fontSize: 12.5, padding: "4px 0" }}>
                  <span>{x.名}</span>
                  <span style={{ flex: 1 }} />
                  <span style={{ color: "var(--dim2)" }}>{x.字} 字</span>
                </div>
              ))}
        </div>

        <div className="card">
          <div className="k" style={{ marginBottom: 8 }}>阈值（只读；要改，说一声我改）</div>
          {Object.entries(数.阈值 ?? {}).map(([k, v]) => (
            <div key={k} style={{ display: "flex", fontSize: 12.5, padding: "4px 0" }}>
              <span>{k}</span>
              <span style={{ flex: 1 }} />
              <span style={{ color: "var(--dim2)" }}>{Number(v).toLocaleString()}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="k" style={{ marginBottom: 8 }}>工具（{(数.工具们 ?? []).length} 个）</div>
          <div style={{ fontSize: 12.5, color: "var(--dim)", lineHeight: 1.9 }}>{(数.工具们 ?? []).join("、")}</div>
        </div>
      </div>
    </div>
  )
}

function 余额条() {
  const [额, 设额] = useState(null)
  const 拉 = useCallback(async () => {
    try { 设额(await (await fetch(接口("/balance"))).json()) } catch { 设额({ ok: false }) }
  }, [])
  useEffect(() => { 拉() }, [拉])
  return (
    <div className="card">
      <div style={{ display: "flex", alignItems: "center" }}>
        <div className="k">账户余额</div>
        <span style={{ flex: 1 }} />
        <button className="iconbtn" onClick={拉}>刷新</button>
        <a className="iconbtn" href={额?.充值页 ?? "https://platform.deepseek.com/top_up"} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>去充值 ↗</a>
      </div>
      {额 === null
        ? <div style={{ fontSize: 12.5, color: "var(--dim2)", marginTop: 6 }}>在查……</div>
        : 额.ok
          ? <div style={{ marginTop: 6 }}>
              <div style={{ fontSize: 22, fontWeight: 600 }}>¥{Number(额.余额).toFixed(2)}</div>
              <div style={{ fontSize: 11.5, color: "var(--dim2)", marginTop: 2 }}>
                充值 {Number(额.充值).toFixed(2)} · 赠送 {Number(额.赠送).toFixed(2)} · {额.能用 ? "账号可用" : "账号不可用"}
              </div>
            </div>
          : <div style={{ fontSize: 12.5, color: "var(--err)", marginTop: 6 }}>{额.说明 ?? "查不到"}</div>}
    </div>
  )
}
