// 工作台渲染器（2026-12-25 · M0）：按页签的种分派——md/图/html/svg/文本先搬进来，
// 浏览器（M2）、审查（M4）先占位。
import { memo } from 'react'
import { 接口 } from './接口.js'
import { 渲染 } from './渲染.js'
import { 包svg文档 } from './效果图.js'

export const 渲染器 = memo(function 渲染器({ 页签 }) {
  if (页签 === null || 页签 === undefined) return null
  if (页签.状态 === '载入中') return <div className="wb-hint">正在打开……</div>
  if (页签.状态 === '失败') return <div className="wb-err">打不开：{页签.错误 ?? '原因不明'}</div>
  if (页签.类 === '浏览器') {
    return (
      <div className="wb-webph">
        <div className="wb-webph-t">{页签.标题 || 页签.地址 || '浏览器'}</div>
        <div className="wb-hint">内嵌浏览器在 M2 接入；现在先在系统浏览器里看。</div>
      </div>
    )
  }
  if (页签.类 === '审查') return <div className="wb-hint">代码审查页签在 M4 接入。</div>
  const 种 = 页签.种
  if (种 === 'markdown') return <div className="md" dangerouslySetInnerHTML={渲染(页签.文本 ?? '')} />
  if (种 === 'html' || 种 === 'svg') {
    return (
      <iframe
        className="pvframe"
        title="预览"
        sandbox="allow-scripts"
        srcDoc={种 === 'svg' ? 包svg文档(页签.文本 ?? '') : (页签.文本 ?? '')}
      />
    )
  }
  if (种 === 'image') return <img className="pvimg" src={接口('/file?path=' + encodeURIComponent(页签.路径 ?? ''))} alt={页签.标题 ?? '图'} />
  return <pre className="pvpre">{页签.文本 ?? ''}</pre>
})
