import { useState, useEffect, useCallback } from 'react'
import { RefreshCw } from 'lucide-react'
import { createPortal } from 'react-dom'
import { 接口 } from './接口.js'

// 高亮：把搜索词在正文里描亮（只按整词描，别按拆出来的字，免得满屏黄）。
function 高亮(文, 问) {
  const s = String(文 ?? '')
  const q = String(问 ?? '').trim()
  if (q === '' || q.length < 1) return s
  const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi')
  return s.split(re).map((块, k) => (k % 2 === 1 ? <mark key={k} className="memhi">{块}</mark> : 块))
}

// 记忆页的右侧抽屉（复用文件预览那种滑出感）
function 抽屉({ 标题, 关, children }) {
  useEffect(() => {
    const 按 = (e) => { if (e.key === 'Escape') 关() }
    window.addEventListener('keydown', 按)
    return () => window.removeEventListener('keydown', 按)
  }, [关])
  return (
    <div className="memdrawer-mask" onMouseDown={(e) => { if (e.target === e.currentTarget) 关() }}>
      <div className="memdrawer">
        <div className="memdrawer-head">
          <span className="memdrawer-title">{标题}</span>
          <button className="iconbtn" onClick={关}>关</button>
        </div>
        <div className="memdrawer-body">{children}</div>
      </div>
    </div>
  )
}

// 抽屉里的一张大卡，能点开
function 可展卡({ 徽, 头, 文, 尾 }) {
  const [开, 设开] = useState(false)
  return (
    <div className={'memcard click' + (开 ? ' open' : '')} onClick={() => 设开((v) => !v)}>
      {徽 ? <div className="membadge">{徽}</div> : null}
      {头 ? <div className="memhead">{头}</div> : null}
      <div className="memtext">{开 ? 文 : String(文 ?? '').slice(0, 120)}{String(文 ?? '').length > 120 && !开 ? '…' : ''}</div>
      {开 && 尾 ? <div className="memtail">{尾}</div> : null}
    </div>
  )
}

function 时间线条() {
  const [条们, 设条们] = useState(null)
  const [错, 设错] = useState('')
  useEffect(() => {
    fetch(接口('/memory/timeline')).then((r) => r.json()).then((d) => {
      if (d.ok) 设条们(d.条 ?? [])
      else 设错(d.错误 ?? '读不到')
    }).catch((e) => 设错(String(e?.message ?? e)))
  }, [])
  if (错 !== '') return <div className="note err">{错}</div>
  if (条们 === null) return <div className="empty">正在读……</div>
  if (条们.length === 0) return <div className="empty">还没有时间线。</div>
  return (
    <div className="memgrid">
      {条们.map((e, i) => (
        <可展卡 key={i} 徽={e.date ?? ''} 头={(e.topics ?? []).join('、')} 文={e.we ?? ''} 尾={e.feel ? '当时：' + e.feel : ''} />
      ))}
    </div>
  )
}

function 判断库条() {
  const [条们, 设条们] = useState(null)
  const [错, 设错] = useState('')
  useEffect(() => {
    fetch(接口('/persona/judgments?n=100')).then((r) => r.json()).then((d) => {
      if (d.ok) 设条们(d.条 ?? [])
      else 设错(d.错误 ?? '读不到')
    }).catch((e) => 设错(String(e?.message ?? e)))
  }, [])
  if (错 !== '') return <div className="note err">{错}</div>
  if (条们 === null) return <div className="empty">正在读……</div>
  if (条们.length === 0) return <div className="empty">还没有判断。</div>
  return (
    <div className="memgrid">
      {条们.map((x, i) => (
        <可展卡 key={i} 徽={x.kind ?? '判断'} 头={''} 文={x.content} 尾={x.quote ? '「' + x.quote + '」' : ''} />
      ))}
    </div>
  )
}

function 关系史条() {
  const [条们, 设条们] = useState(null)
  const [错, 设错] = useState('')
  useEffect(() => {
    fetch(接口('/persona/relations?n=100')).then((r) => r.json()).then((d) => {
      if (d.ok) 设条们(d.条 ?? [])
      else 设错(d.错误 ?? '读不到')
    }).catch((e) => 设错(String(e?.message ?? e)))
  }, [])
  if (错 !== '') return <div className="note err">{错}</div>
  if (条们 === null) return <div className="empty">正在读……</div>
  if (条们.length === 0) return <div className="empty">还没有记录。</div>
  return (
    <div className="memgrid">
      {条们.map((x, i) => (
        <可展卡 key={i} 徽={x.mood ?? '关系'} 头={''} 文={x.event} 尾={x.quote ? '「' + x.quote + '」' : ''} />
      ))}
    </div>
  )
}

