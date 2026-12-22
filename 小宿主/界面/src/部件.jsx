// 界面里的小块（2026-12-01 从 App.jsx 拆出来，第一步：思考块、工具块）
// 拆出来的用处：壳只管布局，卡片自己活着；以后换样式、加挂点都不动主程序。
//
// 2026-12-13 定调「素面」：思考块和工具块改成定调稿里的样子——
// 一条竖线做轴，左边一个 ✓，当中是名字，右边是一小段淡掉的说明。
// 以前是「箭头 + Brain 图标 + 彩色圆点 + Check 图标」四个小图标挤在一行里，
// 一眼过去全是图标，看不出哪条是结论。现在轴 + ✓ 一条线，扫得下去。
import { useState, memo } from 'react'
import { ChevronRight, ChevronDown, FileText } from 'lucide-react'

/** 一小段淡掉的说明（定调稿里的 .ms）：等宽数字 + 次要色。 */
function 说明({ 文 }) {
  if (!文) return null
  return <span className="foldms num">{文}</span>
}

/**
 * 工具参数压成一句话（定调稿里是「90 分钟 · 0.9s」那种短摘要）。
 * 以前直接摊原始 JSON，一行四五十个字符，扫不下去。
 * 这里挑出标量值拼起来，长的截断。
 */
function 参数摘要(原文) {
  const 参 = String(原文 ?? '').trim()
  if (参 === '') return ''
  let 解 = null
  try { 解 = JSON.parse(参) } catch (e) { /* 不是 JSON，就当普通字符串 */ }
  if (!解 || typeof 解 !== 'object' || Array.isArray(解)) {
    return 参.length > 40 ? 参.slice(0, 40) + '…' : 参
  }
  // 先挑能认出「这是什么」的键：路径、文件名、命令、查询词。
  // 不然 write_file 会把文件正文当摘要——一屏全是字，什么也没说清。
  const 认得出的 = ['path', 'file', 'name', 'command', 'query', 'pattern', 'target', 'url']
  const 挑 = []
  for (const k of 认得出的) {
    const v = 解[k]
    if (typeof v === 'string' && v !== '') 挑.push(v)
  }
  if (挑.length === 0) {
    const 值们 = Object.values(解).filter((x) => typeof x === 'number' || typeof x === 'boolean' || typeof x === 'string')
    for (const v of 值们) 挑.push(String(v))
  }
  if (挑.length === 0) return 参.length > 40 ? 参.slice(0, 40) + '…' : 参
  const 拼 = 挑.slice(0, 2).join(' · ')
  return 拼.length > 46 ? 拼.slice(0, 46) + '…' : 拼
}

/** 那一列 ✓：好了是绿的，错了是红的，在跑是转的。 */
function 勾({ 态 }) {
  if (态 === '跑着') return <span className="foldck run" aria-hidden="true">◌</span>
  if (态 === '错') return <span className="foldck bad" aria-hidden="true">✗</span>
  return <span className="foldck ok" aria-hidden="true">✓</span>
}

/** 思考：一行标题，点开看全文。跑的时候自动摊开。 */
export const 思考块 = memo(function 思考块({ 文本, 自动开 = false }) {
  const [开, 设开] = useState(自动开)
  const 原文 = String(文本 ?? '')
  const 长 = 原文.length
  // 收起时只露一行（照 DSH 的样子）：取第一句有内容的，截断加省略号
  const 行们 = 原文.split('\n').map((x) => x.trim()).filter((x) => x !== '')
  const 一句 = 行们[0] ?? ''
  const 摘要 = 一句.length > 34 ? 一句.slice(0, 34) + '…' : 一句
  return (
    <details className="think2" open={开} onToggle={(e) => 设开(e.currentTarget.open)}>
      <summary>
        {开 ? <ChevronDown size={15} className="foldcaret" /> : <ChevronRight size={15} className="foldcaret" />}
        <勾 态={开 ? '好' : '好'} />
        <span className="foldname">思考</span>
        <说明 文={开 ? 长 + ' 字' : 摘要} />
      </summary>
      {开 ? <div className="think2body">{原文}</div> : null}
    </details>
  )
})

/** 工具：平时一行（✓ + 名字 + 参数摘要），点开看参数和结果。 */
export const 工具块 = memo(function 工具块({ 件, 开预览 }) {
  const [开, 设开] = useState(false)
  const 跑着 = 件.态 === '跑着'
  const 出错 = 件.失败 === true
  const 参 = String(件.参 ?? '').trim()
  const 摘要 = 参数摘要(参)
  // 长命令的实时进展（2026-12-22）：命令跑着的时候，那行灰字实时滚。
  // 以前命令是个黑盒——在干什么、走到哪一步、为什么慢，界面一个字都不显示。
  const 进展 = 件.进展 ?? null
  const 跑着的话 = 跑着 && 进展 && Number(进展.秒) > 0
    ? '正在跑 ' + String(进展.参 ?? '').slice(0, 40) + '… 已跑 ' + String(进展.秒) + 's'
    : ''
  return (
    <>
      <details className={'tool2' + (跑着 ? ' running' : '') + (出错 ? ' failed' : '')} open={开} onToggle={(e) => 设开(e.currentTarget.open)}>
        <summary>
          {开 ? <ChevronDown size={12} className="foldcaret" /> : <ChevronRight size={12} className="foldcaret" />}
          <勾 态={跑着 ? '跑着' : 出错 ? '错' : '好'} />
          <span className="foldname">{件.名}</span>
          <说明 文={开 ? '' : (跑着的话 || 摘要)} />
        </summary>
        {跑着的话 ? <div className="tool2prog">{跑着的话}</div> : null}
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
  const 总字 = 清单.reduce((s, x) => (Number(x.字) || 0) + s, 0)
  return (
    <details className="inject" open={开} onToggle={(e) => 设开(e.currentTarget.open)}>
      <summary>
        {开 ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
        <FileText size={15} />
        <span>上下文注入</span>
        <span style={{ color: 'var(--dim2)' }}>{清单.length} 段 · {总字} 字</span>
      </summary>
      <div className="inject-body">
        {清单.map((x, i) => (
          <details key={i} className="inject-item">
            <summary>
              <ChevronRight size={14} />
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
        <ChevronRight size={16} className="chev" />
      </summary>
      <div className="hbout">
        <div>这是它自己到点醒的一轮，不是用户叫的。</div>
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
