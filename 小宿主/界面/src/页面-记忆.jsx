// 记忆页按定调稿重画（2026-12-13）。
//
// 定调稿的原话：「现在主次反了——检索框占第一屏，六张数字卡占一屏，星图是占位。
// 22 条时间线才是真内容。」
//
// 新结构（照定调稿）：
//   记忆                    [检索框在页头右侧角落]
//   ─────────────────────────────────────
//   311   392   22   240   2871   8974     ← 六个数横排一行，上下发丝线
//   判断  关系史 时间线 归档 表层 账本
//   ─────────────────────────────────────
//   12-11  你在 16:45 教我一句：……
//          [三级记忆] [读源码] [生分]
//   12-10  你说我是档案柜……
//
// 交互逻辑照旧：点数字开抽屉、点时间线那行展开全文、检索搜完替换主轴。
import { useState, useEffect, useCallback } from 'react'
import { RefreshCw, Search } from 'lucide-react'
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

// 日期只留 MM-DD：时间线按日期倒排，左边一列短的最好认。
function 短日(日期) {
  const s = String(日期 ?? '')
  const m = s.match(/(\d{4})-(\d{2})-(\d{2})/)
  return m ? m[2] + '-' + m[3] : s.slice(0, 10)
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

// 抽屉里的一张条：徽 + 正文 + 尾巴。
function 抽屉条({ 徽, 文, 尾 }) {
  return (
    <div className="memrow">
      {徽 ? <div className="membadge">{徽}</div> : null}
      <div className="memtext">{文}</div>
      {尾 ? <div className="memtail">{尾}</div> : null}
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
    <div className="memlist">
      {条们.map((e, i) => (
        <抽屉条 key={i} 徽={e.date ?? ''} 文={e.we ?? ''} 尾={e.feel ? '当时：' + e.feel : ''} />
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
    <div className="memlist">
      {条们.map((x, i) => (
        <抽屉条 key={i} 徽={x.kind ?? '判断'} 文={x.content} 尾={x.quote ? '「' + x.quote + '」' : ''} />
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
    <div className="memlist">
      {条们.map((x, i) => (
        <抽屉条 key={i} 徽={x.mood ?? '关系'} 文={x.event} 尾={x.quote ? '「' + x.quote + '」' : ''} />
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
  const [开条, 设开条] = useState(-1)
  const [当前抽屉, 设当前抽屉] = useState(null)
  const [时间线, 设时间线] = useState(null)

  const 拉 = useCallback(async () => {
    try {
      const r = await fetch(接口('/stats'))
      if (!r.ok) throw new Error('HTTP ' + r.status)
      设数(await r.json())
      设错('')
    } catch (e) { 设错(String(e.message ?? e)) }
  }, [])

  // 时间线是主轴，一进来就读。
  const 读时间线 = useCallback(async () => {
    try {
      const r = await fetch(接口('/memory/timeline'))
      if (!r.ok) throw new Error('HTTP ' + r.status)
      const d = await r.json()
      设时间线(d.ok ? (d.条 ?? []) : [])
    } catch (e) { 设时间线([]) }
  }, [])

  useEffect(() => { 拉(); 读时间线() }, [拉, 读时间线])

  const 搜 = async (覆盖) => {
    const q = String(覆盖 ?? 问).trim()
    if (q === '' || 搜中) return
    设问(q)
    设搜中(true)
    设搜错('')
    设开条(-1)
    try {
      const r = await fetch(接口('/memory/search?q=' + encodeURIComponent(q)))
      if (!r.ok) throw new Error('HTTP ' + r.status)
      设结果(await r.json())
    } catch (e) { 设搜错(String(e.message ?? e)) }
    finally { 设搜中(false) }
  }

  const 清空 = () => { 设结果(null); 设问(''); 设开条(-1); 设搜错('') }

  // 数字行：六个数横排一行。定调稿里是这样一条。
  const 牌们 = [
    ['判断', 数?.判断, '判断', true],
    ['关系史', 数?.关系史, '关系史', true],
    ['时间线', 数?.时间线, null, false],
    ['归档文件', 数?.归档, null, false],
    ['表层', 数?.表层, null, false],
    ['账本', 数?.账本, null, false],
  ]

  const 在搜 = 结果 !== null && 结果.ok === true

  return (
    <div className="page mempage">
      <div className="meminner">
        {/* 页头：大标题 + 检索（检索退到右上角，不占第一屏） */}
        <div className="memhead">
          <h1 className="pagetitle">记忆</h1>
          <span className="sp" />
          {搜中 && <span className="memsearching">正在扫全部记忆，得等一会儿</span>}
          <div className="memsearch">
            <Search size={15} className="memsearch-ico" />
            <input
              className="memsearch-in"
              placeholder="搜一句以前说过的话"
              value={问}
              onChange={(e) => 设问(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') 搜() }}
            />
            {问 !== '' && (
              <button className="memsearch-go" onClick={() => 搜()} disabled={搜中}>{搜中 ? '扫中…' : '搜'}</button>
            )}
          </div>
        </div>

        {/* 家底：六个数横排，上下各一条发丝线 */}
        <div className="numrow">
          <div className="numrow-lab">家底</div>
          {牌们.map(([标, 值, 抽屉名, 可点]) => (
            <div
              key={标}
              className={'numcell' + (可点 ? ' click' : '')}
              onClick={可点 ? () => 设当前抽屉(抽屉名) : undefined}
              title={可点 ? '点开看全部' : undefined}
            >
              <div className="numbig num">{值 ?? '—'}</div>
              <div className="numlab">{标}</div>
            </div>
          ))}
        </div>

        {错 !== '' && <div className="note err">读不到家底：{错}</div>}

        {/* 主轴：时间线。搜到结果就换成结果。 */}
        {搜错 !== '' && <div className="note err">搜不到：{搜错}</div>}
        {结果 !== null && 结果.ok !== true && <div className="note err">{结果.说明 ?? '搜不到'}</div>}

        {在搜 ? (
          <div className="tl">
            <div className="tlhead">
              <span>扫了 {结果.扫了 ?? 0} 条，命中 {(结果.命中 ?? []).length}</span>
              <span className="sp" />
              <button className="linkbtn" onClick={清空}>清空，回到时间线</button>
            </div>
            {(结果.命中 ?? []).length === 0 && <div className="empty">没有对上的话。</div>}
            {(结果.命中 ?? []).map((h, i) => {
              const 文 = String(h.文 ?? '')
              const 长 = 文.length > 160
              const 展 = 开条 === i
              return (
                <div key={i} className={'tlrow' + (展 ? ' open' : '')} onClick={() => 设开条(展 ? -1 : i)}>
                  <div className="tlrow-day num">{短日(h.天)}</div>
                  <div className="tlrow-body">
                    <div className="tlrow-txt">{展 ? 高亮(文, 问) : 高亮(文.slice(0, 160), 问)}{长 && !展 ? '…' : ''}</div>
                    <div className="tlrow-meta">
                      {h.角色 ? <span className="chip">{h.角色}</span> : null}
                      {h.出处 ? <span className="chip">{String(h.出处).split(/[\\/]/).pop()}</span> : null}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="tl">
            {时间线 === null && <div className="empty">正在读……</div>}
            {时间线 !== null && 时间线.length === 0 && <div className="empty">还没有时间线。</div>}
            {(时间线 ?? []).map((e, i) => {
              const 展 = 开条 === i
              const 题 = String(e.title ?? '').trim()
              const 词 = Array.isArray(e.topics) ? e.topics : []
              // 跨天的那一段：日期底下补一句「→哪天」，免得看岔了。
              // 只在跨了多天（≥2 天）时才标：每天最后一块压到凌晨是常事，标了反而吵。
              const 跨到 = String(e.dateTo ?? '') !== '' && String(e.dateTo) !== String(e.date) ? String(e.dateTo) : ''
              const 跨差 = 跨到 === '' ? 0 : Math.round((Date.parse(跨到) - Date.parse(String(e.date))) / 86400000)
              const 标跨 = 跨差 >= 2 ? 跨到 : ''
              return (
                <div key={i} className={'tlrow' + (展 ? ' open' : '')} onClick={() => 设开条(展 ? -1 : i)}>
                  <div className="tlrow-day num">{短日(e.date)}{标跨 !== '' ? <span className="cross">→{短日(标跨)}</span> : null}</div>
                  <div className="tlrow-body">
                    {题 !== '' && <div className="tlrow-title">{题}</div>}
                    <div className="tlrow-txt">{展 ? String(e.we ?? '') : String(e.we ?? '').slice(0, 160)}{!展 && String(e.we ?? '').length > 160 ? '…' : ''}</div>
                    <div className="tlrow-meta">
                      {词.slice(0, 6).map((t, j) => <span key={j} className="chip">{String(t)}</span>)}
                      {展 && e.from ? <span className="chip">{String(e.from)}—{String(e.to ?? '')}</span> : null}
                    </div>
                    {展 && (
                      <div className="tlrow-detail">
                        {e.what ? <p>{String(e.what)}</p> : null}
                        {e.feel ? <p className="tlrow-feel">当时：{String(e.feel)}</p> : null}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div className="memfoot">
          <button className="linkbtn" onClick={() => { 拉(); 读时间线() }}><RefreshCw size={15} />重读</button>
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
    </div>
  )
}
