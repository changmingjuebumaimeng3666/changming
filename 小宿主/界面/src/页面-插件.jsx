import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { 接口 } from './接口.js'
// 沙箱、内核、界面插件清单、宿主服务这四份都走共享状态（2026-12-12）：
// 沙箱和内核原来在输入框、内核页各取一遍，界面插件清单更是三处各取一遍。
import { 用数据 } from './状态.js'

export function 插件页({ 设框 }) {
  const { 数据: 沙箱 } = 用数据('沙箱', '/sandbox', { 保鲜: 3000 })
  const { 数据: 内核 } = 用数据('内核', '/kernel', { 保鲜: 5000 })
  const { 数据: 清单, 重取: 拉界面 } = 用数据('界面插件清单', '/ui-plugin/清单.json')
  const { 数据: 插件态, 错: 插件错, 重取: 刷 } = 用数据('宿主服务', '/plugins', { 保鲜: 5000 })
  const { 数据: 档态 } = 用数据('插件档位', '/plugin-tier', { 保鲜: 3000 })
  const { 数据: 准备 } = 用数据('机器准备', '/setup', { 保鲜: 10000 })
  const 插件档 = 档态?.档位 ?? null
  const 快照 = 档态?.快照 ?? null
  const 宿主插件们 = Array.isArray(内核?.插件们) ? 内核.插件们 : []
  const 界面插件们 = Array.isArray(清单) ? 清单 : []
  const 服务们 = 插件态?.服务们 ?? []
  const 能力们 = 插件态?.能力们 ?? []
  const [话, 设话] = useState("")

  const 拨界面插件 = async (名) => {
    try {
      await fetch(接口('/ui-plugin/toggle'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ 名 }) })
      await 拉界面()
    } catch (e) { 设框?.({ 标题: '没切成', 说明: String(e?.message ?? e) }) }
  }

  const 拨 = async (名, 开) => {
    try {
      const r = await fetch(接口('/plugins/toggle'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ 名, 开 }),
      })
      const d = await r.json()
      if (!d.ok) { 设话(d.错误 ?? "没切成"); return }
      设话("")
      await 刷()
    } catch (e) { 设话("没切成：" + e.message) }
  }

  return (
    <div className="page"><div className="inner"><h1 className="pagetitle">插件</h1><div className="cards">
      <div className="card overview">
        <div className="ovrow"><span className="k">沙箱</span><span style={{ flex: 1 }} /><span style={{ color: 沙箱?.开 ? 'var(--ink-ok)' : 'var(--dim2)' }}>{沙箱 === null ? '读不到' : (沙箱.开 ? '开着 · ' + (沙箱.模式 ?? '') : '关着')}</span></div>
        <div className="ovrow"><span className="k">外来代码档位</span><span style={{ flex: 1 }} /><span style={{ color: 插件档 === '放行' || 插件档 === '混合' ? 'var(--warn)' : (插件档 ? 'var(--ink-ok)' : 'var(--dim2)') }}>{插件档 ?? '没有外来插件'}</span></div>
        <div className="ovrow"><span className="k">这台机器</span><span style={{ flex: 1 }} /><span style={{ color: 准备?.齐 ? 'var(--ink-ok)' : 'var(--warn)' }}>{准备 === null ? '读不到' : (准备.齐 ? '准备好了' : '还差 ' + (准备.缺们 ?? []).length + ' 件')}</span></div>
      </div>
      <div className="card">
        <div className="k">沙箱（跑命令走它：写只许下面这些地方，别处拒绝）</div>
        {沙箱 === null && <div style={{ color: 'var(--dim2)', fontSize: 12.5 }}>（读不到）</div>}
        {沙箱 !== null && (
          <div style={{ fontSize: 12.5, lineHeight: 1.9 }}>
            <div>
              状态：<span style={{ color: 沙箱.开 ? 'var(--ok)' : 'var(--dim)' }}>{沙箱.开 ? '开着' : '关着'}</span>
              {' · '}模式：{沙箱.模式}
            </div>
            <div>
              档位：<span style={{ color: 沙箱.档位?.档 === '沙箱' ? 'var(--ok)' : 'var(--warn)' }}>{沙箱.档位?.档 ?? '未知'}</span>
              {沙箱.档位?.原因 ? <span style={{ color: 'var(--dim)' }}>（{沙箱.档位.原因}）</span> : null}
            </div>
            <div style={{ color: 'var(--dim)' }}>工作区：{沙箱.工作区}</div>
            <div style={{ color: 'var(--dim)' }}>额外可写：{(沙箱.额外根 ?? []).join('、') || '（无）'}</div>
            {(沙箱.审计 ?? []).length === 0 && <div style={{ color: 'var(--dim2)' }}>还没有审计记录</div>}
            {(沙箱.审计 ?? []).map((a, i) => (
              <div key={i} style={{ color: 'var(--dim2)', fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                {a.本地 ?? String(a.时间 ?? '').slice(11, 19)} {a.放宽 ? '放宽·' : ''}{a.模式} 退出{a.退出码} {a.耗时毫秒}ms · {String(a.命令 ?? '').slice(0, 40)}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="card">
        <div className="k">外来代码档位（退档链：容器 → 受限令牌 → 放行，起不来退下一档）</div>
        <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
          <div style={{ color: 'var(--dim2)', fontSize: 12 }}>这三档在这台机器上能不能用</div>
          {快照?.探测中 === true && <div style={{ color: 'var(--dim2)', fontSize: 12.5 }}>正在探…（几秒后自己刷新）</div>}
          {(快照?.探们 ?? []).map((x, i) => (
            <div key={i} style={{ color: 'var(--dim)', fontSize: 12.5 }}>
              {x.可用 ? '✓' : '✗'} {x.档}：{x.原因}
            </div>
          ))}
        </div>
        {插件档 === null && (
          <div style={{ color: 'var(--dim2)', fontSize: 12.5, lineHeight: 1.9 }}>
            <div>链已挂着，但现在没有外来插件，所以还没有档位。</div>
            <div>外来插件一挂上，这里就写它跑在哪一档、为什么退到那一档。</div>
          </div>
        )}
        {插件档 !== null && (
          <div style={{ fontSize: 12.5, lineHeight: 1.9 }}>
            <div>
              当前档位：<span style={{ fontFamily: 'var(--font-mono)' }}>{插件档.档位}</span>
              {' · '}外来插件 {插件档.插件数 ?? 0} 个
            </div>
            <div style={{ color: 'var(--dim)' }}>{插件档.原因 || '（没写原因）'}</div>
            {(插件档.走过 ?? []).map((x, i) => (
              <div key={i} style={{ color: 'var(--dim2)', fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                {x.档} → {x.结果}{x.原因 ? '（' + x.原因 + '）' : ''}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="card">
        <div className="k">这台机器准备好了吗（外来插件要安全地跑，得先做一次管理员引导）</div>
        {准备 === null && <div style={{ color: 'var(--dim2)', fontSize: 12.5 }}>（读不到）</div>}
        {准备 !== null && (
          <div style={{ fontSize: 12.5, lineHeight: 1.9 }}>
            <div>
              状态：<span style={{ color: 准备.齐 ? 'var(--ok)' : 'var(--warn)' }}>{准备.齐 ? '齐了' : ('还差 ' + (准备.缺们 ?? []).length + ' 件')}</span>
              {' · '}当前进程{准备.管理员 ? '是' : '不是'}管理员
            </div>
            {(准备.件们 ?? []).map((x, i) => (
              <div key={i} style={{ color: 'var(--dim)', fontSize: 12.5 }}>
                {x.好 ? '✓' : '✗'} {x.名}：{x.详情}
              </div>
            ))}
            {准备.怎么修 && <div style={{ color: 'var(--warn)', fontSize: 12.5 }}>{准备.怎么修}</div>}
          </div>
        )}
      </div>
      <div className="card">
        <div className="k">内核服务（直接 import，焊死在根上，坏了影响这一轮）</div>
        {服务们.length === 0 && <div style={{ color: "var(--dim2)", fontSize: 12.5 }}>（读不到）</div>}
        {服务们.map((s) => (
          <div key={s.名} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", borderBottom: "1px solid var(--line)" }}>
            <span style={{ width: 8, height: 8, borderRadius: 4, background: s.好了 ? "var(--ok)" : "var(--warn)" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12.5 }}>{s.名}</span>
            <span style={{ flex: 1, color: "var(--dim)", fontSize: 12.5 }}>{s.好了 ? "在" : (s.错误 ?? "没起来")}</span>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="k">宿主插件（挂 Cordis，单挂单卸；挂了只丢这一样）</div>
        {(宿主插件们 ?? []).length === 0 && <div style={{ color: 'var(--dim2)', fontSize: 12.5 }}>（没有挂宿主插件）</div>}
        {(宿主插件们 ?? []).map((x) => (
          <div key={x.名} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 0', borderBottom: '1px solid var(--line)' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, width: 110 }}>{x.名}</span>
            <span style={{ flex: 1, color: 'var(--dim)', fontSize: 12.5 }}>
              {x.来源 === 'self' ? '自己的' : (x.来源 === 'external' ? '外来的' : '没登记来源')}
              {' · '}
              {x.隔离 ?? (x.来源 === 'self' ? '主进程' : '独立进程')}
              {(x.能力 ?? []).length > 0 ? ' · 能 ' + x.能力.join('、') : ''}
            </span>
            <span style={{ color: x.来源 === 'self' ? 'var(--accent)' : 'var(--warn)', fontSize: 11.5 }}>已挂</span>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="k">界面插件（浏览器侧，按清单加载；关掉就没了）</div>
        {(界面插件们 ?? []).length === 0 && <div style={{ color: 'var(--dim2)', fontSize: 12.5 }}>（还没有登记界面插件）</div>}
        {(界面插件们 ?? []).map((x) => (
          <div key={x.名} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, width: 110 }}>{x.名}</span>
            <span style={{ flex: 1, color: 'var(--dim)', fontSize: 12.5 }}>{x.说明 ?? x.文件}</span>
            <button className={'autospeak' + (x.启用 ? ' on' : '')} onClick={() => 拨界面插件(x.名, !x.启用)}>
              {x.启用 ? '开' : '关'}
            </button>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="k">内置能力（直接 import 进内核，可开关）</div>
        {能力们.length === 0 && <div style={{ color: "var(--dim2)", fontSize: 12.5 }}>（还没有登记的）</div>}
        {能力们.map((c) => (
          <div key={c.名} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12.5, width: 80 }}>{c.名}</span>
            <span style={{ flex: 1, color: "var(--dim)", fontSize: 12.5 }}>
              {c.说明}
              {c.出错 > 0 && <span style={{ color: "var(--warn)" }}>　出错 {c.出错} 次，最后：{String(c.最后错 ?? "").slice(0, 40)}</span>}
            </span>
            <button className={"autospeak" + (c.开 ? " on" : "")} onClick={() => 拨(c.名, !c.开)}>
              {c.开 ? "开" : "关"}
            </button>
      </div>
        ))}

      </div>

      {(话 !== "" || 插件态?.ok === false || 插件错) && (
        <div className="card"><div style={{ color: "var(--warn)", fontSize: 12.5 }}>
          {话 !== "" ? 话 : (插件态?.ok === false ? (插件态.错误 ?? "读不到") : "读不到：" + String(插件错?.message ?? 插件错))}
        </div></div>
      )}
    </div></div></div>
  )
}
