// 顶栏（2026-12-24 再定调）：一句话状态 + 状态抽屉开关。
//
// 为什么改（2026-12-13 那一版）：模型、沙箱、插件档这些「我现在跑在哪一档」
// 只藏在输入框那一行，用户得往下看才知道。后来搬到顶栏常驻，结果成了三处重复：
// 顶栏一份、输入区一份、右栏一份——想知道跑在哪要扫三遍。
//
// 现在的规矩（2026-12-24）：
//   · 状态只说一句话（忙不忙、上一轮多久）。
//   · 模型和档位回到输入区那一排（那儿能点，是唯一一处）。
//   · 右栏改成抽屉，要看才打开；面板页一律不开。
import { useEffect } from 'react'
import { 用数据, 取一次 } from './状态.js'
import { 静默 } from './静默.js'

/** 秒数摆成 m:ss（跟右栏一个口径）。 */
function 时长(秒) {
  const n = Math.max(0, Math.round(Number(秒) || 0))
  const 分 = Math.floor(n / 60)
  const 余 = n % 60
  return 分 + ':' + String(余).padStart(2, '0')
}

export function 顶栏({ 忙, 状态, 开状态栏 }) {
  // 上一轮跑了多久：跟右栏同一个接口，但用不同的键——右栏关着的时候，
  // 这一行也得自己会走（抽屉关了，组件卸了，数据不会自己更新）。
  const { 数据: 轨 } = 用数据('顶栏轨', '/rail', { 保鲜: 5000 })
  useEffect(() => {
    if (typeof globalThis.fetch !== 'function') return
    const 表 = setInterval(() => { 取一次('顶栏轨', '/rail', { 保鲜: 1000 }) }, 5000)
    return () => clearInterval(表)
  }, [])

  const 本轮 = 轨?.本轮 ?? { 在跑: false, 秒: 0, 上一轮秒: 0 }
  const 秒 = 本轮.在跑 === true ? Number(本轮.秒 ?? 0) : Number(本轮.上一轮秒 ?? 0)

  return (
    <div className="topbar">
      <span className={'topdot' + (忙 ? '' : ' off')} />
      <span className="st">{忙 ? (状态 || '在忙') : '空闲'}</span>
      <span className="sep" />
      <span>{忙 ? '正在跑这一轮' : (秒 > 0 ? '上一轮跑了 ' + 时长(秒) : '还没跑过')}</span>
      <span className="sp" />
      <button className="railbtn" onClick={开状态栏} title="打开状态栏（上下文 / 档位 / 今日）">状态</button>
    </div>
  )
}
