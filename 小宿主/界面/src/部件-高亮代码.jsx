// 代码高亮组件（2026-12-27）：只给纯文本预览用；命中才着色，其余保持原纯文 <pre>。
import { memo, useMemo } from 'react'
import DOMPurify from 'dompurify'
import { 着色源码, 按标注认语言 } from './高亮.js'

const 洗净 = (html) => DOMPurify.sanitize(html, {
  ALLOWED_TAGS: ['span'],
  ALLOWED_ATTR: ['class'],
  ALLOW_DATA_ATTR: false,
})

export const 高亮代码 = memo(function 高亮代码({ 代码 = '', 语言 = null }) {
  const 着色 = useMemo(() => {
    const 名 = 按标注认语言(语言)
    if (!名) return null
    const 得 = 着色源码(代码, 名)
    return 得.已着色 ? { 语言: 名, html: 洗净(得.html) } : null
  }, [代码, 语言])
  if (!着色) return <pre className="pvpre">{代码}</pre>
  return (
    <pre className="pvpre 高亮代码">
      <code
        className={'hljs language-' + 着色.语言}
        dangerouslySetInnerHTML={{ __html: 着色.html }}
      />
    </pre>
  )
})
