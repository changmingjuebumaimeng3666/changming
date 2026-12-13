import { useState, useEffect, useCallback } from 'react'
// 人格页（2026-12-13 按定调稿「素面」重画）。
// 定调稿原话：「结构靠留白和发丝线承载，不靠框。」
// 一块一块：宪法、我、相处、签名、关系卡、库。块间一条发丝线。
// 宪法是硬闸，保存仍要走壳里的确认框（设框），一个字没松。
import { 接口 } from './接口.js'

export function 人格页({ 设框 }) {
  const [数, 设数] = useState(null)
  const [稿, 设稿] = useState("")
  const 拉 = useCallback(async () => {
    try {
      const d = await (await fetch(接口("/persona"))).json()
      设数(d)
      设稿(d?.宪法?.文本 ?? "")
    } catch { 设数({ ok: false }) }
  }, [])
  useEffect(() => { 拉() }, [拉])
  if (数 === null) return <div className="page spage"><div className="sinner"><div className="empty">在读……</div></div></div>
  if (数.ok !== true) return <div className="page spage"><div className="sinner"><div className="empty">读不到人格档</div></div></div>
  const 改了 = 稿 !== (数.宪法?.文本 ?? "")

  const 存 = () => {
    设框({
      标题: "改宪法？",
      说明: `这是硬闸，改完下一轮就生效。保存前会自动备份一份旧的。这一版 ${稿.length} 字，原来 ${(数.宪法?.文本 ?? "").length} 字。`,
      确定: "保存",
      动作: async () => {
        try {
          const r = await fetch(接口("/persona/constitution"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ 文本: 稿 }) })
          const d = await r.json()
          if (!d.ok) { 设框({ 标题: "没存上", 说明: d.错误 ?? "" }); return }
          设框({ 标题: "存好了", 说明: `备份在 ${String(d.备份 ?? "").split("\\").pop() || "（原来没有文件）"}` })
          await 拉()
        } catch (e) { 设框({ 标题: "没存上", 说明: e.message }) }
      },
    })
  }

  return (
    <div className="page spage">
      <div className="sinner">
        <h1 className="pagetitle">人格</h1>

        {/* 宪法：硬闸，只有老大能改 */}
        <div className="sblock">
          <div className="shead">
            <span className="shead-t">宪法 · 硬闸</span>
            <span className="shead-n">只有你能改</span>
            <span className="sp" />
            <span className={'shead-n' + (改了 ? ' warn' : '')}>{改了 ? '改过了，还没存' : `${稿.length} 字`}</span>
            <button className="linkbtn" onClick={存} disabled={!改了}>保存</button>
            <button className="linkbtn" onClick={() => 设稿(数.宪法?.文本 ?? "")} disabled={!改了}>撤销</button>
          </div>
          <textarea
            className="sarea"
            style={{ minHeight: 260 }}
            value={稿}
            onChange={(e) => 设稿(e.target.value)}
          />
          <div className="shint">存之前会自动备份一份带时间戳的旧的。</div>
        </div>

        <可改块 标="我" 名="我.md" 项={数.我} 说明="第一人称写自己。随压蒸已关，手改不会被覆盖。" />
        <可改块 标="相处" 名="相处.md" 项={数.相处} 说明="称呼、怎么说话、回答底线。" />
        <可改块 标="签名" 名="签名.txt" 项={数.签名} 说明="短，一两百字，每次开场挂在最后。" />

        {/* 关系卡：只读 */}
        <div className="sblock">
          <div className="shead">
            <span className="shead-t">关系卡</span>
            <span className="sp" />
            <span className="shead-n">{数.关系?.在 ? `${数.关系.字} 字` : '没有这份'}</span>
          </div>
          <div className="sdesc" style={{ whiteSpace: 'pre-wrap', maxHeight: 200, overflow: 'auto' }}>
            {数.关系?.在 ? String(数.关系.文本 ?? "").slice(0, 1200) : '（空）'}
          </div>
        </div>

        {/* 库：判断和关系史各有几条 */}
        <div className="sblock">
          <div className="shead"><span className="shead-t">库</span></div>
          <div className="srow">
            <span className="srow-k">判断</span>
            <span className="srow-v num">{数.判断条数} 条</span>
          </div>
          <div className="srow">
            <span className="srow-k">关系史</span>
            <span className="srow-v num">{数.关系条数} 条</span>
          </div>
          <div className="shint">{数.目录}</div>
        </div>
      </div>
    </div>
  )
}

// ---- 一块能改的小节（我 / 相处 / 签名）----

function 可改块({ 标, 名, 项, 说明 }) {
  const [稿, 设稿] = useState(null)
  const [话, 设话] = useState("")
  const 原 = 项?.文本 ?? ""
  const 现在 = 稿 === null ? 原 : 稿
  const 改了 = 现在 !== 原
  const 存 = async () => {
    try {
      const r = await fetch(接口("/persona/save"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ 名, 文本: 现在 }),
      })
      const d = await r.json()
      if (!d.ok) { 设话(d.错误 ?? "没存上"); return }
      设话("存好了，下一轮生效")
      设稿(null)
    } catch (e) { 设话("没存上：" + e.message) }
  }
  return (
    <div className="sblock">
      <div className="shead">
        <span className="shead-t">{标}</span>
        <span className="sp" />
        <span className={'shead-n' + (改了 ? ' warn' : '')}>{改了 ? '改过了，还没存' : `${现在.length} 字`}</span>
        <button className="linkbtn" onClick={存} disabled={!改了}>保存</button>
        <button className="linkbtn" onClick={() => 设稿(null)} disabled={!改了}>撤销</button>
      </div>
      <textarea
        className="sarea"
        style={{ minHeight: 150 }}
        value={现在}
        onChange={(e) => 设稿(e.target.value)}
      />
      {说明 && <div className="shint">{说明}</div>}
      {话 !== "" && <div className="sdesc" style={{ marginTop: 'var(--sp-2)' }}>{话}</div>}
    </div>
  )
}
