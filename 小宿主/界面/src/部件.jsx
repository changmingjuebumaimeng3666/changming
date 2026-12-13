// 界面里的小块（2026-12-01 从 App.jsx 拆出来，第一步：思考块、工具块）
// 拆出来的用处：壳只管布局，卡片自己活着；以后换样式、加挂点都不动主程序。
import { useState, memo } from 'react'
import { ChevronRight, ChevronDown, Brain, Loader2, Check, X, FileText } from 'lucide-react'

/** 思考：一行标题，点开看全文。跑的时候自动摊开。 */
export const 思考块 = memo(function 思考块({ 文本, 自动开 = false }) {
  const [开, 设开] = useState(自动开)
  const 原文 = String(文本 ?? '')
  const 长 = 原文.length
  // 收起时只露一行（照 DSH 的样子）：取第一句有内容的，截断加省略号
  const 行们 = 原文.split('\n').map((x) => x.trim()).filter((x) => x !== '')
  const 一句 = 行们[0] ?? ''
  return (
    <details className="think2" open={开} onToggle={(e) => 设开(e.currentTarget.open)}>
      <summary>
        {开 ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        <Brain size={12} />
        <span className="t2word">思考</span>
        {开 ? <span className="t2num">{长} 字</span> : <span className="t2peek">{一句.length > 60 ? 一句.slice(0, 60) + '…' : 一句}</span>}
      </summary>
      {开 ? <div className="think2body">{原文}</div> : null}
    </details>
  )
})

/** 工具：平时一行（圆点 + 名字 + 参数摘要），点开看参数和结果。 */
export const 工具块 = memo(function 工具块({ 件, 开预览 }) {
  const [开, 设开] = useState(false)
  const 跑着 = 件.态 === '跑着'
  const 出错 = 件.失败 === true
  const 参 = String(件.参 ?? '').trim()
  return (
    <>
      <details className={'tool2' + (跑着 ? ' running' : '') + (出错 ? ' failed' : '')} open={开} onToggle={(e) => 设开(e.currentTarget.open)}>
        <summary>
          {开 ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          <span className={'t2dot' + (跑着 ? ' pulse' : 出错 ? ' bad' : ' ok')} />
          <span className="t2name">{件.名}</span>
          <span className="t2arg">{参 === '' ? '（无参数）' : (参.length > 120 ? 参.slice(0, 120) + '…' : 参)}</span>
          {跑着 && <Loader2 size={11} className="spin" />}
          {出错 && <X size={11} color="var(--err)" />}
          {!跑着 && !出错 && <Check size={11} color="var(--accent)" />}
        </summary>
        <div className="tool2body">
          <div className="t2label">参数</div>
          <pre className="t2pre">{参 || '（无）'}</pre>
          <div className="t2label">结果</div>
          <pre className={'t2pre' + (出错 ? ' bad' : '')}>{件.出 || (跑着 ? '还在跑……' : '（空）')}</pre>
        </div>
      </details>
      {件.名 === 'present' && 开预览 && (
        <div className="deliver">
          {String(件.出 ?? '').split('\n')
            .filter((l) => l.trim().startsWith('- '))
            .map((l, i) => {
              const m = l.match(/^-\s*(.+?)（/)
              const 路径 = m ? m[1].trim() : ''
              if (路径 === '') return null
              return (
                <button key={i} className="filechip" onClick={() => 开预览(路径)} title={路径}>
                  {String(路径).split('\\').pop()}
                </button>
              )
            })}
        </div>
      )}
    </>
  )
})


// ---- 第二步搬过来的三张卡（2026-12-01） ----
export function 注入块({ 清单 }) {
  const [开, 设开] = useState(false)
  if (!清单 || 清单.length === 0) return null
  const 总字 = 清单.reduce((s, x) => s + (Number(x.字) || 0), 0)
  return (
    <details className="inject" open={开} onToggle={(e) => 设开(e.currentTarget.open)}>
      <summary>
        {开 ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        <FileText size={12} />
        <span>上下文注入</span>
        <span style={{ color: 'var(--dim2)' }}>{清单.length} 段 · {总字} 字</span>
      </summary>
      <div className="inject-body">
        {清单.map((x, i) => (
          <details key={i} className="inject-item">
            <summary>
              <ChevronRight size={11} />
              <span className="tag">{x.类}</span>
              <span className="nm">{x.名}</span>
              <span className="ct">{x.字} 字</span>
            </summary>
            <div className="inject-text">{x.文本}</div>
          </details>
        ))}
      </div>
    </details>
  )
}

export function 心跳块({ 件 }) {
  const 时 = 件.时 ? new Date(件.时).toLocaleTimeString("zh-CN", { hour12: false }) : ""
  return (
    <details className="heartbeat">
      <summary>
        <span className="hbicon">♥</span>
        <span className="hbname">心跳</span>
        <span className="hbarg">第 {件.第几次} 次 · {时}</span>
        <ChevronRight size={13} className="chev" />
      </summary>
      <div className="hbout">
        <div>这是它自己到点醒的一轮，不是老大叫的。</div>
        <div>{件.余额 === null || 件.余额 === undefined ? '' : `余额 ${Number(件.余额).toFixed(2)} 元`}</div>
      </div>
    </details>
  )
}

export function 摘要块卡({ 件 }) {
  return (
    <details className="summary">
      <summary>
        <span className="sumicon">▤</span>
        <span className="sumname">摘要</span>
        <span className="sumarg">{件.日期} · {String(件.text ?? "").length} 字</span>
        <ChevronRight size={13} className="chev" />
      </summary>
      <div className="sumout">{件.text}</div>
    </details>
  )
}

export function 错误卡({ 件, 重发 }) {
  const 文 = String(件?.text ?? '')
  const 原话 = String(件?.原话 ?? '')
  return (
    <div className="errcard">
      <div className="errcard-body">{文}</div>
      {原话 !== '' && typeof 重发 === 'function' && (
        <button className="errcard-retry" onClick={() => 重发(原话)}>重试</button>
      )}
    </div>
  )
}
