// 技能书架面板（2026-12-24）
// 技能 = 一份份「这类事该怎么做、有哪些坑」的 markdown 手册。
// 用到的时候按关键词召回进上下文，用不到就不占地方。
//
// 保鲜提醒是这一页的重点：每份技能自己写「最后核对：YYYY-MM-DD」，
// 超过 30 天没核对就标红——旧的手册照抄会出事，不如先验一遍。
import { useState } from 'react'
import { 用数据 } from './状态.js'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'

export function 技能页() {
  const { 数据: 表, 错, 重取 } = 用数据('技能表', '/skills', { 保鲜: 5000 })
  const [开着, 设开着] = useState('')
  const [全文, 设全文] = useState(null)

  const 读一份 = async (名) => {
    if (开着 === 名) {
      设开着('')
      设全文(null)
      return
    }
    设开着(名)
    设全文(null)
    try {
      const r = await fetch(接口('/skill?名=' + encodeURIComponent(名)))
      const d = await r.json()
      if (d.ok !== true) throw new Error(d.错误 ?? '读不到')
      设全文(d)
    } catch (e) {
      设全文({ 文本: '（读不到：' + String(e?.message ?? e) + '）' })
    }
  }

  if (表 === null) {
    return (
      <div className="page spage">
        <div className="sinner">
          <h1 className="pagetitle">技能</h1>
          <div className="empty">{错 ? '读不到技能列表' : '在读……'}</div>
        </div>
      </div>
    )
  }

  const 技能们 = 表.技能们 ?? []

  return (
    <div className="page spage">
      <div className="sinner">
        <h1 className="pagetitle">技能</h1>
        <div className="sdesc">
          书架上每份是一本手册：这类活该怎么做、有哪些坑。派活时按关键词自动捞相关的进上下文。
          超了一个月没核过的会标红——旧手册别照抄，先照实验一遍。
        </div>

        {技能们.length === 0 ? (
          <div className="empty">
            书架还是空的。长命干完活如果发现某套步骤值得复用，会自己写一份上来（写技能要它点头）。
          </div>
        ) : (
          技能们.map((项) => {
            const 过期 = Number(项.天数) > 30
            return (
              <div className={'sblock skl-card' + (过期 ? ' stale' : '')} key={项.名}>
                <div className="shead">
                  <span className="shead-t">{项.名}</span>
                  <span className="sp" />
                  {项.天数 === null ? (
                    <span className="skl-day warn">没写核对日期</span>
                  ) : 过期 ? (
                    <span className="skl-day bad">{项.天数} 天没核对</span>
                  ) : (
                    <span className="skl-day">{项.天数} 天前核对</span>
                  )}
                </div>
                <div className="sdesc">{项.说明 || '（没写说明）'}</div>
                <div className="srow" style={{ marginTop: 6 }}>
                  <button className="linkbtn" onClick={() => 读一份(项.名)}>
                    {开着 === 项.名 ? '收起' : '读全文'}
                  </button>
                </div>
                {开着 === 项.名 && (
                  <div className="skl-body">
                    {全文 === null ? (
                      <div className="empty">在读……</div>
                    ) : (
                      <>
                        {全文.提醒 && (
                          <div className={'skl-remind' + (Number(全文.天数) > 30 ? ' bad' : '')}>{全文.提醒}</div>
                        )}
                        <pre className="skl-text">{全文.文本}</pre>
                      </>
                    )}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