export function 记忆() {
  const [数, 设数] = useState(null)
  const [错, 设错] = useState('')
  const [问, 设问] = useState('')
  const [结果, 设结果] = useState(null)
  const [搜中, 设搜中] = useState(false)
  const [搜错, 设搜错] = useState('')
  const [展开, 设展开] = useState(-1)
  const [当前抽屉, 设当前抽屉] = useState(null)

  const 拉 = useCallback(async () => {
    try {
      const r = await fetch(接口('/stats'))
      if (!r.ok) throw new Error('HTTP ' + r.status)
      设数(await r.json())
      设错('')
    } catch (e) { 设错(String(e.message ?? e)) }
  }, [])

  useEffect(() => { 拉() }, [拉])

  const 搜 = async (覆盖) => {
    const q = String(覆盖 ?? 问).trim()
    if (q === '' || 搜中) return
    设问(q)
    设搜中(true)
    设搜错('')
    设展开(-1)
    try {
      const r = await fetch(接口('/memory/search?q=' + encodeURIComponent(q)))
      if (!r.ok) throw new Error('HTTP ' + r.status)
      设结果(await r.json())
    } catch (e) { 设搜错(String(e.message ?? e)) }
    finally { 设搜中(false) }
  }

  const 清空 = () => { 设结果(null); 设问(''); 设展开(-1); 设搜错('') }

  const 牌们 = [
    ['判断', 数?.判断, '判断', true],
    ['关系史', 数?.关系史, '关系史', true],
    ['时间线', 数?.时间线, '时间线', true],
    ['归档文件', 数?.归档, null, false],
    ['这一段表层', 数?.表层, null, false],
    ['账本', 数?.账本, null, false],
  ]

  return (
    <div className="page">
      <div className="inner">
        <h1 className="pagetitle">记忆</h1>

        <div className="card">
          <div className="k" style={{ marginBottom: 8 }}>检索茅房</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="cell"
              style={{ flex: 1 }}
              placeholder="搜一句，找以前说过的话……"
              value={问}
              onChange={(e) => 设问(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') 搜() }}
            />
            <button className="iconbtn" onClick={() => 搜()} disabled={搜中}>{搜中 ? '在搜…' : '搜'}</button>
          </div>
          <div className="hotrow">
            {['压缩', '搬家', '心跳'].map((w) => (
              <button key={w} className="hotword" onClick={() => 搜(w)}>{w}</button>
            ))}
          </div>
          {搜错 !== '' && <div className="note err">搜不到：{搜错}</div>}
          {结果 !== null && 结果.ok !== true && <div className="note err">{结果.说明 ?? '搜不到'}</div>}
          {结果 !== null && 结果.ok === true && (
            <div style={{ marginTop: 12 }}>
              <div className="k" style={{ marginBottom: 8, display: 'flex', alignItems: 'center' }}>
                <span>扫了 {结果.扫了 ?? 0} 条，命中 {(结果.命中 ?? []).length}</span>
                <span style={{ flex: 1 }} />
                <button className="iconbtn" onClick={清空}>清空</button>
              </div>
              {(结果.命中 ?? []).length === 0 && <div className="empty">没有对上的话。</div>}
              {(结果.命中 ?? []).length > 0 && (
                <div className="memgrid">
                  {(结果.命中 ?? []).map((h, i) => {
                    const 文 = String(h.文 ?? '')
                    return (
                      <div key={i} className={'memcard click' + (展开 === i ? ' open' : '')} onClick={() => 设展开(展开 === i ? -1 : i)}>
                        <div className="membadge">{(h.天 ?? '') + (h.角色 ? ' · ' + h.角色 : '')}</div>
                        <div className="memtext">{展开 === i ? 高亮(文, 问) : 高亮(文.slice(0, 120), 问)}{文.length > 120 && 展开 !== i ? '…' : ''}</div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <h2 style={{ marginTop: 24 }}>家底</h2>
        <div className="memgrid">
          {牌们.map(([标, 值, 抽屉名, 可点]) => (
            <div
              key={标}
              className={'memcard stat' + (可点 ? ' click' : '')}
              onClick={可点 ? () => 设当前抽屉(抽屉名) : undefined}
            >
              <div className="memstat">{值 ?? '—'}</div>
              <div className="k">{标}</div>
              {可点 ? <span className="memarrow">↗</span> : null}
            </div>
          ))}
        </div>
        {错 !== '' && <div className="note err">读不到家底：{错}</div>}

        <div className="memstar">
          <div className="memstar-dots" />
          <div className="memstar-text">记忆星图 · 等下一轮</div>
        </div>
      </div>

      {当前抽屉 !== null && createPortal(
        <抽屉 标题={当前抽屉} 关={() => 设当前抽屉(null)}>
          {当前抽屉 === '时间线' && <时间线条 />}
          {当前抽屉 === '判断' && <判断库条 />}
          {当前抽屉 === '关系史' && <关系史条 />}
        </抽屉>,
        document.body,
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
        <button className="iconbtn" onClick={拉}><RefreshCw size={17} />重读</button>
      </div>
    </div>
  )
}
