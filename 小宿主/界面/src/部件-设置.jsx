import { RefreshCw, Trash2 } from 'lucide-react'
// 设置页（2026-12-13 按定调稿「素面」重画）。
// 定调稿原话：「结构靠留白和发丝线承载，不靠框。」
// 所以这页不再用白卡片堆：一块一块，块之间一条发丝线，块头小而淡，
// 内容靠行距和字号分层次。逻辑一行没动：模型、字号、字体仍由壳传。
import { useState, useEffect, useCallback } from 'react'
import { 接口 } from './接口.js'
import { 作废数据 } from './状态.js'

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

  if (配置 === null) return <div className="sblock"><div className="sdesc">在读配置……</div></div>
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
      // 接口清单改动了（默认接口/模型都可能变）：团队页的主脑条作废重取（2026-12-24）。
      作废数据('角色表')
    } catch (e) { 设话("存不上：" + e.message) }
  }

  const 测一条 = async (x) => {
    设话("在测……")
    try {
      const r = await fetch(接口('/modelcfg/test'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ 名: x.名, 地址: x.地址, 模型: x.模型, 钥匙: x.钥匙 ?? '' }),
      })
      const d = await r.json()
      设话((d.ok ? "通了：" : "不通：") + (d.说明 ?? "") + (d.毫秒 ? `（${d.毫秒}ms）` : ""))
    } catch (e) { 设话("测不了：" + e.message) }
  }

  return (
    <div className="sblock">
      <div className="shead">
        <span className="shead-t">模型接口</span>
        <span className="sp" />
        <button className="linkbtn" onClick={() => 设配置({ ...配置, 接口们: [...接口们, { 名: "", 地址: "", 模型: "", 钥匙: "" }] })}>＋ 加一条</button>
        <button className="linkbtn" onClick={存}>保存</button>
      </div>

      {接口们.length === 0 && <div className="sdesc">还没有接口。点「加一条」，填名字、地址、模型名、钥匙。</div>}

      {接口们.map((x, i) => (
        <div className="sitem" key={i}>
          <div className="sfields">
            <input className="sinput w1" placeholder="名字" value={x.名 ?? ""} onChange={(e) => 改一条(i, "名", e.target.value)} />
            <input className="sinput" placeholder="地址，例如 https://api.deepseek.com/v1" value={x.地址 ?? ""} onChange={(e) => 改一条(i, "地址", e.target.value)} />
            <input className="sinput w2" placeholder="模型名" value={x.模型 ?? ""} onChange={(e) => 改一条(i, "模型", e.target.value)} />
            {/* 适配器（2026-12-24）：这条接口用哪一档请求格式。留空 = 按模型名自动猜。 */}
            <select className="sel" value={x.适配器 ?? ""} onChange={(e) => 改一条(i, "适配器", e.target.value)}>
              <option value="">适配器（自动）</option>
              <option value="deepseek">deepseek</option>
              <option value="openai">openai</option>
              <option value="普通">普通</option>
              <option value="minimax">minimax</option>
            </select>
          </div>
          <div className="sfields" style={{ marginTop: 'var(--sp-2)' }}>
            <input
              className="sinput"
              type="password"
              placeholder={x.有钥匙 ? `钥匙已存（尾号 ${x.钥匙尾巴}），要换就填新的` : "填钥匙"}
              value={x.钥匙 ?? ""}
              onChange={(e) => 改一条(i, "钥匙", e.target.value)}
            />
            <button className="stoggle" onClick={() => 测一条(x)}>测</button>
            <button className="stoggle" onClick={() => { const 新 = 接口们.filter((_, j) => j !== i); 设配置({ ...配置, 接口们: 新 }) }}>删</button>
          </div>
        </div>
      ))}

      {话 !== "" && <div className="sdesc" style={{ marginTop: 'var(--sp-3)' }}>{话}</div>}
      <div className="shint">钥匙只存在本地文件里，不进账本、不进上下文。</div>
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
    <div className="page spage">
      <div className="sinner">
        <h1 className="pagetitle">设置</h1>

        <模型面板 />

        {/* 外观：字体和字号都归这站管 */}
        <div className="sblock">
          <div className="shead"><span className="shead-t">外观</span></div>
          <div className="srow">
            <span className="srow-k">字体</span>
            <span className="srow-v">
              <select className="sel" value={字体} onChange={(e) => 设字体(e.target.value)}>
                <option value="system">系统默认</option>
                <option value="黑体">黑体</option>
                <option value="宋体">宋体</option>
                <option value="楷体">楷体</option>
                <option value="等宽">等宽</option>
              </select>
            </span>
          </div>
          <div className="srow">
            <span className="srow-k">字号</span>
            <span className="srow-v">
              <input
                className="srange"
                type="range" min="14" max="22" step="1"
                value={字号}
                onChange={(e) => 设字号(Number(e.target.value))}
              />
              <span className="srow-v num" style={{ marginLeft: 'var(--sp-3)' }}>{字号}px</span>
            </span>
          </div>
        </div>

        {/* 模型：默认用哪个、要不要清屏 */}
        <div className="sblock">
          <div className="shead"><span className="shead-t">模型</span></div>
          <div className="srow">
            <span className="srow-k">默认模型</span>
            <span className="srow-v">
              <select className="sel" value={当前模型} onChange={(e) => 换模型(e.target.value)}>
                {(模型们.length ? 模型们 : [当前模型]).filter(Boolean).map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </span>
          </div>
          <div className="srow">
            <span className="srow-k">对话</span>
            <span className="srow-v">
              <button className="linkbtn" onClick={清屏}><Trash2 size={15} />清屏（只清页面）</button>
            </span>
          </div>
        </div>

        {/* 日志：最近 60 行 */}
        <div className="sblock">
          <div className="shead">
            <span className="shead-t">日志</span>
            <span className="sp" />
            <button className="linkbtn" onClick={拉日志}><RefreshCw size={15} />刷新</button>
          </div>
          <div className="logbox">{日志 === null ? '正在读……' : 日志}</div>
        </div>
      </div>
    </div>
  )
}
