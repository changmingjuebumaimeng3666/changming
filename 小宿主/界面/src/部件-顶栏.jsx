// 顶栏（2026-12-13 定调「素面」）：内容区顶端一条 44px 的窄条。
// 为什么要有：以前模型、沙箱档、插件档这些「我现在跑在哪一档」只藏在输入框那一行，
// 用户得往下看才知道。现在它们常驻在顶上，一眼就看见。
//
// 排版照定调稿：左起是「模型 · 名字」，然后药丸（沙箱 / 插件档），右端是快捷键提示。
// 药丸是只读的状态显示——真要改档位还是点输入框那颗标签（那边才是能点的）。
import { useEffect } from 'react'
import { 用数据, 取一次 } from './状态.js'
import { 静默 } from './静默.js'

/** 沙箱三档的中文名（跟输入框那颗标签一个口径）。 */
const 沙箱名 = {
  'read-only': '仅可查看',
  'workspace-write': '工作区内修改',
  full: '完全权限',
}

/** 一颗药丸：一个小圆点 + 一句话。点不动，纯状态。 */
function 药丸({ 状态, 文字, 弱 }) {
  return (
    <span className={'toppill' + (弱 ? ' weak' : '')} title={状态}>
      <span className="d" />
      {文字}
    </span>
  )
}

export function 顶栏({ 当前模型 }) {
  // 沙箱档位：跟输入框那颗标签读同一个接口，不另开一份——免得两处说法不一致。
  const { 数据: 沙箱数 } = 用数据('沙箱', '/sandbox', { 保鲜: 3000 })
  // 插件档位：外来代码整段关在哪一档。
  const { 数据: 插件数 } = 用数据('插件档位', '/plugin-tier', { 保鲜: 3000 })

  useEffect(() => {
    if (typeof globalThis.fetch !== 'function') return
    const 表 = setInterval(() => {
      取一次('沙箱', '/sandbox', { 保鲜: 3000 })
      取一次('插件档位', '/plugin-tier', { 保鲜: 3000 })
    }, 3000)
    return () => clearInterval(表)
  }, [])

  // 沙箱：开 = 沙箱档，关 = 完全权限。两种都说人话。
  const 沙 = 沙箱数 ? (沙箱数.开 === false ? 'full' : (沙箱数.模式 ?? 'workspace-write')) : null
  const 沙文字 = 沙 === null ? '读不到' : (沙箱名[沙] ?? 沙)
  const 沙弱 = 沙 === null

  // 插件档：没有外来插件就是「无外来插件」，这是好事，不压成弱色。
  const 插件档 = 插件数?.档位?.档位 ?? null
  const 插件文字 = 插件档 === null ? '无外来插件' : ('插件档 · ' + String(插件档))
  const 插件弱 = 插件档 !== null && (插件档 === '放行' || 插件档 === '混合')

  return (
    <div className="topbar">
      <span className="k">模型</span>
      <span className="v">{当前模型 || '没定'}</span>
      <span className="sep" />
      <药丸 状态={'沙箱：' + 沙文字} 文字={'沙箱 · ' + 沙文字} 弱={沙弱} />
      <药丸 状态={'外来代码：' + 插件文字} 文字={插件文字} 弱={插件弱} />
      <span className="sp" />
    </div>
  )
}
