// 交付物区（2026-12-24）：present 工具标出的本轮产物，从过程流里拎出来，
// 放在正文下面——大卡片、图片直接出图，像主流工作台的「产物」区。
import { memo } from 'react'
import { FileText, Image as 图标图 } from 'lucide-react'
import { 接口 } from './接口.js'

export const 交付物区 = memo(function 交付物区({ 件们, 开预览 }) {
  const 列表 = Array.isArray(件们) ? 件们 : []
  if (列表.length === 0) return null
  const 能开 = typeof 开预览 === 'function'
  return (
    <div className="dlv-wrap">
      <div className="dlv-head">
        <span className="dlv-hi">交付物</span>
        <span className="dlv-hn">{列表.length} 份 · 本轮产物</span>
      </div>
      <div className="dlv-grid">
        {列表.map((f, i) => {
          const 是图 = f.型 === '图'
          const 描述 = f.缺失
            ? '找不到这个文件'
            : (f.说明 !== '' ? f.说明 : (是图 ? '图片' : (f.型 === '网页' ? '网页' : (f.型 === 'svg' ? 'SVG' : '文件'))))
          return (
            <button
              key={f.路径 + i}
              type="button"
              className={'dlv-card' + (是图 ? ' pic' : '') + (f.缺失 ? ' miss' : '')}
              onClick={() => { if (能开 && !f.缺失) 开预览(f.路径) }}
              disabled={!能开 || f.缺失}
              title={f.路径}
            >
              {是图 && !f.缺失 && (
                <img className="dlv-pic" src={接口('/file?path=' + encodeURIComponent(f.路径))} alt={f.名} loading="lazy" />
              )}
              <span className="dlv-meta">
                <span className="dlv-ico">{是图 ? <图标图 size={20} /> : <FileText size={20} />}</span>
                <span className="dlv-txt">
                  <span className="dlv-name">{f.名}</span>
                  <span className="dlv-desc">{描述}</span>
                </span>
                {!f.缺失 && <span className="dlv-open">{能开 ? '打开' : ''}</span>}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
})
