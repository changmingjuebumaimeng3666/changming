// 页壳（2026-12-24）：三张新面板共用的骨架。
//
// 为什么抽出来：子智能体 / 项目 / 技能三页各写一遍
// 「page > sinner > pagetitle」和「表===null 就出骨架」，
// 三份一模一样，改一处要改三处——而且早就改漏了：
// 三页都解构了 重取 却一次没用（面板只能开页签时读一次，
// 长命新建的角色、写的技能、推进的项目，页签一直开着就看不到）。
// 抽壳的时候顺手把「重取」接上：想刷新，按一下。
import { memo } from 'react'
import { 静默 } from './静默.js'

/**
 * @param {object} 参
 * @param {string} 参.名 页标题
 * @param {string} [参.说明] 标题下面那段说明
 * @param {string} [参.错] 读数据出错时的提示（表还没到时当骨架文案）
 * @param {Function} [参.重取] 重取按钮的回调（不传就不出这个按钮）
 * @param {any} [参.表] 数据；null = 还在读
 * @param {any} [参.children] 表到了之后页面自己画的东西（JSX 里写在标签中间的）
 */
export const 页 = memo(function 页({ 名, 说明 = '', 错 = '', 重取 = null, 表 = null, 概览 = null, children = null }) {
  if (表 === null) {
    return (
      <div className="page spage">
        <div className="sinner">
          <h1 className="pagetitle">{名}</h1>
          <div className="empty">{错 !== '' ? 错 : '在读……'}</div>
        </div>
      </div>
    )
  }
  return (
    <div className="page spage">
      <div className="sinner">
        <div className="shead">
          <h1 className="pagetitle">{名}</h1>
          <span className="sp" />
          {重取 !== null ? (
            <button
              className="linkbtn"
              title="重新读一次盘上的数据"
              onClick={() => { try { 重取() } catch (e) { 静默(e, '页壳') } }}
            >
              重取
            </button>
          ) : null}
        </div>
        {说明 !== '' ? <div className="sdesc">{说明}</div> : null}
        {Array.isArray(概览) && 概览.length > 0 ? (
          <div className="sover">
            {概览.map((x, i) => (
              <div className="sover-it" key={i}>
                <b className="num">{x.值}</b>
                <span>{x.标签}</span>
              </div>
            ))}
          </div>
        ) : null}
        {错 !== '' ? <div className="sdesc err">{错}</div> : null}
        {children}
      </div>
    </div>
  )
})