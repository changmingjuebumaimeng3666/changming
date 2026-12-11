import { RefreshCw, Trash2 } from 'lucide-react'
// 设置页（2026-12-01 从 App.jsx 拆出来）：只管画；模型、字号、字体都由壳传。
import { useState, useEffect, useCallback } from 'react'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'


/** 界面插件区（2026-12-01）：列出手上有哪些插件，能一个个开关。 */
function 界面插件区() {
  const [清单, 设清单] = useState(null)
  const 拉 = useCallback(async () => {
    try {
      const r = await fetch(接口('/ui-plugin/%E6%B8%85%E5%8D%95.json'))
      const d = await r.json()
      设清单(Array.isArray(d) ? d : [])
    } catch { 设清单([]) }
  }, [])
  useEffect(() => { 拉() }, [拉])
  const 切 = async (名) => {
    try {
      const r = await fetch(接口('/ui-plugin/toggle'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ 名 }),
      })
      const d = await r.json()
      if (!d.ok) return
      await 拉()
      try { window.__重装插件?.() } catch (e) { 静默(e, '部件-设置') }
    } catch (e) { 静默(e, '部件-设置') }
  }
  return (
    <>
      <h2 style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
        界面插件
        <button className="iconbtn" onClick={拉}><RefreshCw size={13} />刷新</button>
      </h2>
      <div className="card">
        {清单 === null ? (
          <div className="k">正在读……</div>
        ) : 清单.length === 0 ? (
          <div className="k">还没有插件。把 .jsx 放进「界面插件源」，跑一次打包插件就有了。</div>
        ) : (
          清单.map((x) => (
            <div key={x.名} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
              <span style={{ flex: 1 }}>{x.名}</span>
              <span className="k" style={{ marginRight: 6 }}>{x.启用 === false ? '已关' : '在开'}</span>
              <button className="iconbtn" onClick={() => 切(x.名)}>
                {x.启用 === false ? '打开' : '关掉'}
              </button>
            </div>
          ))
        )}
      </div>
    </>
  )
}

function 模型面板() {
  const [配置, 设配置] = useState(null)
  const [话, 设话] = useState("")

  const 拉 = useCallback(async () => {
    try {
      const r = await fetch(接口('/modelcfg'))
      设配置(await r.json())
    } catch { 设话("拉不到配置") }
  }, [])
  useEffect(() => { 拉() }, [拉])

  if (配置 === null) return <div className="card">在读配置……</div>
  const 接口们 = 配置.接口们 ?? []

  const 改一条 = (i, 键, 值) => {
    const 新 = [...接口们]
    新[i] = { ...新[i], [键]: 值 }
    设配置({ ...配置, 接口们: 新 })
  }
  const 存 = async () => {
    try {
      const r = await fetch(接口('/modelcfg/save'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ 接口们, 默认: 配置.默认, 用途: 配置.用途 }),
      })
      const d = await r.json()
      设话(d.说明 ?? (d.ok ? "存好了" : "没存上"))
      await 拉()
    } catch (e) { 设话("存不上：" + e.message) }
  }

  return (
    <div className="card">
      <div style={{ display: "flex", alignItems: "center", marginBottom: 10 }}>
        <div className="k">模型接口</div>
        <span style={{ flex: 1 }} />
        <button className="iconbtn" onClick={() => 设配置({ ...配置, 接口们: [...接口们, { 名: "", 地址: "", 模型: "", 钥匙: "" }] })}>+ 加一条</button>
        <button className="iconbtn" onClick={存}>保存</button>
      </div>
      {接口们.length === 0 && <div style={{ color: "var(--dim2)", fontSize: 12.5 }}>还没有接口。点「加一条」，填名字、地址、模型名、钥匙。</div>}
      {接口们.map((x, i) => (
        <div key={i} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: 10, marginBottom: 8 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input className="cell" style={{ width: 110 }} placeholder="名字" value={x.名 ?? ""} onChange={(e) => 改一条(i, "名", e.target.value)} />
            <input className="cell" style={{ flex: 1, minWidth: 200 }} placeholder="地址，例如 https://api.deepseek.com/v1" value={x.地址 ?? ""} onChange={(e) => 改一条(i, "地址", e.target.value)} />
            <input className="cell" style={{ width: 170 }} placeholder="模型名" value={x.模型 ?? ""} onChange={(e) => 改一条(i, "模型", e.target.value)} />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
            <input className="cell" style={{ flex: 1, minWidth: 200 }} type="password" placeholder={x.有钥匙 ? `钥匙已存（尾号 ${x.钥匙尾巴}），要换就填新的` : "填钥匙"} value={x.钥匙 ?? ""} onChange={(e) => 改一条(i, "钥匙", e.target.value)} />
            <button className="iconbtn" onClick={async () => {
              设话("在测……")
              try {
                const r = await fetch(接口('/modelcfg/test'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ 名: x.名, 地址: x.地址, 模型: x.模型, 钥匙: x.钥匙 ?? '' }) })
                const d = await r.json()
                设话((d.ok ? "通了：" : "不通：") + (d.说明 ?? "") + (d.毫秒 ? `（${d.毫秒}ms）` : ""))
              } catch (e) { 设话("测不了：" + e.message) }
            }}>测</button>
            <button className="iconbtn" onClick={() => { const 新 = 接口们.filter((_, j) => j !== i); 设配置({ ...配置, 接口们: 新 }) }}>删</button>
          </div>
        </div>
      ))}
      {话 !== "" && <div style={{ fontSize: 12.5, color: "var(--dim)", marginTop: 6 }}>{话}</div>}
      <div style={{ fontSize: 11.5, color: "var(--dim2)", marginTop: 8 }}>钥匙只存在本地文件里，不进账本、不进上下文。</div>
    </div>
  )
}

