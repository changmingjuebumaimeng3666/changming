// 效果图切块（2026-12-24）：把正文里的 ```html / ```svg 代码块切出来，
// 让它们以沙箱 iframe 卡片渲染，而不是一坨代码。
// 纯函数（不碰 React/DOM），测试也能直接跑。
const 围栏 = /```[ \t]*(html|htm|svg)[ \t]*\r?\n([\s\S]*?)```/gi

/** 给独立的 SVG 代码套一层 HTML 文档（居中、白底），供 iframe 直接看。 */
export function 包svg文档(码) {
  return '<!doctype html><html><head><meta charset="utf-8"><style>'
    + 'html,body{margin:0;height:100%;display:flex;align-items:center;justify-content:center;background:white}'
    + 'svg{max-width:100%;max-height:100%;height:auto;width:auto}'
    + '</style></head><body>' + String(码 ?? '') + '</body></html>'
}

export function 切效果图(文本) {
  const 原文 = String(文本 ?? '')
  const 段们 = []
  let 位 = 0
  for (const m of 原文.matchAll(围栏)) {
    if (m.index > 位) 段们.push({ 类: '文', 文: 原文.slice(位, m.index) })
    const 语 = m[1].toLowerCase()
    段们.push({ 类: '图', 种: 语 === 'svg' ? 'svg' : 'html', 码: m[2].replace(/\r\n/g, '\n') })
    位 = m.index + m[0].length
  }
  if (位 === 0) return [{ 类: '文', 文: 原文 }]
  if (位 < 原文.length) 段们.push({ 类: '文', 文: 原文.slice(位) })
  return 段们
}
