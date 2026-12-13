import { RefreshCw } from 'lucide-react'
// 内核页（2026-12-13 按定调稿「素面」重画）。
// 定调稿原话：「结构靠留白和发丝线承载，不靠框。」
// 余额、今日花费、服务、注入、阈值、工具——一块一块，块间一条发丝线。
// 内核状态和余额走共享状态（2026-12-12）：插件页也在读同一份内核。
import { 用数据 } from './状态.js'

export function 内核页() {
  const { 数据: 数, 错 } = 用数据('内核', '/kernel', { 保鲜: 5000 })
  if (数 === null) return <div className="page spage"><div className="sinner"><div className="empty">{错 ? '读不到内核状态' : '在读……'}</div></div></div>
  if (数.ok !== true) return <div className="page spage"><div className="sinner"><div className="empty">读不到内核状态</div></div></div>
  return (
    <div className="page spage">
      <div className="sinner">
        <h1 className="pagetitle">核心根服务器</h1>

        <余额条 />

        {/* 今日花费：自留地的唯一限制 */}
        <div className="sblock">
          <div className="shead">
            <span className="shead-t">今日花费</span>
            <span className="shead-n">自留地的唯一限制</span>
          </div>
          <div className="srow">
            <span className="srow-k">已花</span>
            <span className="srow-v num">{Number(数.花费?.已花 ?? 0).toFixed(2)} 元</span>
          </div>
          <div className="srow">
            <span className="srow-k">上限</span>
            <span className="srow-v num">{数.花费?.上限 ?? 8} 元</span>
          </div>
          <div className="srow">
            <span className="srow-k">还剩</span>
            <span className="srow-v num">{Number(数.花费?.剩 ?? 0).toFixed(2)} 元</span>
          </div>
          <div className="shint">估价，不是账单；单价写在代码里，可以改。</div>
        </div>

        {/* 根上挂着的服务 */}
        <div className="sblock">
          <div className="shead"><span className="shead-t">根上挂着的服务</span></div>
          {(数.服务们 ?? []).map((x) => (
            <div className="sitem" key={x.名}>
              <div className="sitem-h">
                <span className={'dot' + (x.活着 ? ' on' : '')} />
                <span className="code">{x.名}</span>
                <span className="t">{x.短}</span>
                <span className="sp" />
                <span className={'t ' + (x.活着 ? 'ok' : 'err')}>{x.活着 ? '在' : '缺'}</span>
              </div>
              <div className="sitem-d">{x.说明}</div>
            </div>
          ))}
        </div>

        {/* 最近一轮注了什么 */}
        <div className="sblock">
          <div className="shead"><span className="shead-t">最近一轮注了什么</span></div>
          {(数.注入们 ?? []).length === 0
            ? <div className="sdesc">还没跑过一轮，或者这一轮什么都没注</div>
            : (数.注入们 ?? []).map((x, i) => (
                <div className="srow" key={i}>
                  <span className="srow-k" style={{ width: 'auto' }}>{x.名}</span>
                  <span className="sp" style={{ flex: 1 }} />
                  <span className="srow-v mute num">{x.字} 字</span>
                </div>
              ))}
        </div>

        {/* 阈值：只读 */}
        <div className="sblock">
          <div className="shead">
            <span className="shead-t">阈值</span>
            <span className="shead-n">只读；要改，说一声我改</span>
          </div>
          {Object.entries(数.阈值 ?? {}).map(([k, v]) => (
            <div className="srow" key={k}>
              <span className="srow-k">{k}</span>
              <span className="sp" style={{ flex: 1 }} />
              <span className="srow-v num">{Number(v).toLocaleString()}</span>
            </div>
          ))}
        </div>

        {/* 工具清单 */}
        <div className="sblock">
          <div className="shead">
            <span className="shead-t">工具</span>
            <span className="shead-n">{(数.工具们 ?? []).length} 个</span>
          </div>
          <div className="sdesc">{(数.工具们 ?? []).join('、')}</div>
        </div>
      </div>
    </div>
  )
}

function 余额条() {
  const { 数据: 额, 错, 重取 } = 用数据('余额', '/balance', { 保鲜: 30000 })
  return (
    <div className="sblock">
      <div className="shead">
        <span className="shead-t">账户余额</span>
        <span className="sp" />
        <button className="linkbtn" onClick={重取}><RefreshCw size={15} />刷新</button>
        <a className="linkbtn" href={额?.充值页 ?? "https://platform.deepseek.com/top_up"} target="_blank" rel="noreferrer">去充值 ↗</a>
      </div>
      {额 === null
        ? <div className={'sdesc' + (错 ? ' err' : '')}>{错 ? '查不到' : '在查……'}</div>
        : 额.ok
          ? <div>
              <div className="sbig">¥{Number(额.余额).toFixed(2)}</div>
              <div className="sbig-lab">
                充值 {Number(额.充值).toFixed(2)} · 赠送 {Number(额.赠送).toFixed(2)} · {额.能用 ? '账号可用' : '账号不可用'}
              </div>
            </div>
          : <div className="sdesc err">{额.说明 ?? "查不到"}</div>}
    </div>
  )
}
