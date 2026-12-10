import { useState, useEffect, useCallback } from 'react'
import { RefreshCw } from 'lucide-react'
import { 接口 } from './接口.js'

export function 记忆() {
  const [数, 设数] = useState(null)
  const [错, 设错] = useState('')

  const 拉 = useCallback(async () => {
    try {
      const r = await fetch(接口('/stats'))
      if (!r.ok) throw new Error('HTTP ' + r.status)
      设数(await r.json())
      设错('')
    } catch (e) { 设错(String(e.message ?? e)) }
  }, [])

  useEffect(() => { 拉() }, [拉])

  return (
    <div className="page">
      <div className="inner">
        <h2>家底</h2>
        {错 !== '' && <div className="note err">读不到：{错}</div>}
        <div className="card">
          {数 === null ? <div className="empty">正在读……</div> : (
            <div className="kv">
              <div><div className="k">判断</div><div className="v">{数.判断 ?? '—'}</div></div>
              <div><div className="k">关系史</div><div className="v">{数.关系史 ?? '—'}</div></div>
              <div><div className="k">时间线</div><div className="v">{数.时间线 ?? '—'}</div></div>
              <div><div className="k">归档文件</div><div className="v">{数.归档 ?? '—'}</div></div>
              <div><div className="k">这一段表层</div><div className="v">{数.表层 ?? '—'}</div></div>
              <div><div className="k">账本</div><div className="v">{数.账本 ?? '—'}</div></div>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="iconbtn" onClick={拉}><RefreshCw size={14} />重读</button>
        </div>
      </div>
    </div>
  )
}
