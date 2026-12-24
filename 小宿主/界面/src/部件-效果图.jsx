// 效果图卡片（2026-12-24）：正文里的 HTML/SVG 代码块 → 沙箱 iframe 直接看效果。
// 安全：sandbox 只给 allow-scripts（不给 allow-same-origin），内容跑在独立源里，
// 拿不到宿主页面、本地存储和接口。默认看效果，可切「看源码」。
import { memo, useState } from 'react'
import { 包svg文档 } from './效果图.js'

export const 效果图块 = memo(function 效果图块({ 种, 码 }) {
  const [看码, 设看码] = useState(false)
  const 原文 = String(码 ?? '')
  const 文档 = 种 === 'svg' ? 包svg文档(原文) : 原文
  return (
    <div className="fx-card">
      <div className="fx-head">
        <span className="fx-tag">效果图 · {种 === 'svg' ? 'SVG' : 'HTML'}</span>
        <button className="fx-btn" onClick={() => 设看码(!看码)}>{看码 ? '看效果' : '看源码'}</button>
      </div>
      {看码 ? <pre className="fx-code">{原文}</pre> : (
        <iframe className="fx-frame" title="效果图" sandbox="allow-scripts" srcDoc={文档} loading="lazy" />
      )}
    </div>
  )
})
