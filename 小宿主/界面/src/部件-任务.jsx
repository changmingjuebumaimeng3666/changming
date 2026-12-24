// 后台任务条（2026-12-24）：输入框上方的一条，默认收起成一个条，点了才展开。
//
// 为什么默认收起：一轮跑下来输入区已经很挤了，面板不该天天占地方。
// 但任务会自己冒出来（命令跑满两分钟自动转后台），所以收着的时候也隔几秒看一眼。
//
// 只读：卡里没有「停」。要停哪一个，跟长命说一声（它有 stop_job）——
// 停任务走主脑的工具才留得下账，面板自己杀进程就成了另一条没有账的路。
import { useState, useEffect } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { 接口 } from './接口.js'
import { 用数据, 取一次 } from './状态.js'
import { 静默 } from './静默.js'

const 键 = '后台任务'
const 地址 = '/jobs'

/** 秒 → 人话：46 秒 / 1 分 26 秒。算不出来（任务被中断）就直说，不编。 */
function 时长(秒) {
  if (秒 === null || 秒 === undefined) return '时长不明'
  const s = Math.max(0, Math.round(Number(秒) || 0))
  if (s < 60) return s + ' 秒'
  return Math.floor(s / 60) + ' 分 ' + (s % 60) + ' 秒'
}

/** 状态 → 样式类：跑着 / 完了 / 其余（出错、被杀、中断）都算「不好」。 */
function 态类(任务) {
  if (任务?.跑着 === true) return ' run'
  if (String(任务?.状态 ?? '').startsWith('完了')) return ' ok'
  return ' bad'
}

export function 后台任务条() {
  const { 数据 } = 用数据(键, 地址, { 保鲜: 2000 })
  const [开, 设开] = useState(false)
  const [展开的, 设展开的] = useState('')
  const [输出们, 设输出们] = useState({})
  const 任务们 = Array.isArray(数据?.任务们) ? 数据.任务们 : []
  const 跑着 = 任务们.filter((x) => x?.跑着 === true).length

  // 收着的时候 5 秒看一眼，展开的时候 2 秒——任务在跑，数字得跟着动。
  useEffect(() => {
    if (typeof globalThis.fetch !== 'function') return
    const 间隔 = 开 ? 2000 : 5000
    const 表 = setInterval(() => { 取一次(键, 地址, { 保鲜: 1000 }) }, 间隔)
    return () => clearInterval(表)
  }, [开])

  // 展开的那一刻马上取一次，别让用户等轮询
  useEffect(() => {
    if (开) 取一次(键, 地址, { 强制: true })
  }, [开])

  const 看输出 = async (编号) => {
    if (展开的 === 编号) {
      设展开的('')
      return
    }
    设展开的(编号)
    try {
      const r = await fetch(接口('/job?id=' + encodeURIComponent(编号)))
      const j = await r.json()
      const 文 = j?.ok === true ? String(j.输出 ?? '') : '（' + String(j?.错误 ?? '读不到') + '）'
      设输出们((旧) => ({ ...旧, [编号]: 文 }))
    } catch (e) {
      设输出们((旧) => ({ ...旧, [编号]: '（读不到）' }))
      静默(e, '部件-任务')
    }
  }

  // 只有在跑的任务才常驻（2026-12-24）：一条不动的条占着地方，
  // 让人以为有事在跑。跑完了就收起来；用户自己点开过就还留着。
  if (跑着 === 0 && !开) return null

  return (
    <div className="jobwrap">
      <button
        type="button"
        className="jobbar"
        onClick={() => 设开(!开)}
        aria-expanded={开}
        title="后台任务（只读）。要停哪一个，跟长命说一声。"
      >
        {开 ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
        <span className="jobbar-t">后台任务</span>
        <span className={'jobbar-n' + (跑着 > 0 ? ' run' : '')}>{跑着 > 0 ? 跑着 + ' 个在跑' : '没有在跑的'}</span>
        <span className="jobbar-c">{任务们.length} 条</span>
      </button>
      {开 && (
        <div className="jobcard">
          {任务们.length === 0 ? (
            <div className="jobempty">现在没有后台任务。</div>
          ) : (
            任务们.map((x) => (
              <div key={x.编号} className="jobrow">
                <button type="button" className="jobhead" onClick={() => 看输出(x.编号)} title={x.命令}>
                  <span className={'jobst' + 态类(x)}>{x.状态}</span>
                  <span className="jobcmd">{x.命令}</span>
                  <span className="jobsec">{时长(x.跑了秒)}</span>
                </button>
                {展开的 === x.编号 && (
                  <pre className="jobout">{输出们[x.编号] ?? '（读取中……）'}</pre>
                )}
              </div>
            ))
          )}
          <div className="jobhint">只读。要停哪一个，跟长命说一声（它有 stop_job）。</div>
        </div>
      )}
    </div>
  )
}