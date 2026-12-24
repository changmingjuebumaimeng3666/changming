// 目标卡（2026-12-24）：主脑定目标时，长在对话流里的一条能打勾的进度轨。
//
// 为什么单独一张卡：一轮目标模式跑下来是「拆计划 → 逐步干 → 逐步验收」，
// 中间那些工具卡、思考卡都是过程；用户真正盯着的是「走到第几步、哪步成了」。
// 这张卡不折——它就是这一轮的头，过程和正文都排在它后面。
import { memo } from 'react'
import { 算目标, 步记号, 步态, 汇总文 } from './目标.js'

export const 目标块 = memo(function 目标块({ 件 }) {
  const 卡 = 算目标(件?.事件们)
  if (!卡.有) return null
  const 态class = 卡.态 === '完成' ? 'done' : 卡.态 === '没成' ? 'bad' : 'run'
  return (
    <div className={'gl ' + 态class}>
      <div className="gl-head">
        <span className="gl-dot">{卡.态 === '完成' ? '✓' : 卡.态 === '没成' ? '✗' : '●'}</span>
        <span className="gl-title">{卡.目标 || '（没写目标）'}</span>
      </div>
      {卡.验收标准 !== '' && (
        <div className="gl-accept">
          <span className="gl-label">验收</span>
          {卡.验收标准}
        </div>
      )}
      {卡.步骤们.length > 0 && (
        <div className="gl-steps">
          {卡.步骤们.map((s) => (
            <div
              key={s.序}
              className={'gl-row' + (s.状态 === 步态.完成 ? ' done' : s.状态 === 步态.跑着 ? ' run' : s.状态 === 步态.没做成 ? ' bad' : '')}
            >
              <span className="gl-st">{步记号(s.状态)}</span>
              <span className="gl-tx">{s.序}. {s.步}</span>
              {s.摘要 !== '' ? <span className="gl-sum">{s.摘要}</span> : null}
            </div>
          ))}
        </div>
      )}
      <div className="gl-foot">
        <span>{汇总文(卡.统计)}</span>
        {卡.验收 !== null && 卡.验收.过 !== true && 卡.验收.为什么 !== '' && (
          <span className="gl-why">验收没过：{卡.验收.为什么}</span>
        )}
      </div>
    </div>
  )
})
