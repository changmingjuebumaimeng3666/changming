// 模型切换（2026-12-02 照 DSH）：输入框里一个小胶囊，点开列接口，选一个就切。
// 切的是「默认」，存服务端 模型.json，不写浏览器——换机器也一样。
import { useState, useEffect, useRef } from 'react'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'

export function 模型切换() {
  const [开, 设开] = useState(false)
  const [表, 设表] = useState({ models: [], default: '' })
  const 盒 = useRef(null)

  useEffect(() => {
    // jsdom 里没有 fetch（验页面用的假浏览器）——没有就跳过，别当场炸（2026-12-02）
    if (typeof fetch !== 'function') return
    fetch(接口('/models')).then((r) => r.json()).then(设表).catch(() => {})
  }, [])

  useEffect(() => {
    if (!开) return
    const 按 = (e) => { if (盒.current && !盒.current.contains(e.target)) 设开(false) }
    document.addEventListener('mousedown', 按)
    return () => document.removeEventListener('mousedown', 按)
  }, [开])

  const 切 = async (名) => {
    设开(false)
    try {
      const r = await fetch(接口('/model/set'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ 名 }),
      })
      const j = await r.json()
      if (j.ok) 设表((旧) => ({ ...旧, default: j.默认 }))
    } catch (e) { 静默(e, '部件-模型') }
  }

  const 当前 = 表.default || '—'

  return (
    <span className="modelwrap" ref={盒}>
      <button className="modelchip" onClick={() => 设开((v) => !v)} title="切模型">
        {当前}
        <span className="caret">▾</span>
      </button>
      {开 && (
        <div className="modelpop">
          {表.models.length === 0 && <div className="mi dim">还没配接口</div>}
          {表.models.map((x) => {
            // 接口给的是字符串数组；将来要是给对象，这两种都认（2026-12-02）
            const 名 = typeof x === 'string' ? x : String(x?.名 ?? '')
            const 实际 = typeof x === 'string' ? '' : String(x?.模型 ?? '')
            return (
              <button
                key={名}
                className={'mi' + (名 === 当前 ? ' on' : '')}
                onClick={() => 切(名)}
                title={实际}
              >
                <span className="mn">{名}</span>
                <span className="mm">{实际}</span>
              </button>
            )
          })}
        </div>
      )}
    </span>
  )
}


