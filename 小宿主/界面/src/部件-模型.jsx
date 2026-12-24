// 模型切换（2026-12-02 照 DSH）：输入框里一个小胶囊，点开列模型，选一个就切。
// 2026-12-24：选中哪个模型，就跟着换到拥有它的那条接口（地址、钥匙、适配器一起走）。
// 以前这里只改模型名，钥匙还是旧那家的——选了别家服务商的模型必然调不通。
import { useState, useEffect, useRef } from 'react'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'
// 模型表走共享状态（2026-12-12）：App 和这里原来各取一遍。
import { 用数据, 写数据, 取一次, 作废数据 } from './状态.js'

export function 模型切换() {
  const [开, 设开] = useState(false)
  const { 数据: 表数 } = 用数据('模型表', '/models')
  const 表 = 表数 ?? { models: [], default: '', 归属: {} }
  // 归属：模型名 → 接口名（服务端给的，2026-12-24）
  const 归属 = 表.归属 ?? {}
  const 盒 = useRef(null)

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
      if (j.ok) {
        // 服务端已经把默认接口换到那条去了（地址、钥匙跟着走）。
        // 先按回包更新本地显示，再拉一次服务端的真值。
        写数据('模型表', { ...表, default: j.默认 ?? 名 })
        await 取一次('模型表', '/models', { 强制: true })
        await 取一次('配置', '/config', { 强制: true })
        // 团队页顶上那条主脑状态条跟着换（2026-12-24）：角色表作废，下次进团队页现取。
        作废数据('角色表')
      }
    } catch (e) { 静默(e, '部件-模型') }
  }

  const 当前 = 表.default || '—'

  return (
    <span className="modelwrap" ref={盒}>
      <button className="modelchip" onClick={() => 设开((v) => !v)} title="切模型（换个模型 = 换到那条接口）">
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
            // 这一行模型归哪条接口——选中它就换到那条接口（2026-12-24）
            const 走哪 = String(归属[名] ?? 实际 ?? '')
            return (
              <button
                key={名}
                className={'mi' + (名 === 当前 ? ' on' : '')}
                onClick={() => 切(名)}
                title={走哪 !== '' ? '走 ' + 走哪 + ' 这条接口' : ''}
              >
                <span className="mn">{名}</span>
                <span className="mm">{走哪}</span>
              </button>
            )
          })}
        </div>
      )}
    </span>
  )
}