export function 设置({ 模型们, 当前模型, 换模型, 清屏, 字号, 设字号, 字体, 设字体 }) {
  const [日志, 设日志] = useState(null)

  const 拉日志 = useCallback(async () => {
    try {
      const r = await fetch(接口('/logs?n=60'))
      const d = await r.json()
      设日志((d.行们 ?? []).map((x) => {
        // 每行带上本地日期和来源（2026-12-11）：以前只有级别和事情，看不出哪天、谁记的
        const 时 = x.本地 ?? String(x.时 ?? '').replace('T', ' ').slice(0, 19)
        const 源 = x.来源 ? '[' + x.来源 + '] ' : ''
        return `${时} [${x.级}] ${源}${x.事}${x.细?.错误 ? '｜' + x.细.错误 : ''}`
      }).reverse().join('\n') || '（没有日志）')
    } catch { 设日志('日志读不到') }
  }, [])

  useEffect(() => { 拉日志() }, [拉日志])

  return (
    <div className="page">
      <div className="inner">
        <h2>设置</h2>
        <模型面板 />
        <div className="card">
          <div className="k" style={{ marginBottom: 10 }}>外观</div>
          <div className="kv">
            <div>
              <div className="k">字体</div>
              <select className="sel" value={字体} onChange={(e) => 设字体(e.target.value)} style={{ marginTop: 4 }}>
                <option value="system">系统默认</option>
                <option value="黑体">黑体</option>
                <option value="宋体">宋体</option>
                <option value="楷体">楷体</option>
                <option value="等宽">等宽</option>
              </select>
            </div>
            <div>
              <div className="k">字号（{字号}px）</div>
              <input
                type="range" min="13" max="22" step="1"
                value={字号}
                onChange={(e) => 设字号(Number(e.target.value))}
                style={{ width: 180, marginTop: 8 }}
              />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="kv">
            <div>
              <div className="k">模型</div>
              <select className="sel" value={当前模型} onChange={(e) => 换模型(e.target.value)} style={{ marginTop: 4 }}>
                {(模型们.length ? 模型们 : [当前模型]).filter(Boolean).map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <div className="k">对话</div>
              <button className="iconbtn" onClick={清屏} style={{ marginTop: 4 }}><Trash2 size={14} />清屏（只清页面）</button>
            </div>
          </div>
        </div>

        <界面插件区 />

        <h2 style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
          日志
          <button className="iconbtn" onClick={拉日志}><RefreshCw size={13} />刷新</button>
        </h2>
        <div className="card">
          <div className="logbox">{日志 === null ? '正在读……' : 日志}</div>
        </div>
      </div>
    </div>
  )
}
