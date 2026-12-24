// 界面里的小块（2026-12-01 从 App.jsx 拆出来，第一步：思考块、工具块）
// 拆出来的用处：壳只管布局，卡片自己活着；以后换样式、加挂点都不动主程序。
//
// 2026-12-13 定调「素面」：思考块和工具块改成定调稿里的样子——
// 一条竖线做轴，左边一个 ✓，当中是名字，右边是一小段淡掉的说明。
// 以前是「箭头 + Brain 图标 + 彩色圆点 + Check 图标」四个小图标挤在一行里，
// 一眼过去全是图标，看不出哪条是结论。现在轴 + ✓ 一条线，扫得下去。
import { useState, memo } from 'react'
import { ChevronRight, ChevronDown, FileText } from 'lucide-react'
import { 分档, 量级 } from './折叠.js'
import { use折叠卡 } from './折叠卡.js'
import { 抠任务, 抠派给, 抠用时 } from './派活.js'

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
export const 思考块 = memo(function 思考块({ 文本, 自动开 = false, 全量 = false }) {
  // 开合归 use折叠卡 管（2026-12-24）：手动值优先，但「全展开 / 全收起」一变就以它为准。
  const { 开, 切换 } = use折叠卡(自动开 || 全量, 全量)
  const [看全, 设看全] = useState(false)
  const 原文 = String(文本 ?? '')
  const 长 = 原文.length
  // 收起时只露一行（照 DSH 的样子）：取第一句有内容的，截断加省略号
  const 行们 = 原文.split('\n').map((x) => x.trim()).filter((x) => x !== '')
  const 一句 = 行们[0] ?? ''
  const 摘要 = 一句.length > 34 ? 一句.slice(0, 34) + '…' : 一句
  // 展开后也不是全铺：先给前 15 行，写明还剩多少（2026-12-24，照 Gemini CLI）
  const 档 = 分档(原文)
  const 给全 = 全量 || 看全
  return (
    <details className="think2" open={开}>
      <summary onClick={切换}>
        {开 ? <ChevronDown size={15} className="foldcaret" /> : <ChevronRight size={15} className="foldcaret" />}
        <勾 态={开 ? '好' : '好'} />
        <span className="foldname">思考</span>
        <说明 文={开 ? 长 + ' 字' : 摘要} />
      </summary>
      {开 ? (
        <div className="think2body">
          {给全 ? 原文 : 档.显示}
          {!给全 && 档.还有 > 0 ? (
            <button className="fl-more" onClick={() => 设看全(true)}>
              还有 {档.还有} 行，点这里看全量
            </button>
          ) : null}
        </div>
      ) : null}
    </details>
  )
})

/** 工具：平时一行（✓ + 名字 + 参数摘要），点开看参数和结果。 */
export const 工具块 = memo(function 工具块({ 件, 开预览, 全量 = false }) {
  const [看全, 设看全] = useState(false)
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
  const 出文 = String(件.出 ?? '')
  // 展开后也不全铺：先给前 15 行，写明还剩多少（2026-12-24，照 Gemini CLI 的 15 行）
  const 档 = 分档(出文)
  const 给全 = 全量 || 看全
  // 失败默认展开（2026-12-24）：失败只让边框变红，等于把最该看的藏起来了
  const { 开, 切换 } = use折叠卡(出错 ? true : 全量, 全量)
  return (
    <>
      <details className={'tool2' + (跑着 ? ' running' : '') + (出错 ? ' failed' : '')} open={开}>
        <summary onClick={切换}>
          {开 ? <ChevronDown size={12} className="foldcaret" /> : <ChevronRight size={12} className="foldcaret" />}
          <勾 态={跑着 ? '跑着' : 出错 ? '错' : '好'} />
          <span className="foldname">{件.名}</span>
          <说明 文={跑着的话 || (开 ? '' : 摘要)} />
          <span className="fl-size">{量级(出文)}</span>
        </summary>
        <div className="tool2body">
          <div className="t2label">参数</div>
          <pre className="t2pre">{参 || '（无）'}</pre>
          <div className="t2label">结果</div>
          <pre className={'t2pre' + (出错 ? ' bad' : '')}>{给全 ? 出文 : (档.显示 || (跑着 ? '还在跑……' : '（空）'))}</pre>
          {!给全 && 档.还有 > 0 ? (
            <button className="fl-more" onClick={() => 设看全(true)}>
              还有 {档.还有} 行，点这里看全量
            </button>
          ) : null}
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


/**
 * 委派卡（2026-12-24）：派活给子智能体的专属卡片。
 * 为什么单独一张：派活的参数是「一整件活」（任务 + 项目 + 角色名），
 * 跟普通工具的参数（一个路径、一个命令）不是一个形状；
 * 回报也长——子代理的结论 + 可能的「技能候选」尾注。
 * 用普通工具卡的话，长回报会把参数/结果两块撑得很乱，看不出派了什么。
 *
 * 数据来自工具卡本身（名/参/出），不需要额外接口——所以就算后端的
 * kind:'agent' 事件还没到位，这张卡也能画出来。
 */
export const 委派块 = memo(function 委派块({ 件, 开预览, 全量 = false }) {
  const [看全, 设看全] = useState(false)
  const 出 = String(件.出 ?? '')
  const 参 = String(件.参 ?? '')
  // 参数摘要：任务第一句 + 角色名/项目名
  // 抠任务/抠派给 自己扛得住「参被截断」，不用在这儿判 JSON 能不能解析
  const 派给 = 抠派给(参)
  const 干了 = 抠任务(参)
  // 技能候选：子代理收工自报的「值得沉淀成技能」的那一行
  const 候选行 = 出.split('\n').find((l) => l.includes('技能候选'))
  const 是角色 = 件.名 === 'delegate_to_agent'
  const 结论 = 出.replace(/\n\n（技能候选[^）]*）\s*$/, '').trim()
  // 回报也可能很长：同样先给前 15 行（2026-12-24）
  const 档 = 分档(结论)
  const 给全 = 全量 || 看全
  const 出错 = 件.失败 === true
  const { 开, 切换 } = use折叠卡(出错 ? true : 全量, 全量)
  // 子代理的过程（2026-12-24）：步骤 + 工具，从 派活过程.js 的仓里读（发送.js 每帧带过来）
  const 过程 = 件.过程 ?? null
  const 步们 = Array.isArray(过程?.步们) ? 过程.步们 : []
  const 工具们 = Array.isArray(过程?.工具们) ? 过程.工具们 : []
  return (
    <details className={'dleg' + (是角色 ? ' role' : ' swarm')} open={开}>
      <summary onClick={切换}>
        {开 ? <ChevronDown size={13} className="foldcaret" /> : <ChevronRight size={13} className="foldcaret" />}
        <span className="foldname">{是角色 ? ('派给「' + (派给 || '角色') + '」') : '派给子代理'}</span>
        <说明 文={开 ? '' : (干了 ? 干了.slice(0, 40) + (干了.length > 40 ? '…' : '') : '在派活…')} />
        <span className="fl-size">{量级(结论)}</span>
        {抠用时(出) > 0 ? <span className="fl-size">用了 {抠用时(出)} 秒</span> : null}
      </summary>
      <div className="dlegbody">
        <div className="t2label">派的活</div>
        <div className="dleg-task">{干了 || '（没写任务）'}</div>
        {(步们.length > 0 || 工具们.length > 0) && (
          <div className="dleg-proc">
            {步们.map((s) => (
              <div key={'步' + s.序} className={'dleg-prow' + (s.状态 === '完成' ? ' done' : s.状态 === '跑着' ? ' run' : s.状态 === '没做成' ? ' bad' : '')}>
                <span className="dleg-pst">{s.状态 === '完成' ? '✓' : s.状态 === '跑着' ? '●' : s.状态 === '没做成' ? '✗' : '○'}</span>
                <span className="dleg-ptx">{s.序}. {s.步}</span>
                {s.摘要 ? <span className="dleg-psum">{s.摘要}</span> : null}
              </div>
            ))}
            {工具们.map((t, i) => (
              <div key={t.id || ('工' + i)} className={'dleg-prow tool' + (t.态 === '跑着' ? ' run' : t.失败 ? ' bad' : ' done')}>
                <span className="dleg-pst">{t.态 === '跑着' ? '◌' : t.失败 ? '✗' : '✓'}</span>
                <span className="dleg-ptx">{t.名}</span>
                <span className="dleg-psum">{参数摘要(t.参)}</span>
              </div>
            ))}
          </div>
        )}
        <div className="t2label">回报</div>
        <div className={'dleg-out' + (出错 ? ' bad' : '')}>{给全 ? 结论 : (档.显示 || (件.态 === '跑着' ? '还在跑……' : '（空）'))}</div>
        {!给全 && 档.还有 > 0 ? (
          <button className="fl-more" onClick={() => 设看全(true)}>
            还有 {档.还有} 行，点这里看全量
          </button>
        ) : null}
        {候选行 && <div className="dleg-cand">{候选行.trim()}</div>}
        {开预览 && 派给 && (
          <button className="linkbtn" style={{ marginTop: 6 }} onClick={() => 开预览('/agents?看=' + encodeURIComponent(派给))}>
            看这个角色的施工记录
          </button>
        )}
      </div>
    </details>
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
