// 右侧预览面板（2026-12-01 从 App.jsx 拆出来）：点文件在右边读，边框能拖。
import { useState, useCallback, useEffect } from 'react'
import { 接口 } from './接口.js'
import { Folder, FileText, ChevronLeft } from 'lucide-react'
import { 渲染 } from './渲染.js'
import { 包svg文档 } from './效果图.js'
import { 静默 } from './静默.js'

export function 预览面板({ 件, 宽, 设宽, 关, 开预览, 浏览默认 = false }) {
  // 2026-12-02：目录能收起来（好全屏看内容），也能搜文件
  const [搜, 设搜] = useState('')
  const [收目录, 设收目录] = useState(false)
  const [浏览] = useState(true)
  const [目录, 设目录] = useState(null)
  // 过滤要放在「目录」声明之后，不然是「先用后声明」，页面会直接白（2026-12-02 栽过一次）
  const 过滤后 = (目录?.项们 ?? []).filter((x) => 搜 === '' || String(x.名).toLowerCase().includes(搜.toLowerCase()))

  const 列 = useCallback(async (路径) => {
    try {
      const r = await fetch(接口('/list') + (路径 ? '?path=' + encodeURIComponent(路径) : ''))
      const d = await r.json()
      if (d.ok) 设目录(d)
    } catch (e) { 静默(e, '部件-预览') }
  }, [])

  // 一进来就把根目录列出来（2026-12-01）
  useEffect(() => { 列('') }, [列])

  const 开始拖 = (e) => {
    e.preventDefault()
    const 起X = e.clientX
    const 起宽 = 宽
    const 动 = (ev) => {
      const 新 = Math.max(260, Math.min(window.innerWidth - 200, 起宽 - (ev.clientX - 起X)))
      设宽(新)
    }
    const 停 = () => {
      window.removeEventListener('pointermove', 动)
      window.removeEventListener('pointerup', 停)
    }
    window.addEventListener('pointermove', 动)
    window.addEventListener('pointerup', 停)
  }
  return (
    <div className="preview" style={{ width: 宽 }}>
      <div className="dragbar" onPointerDown={开始拖} title="拖我改宽度" />
      <div className="pvhead">
        <span className="pvname" title={件?.路径 ?? ""}>{件?.名 ?? "文件"}</span>
                {件 ? <span className="pvsize">{Math.round(件.字节 / 1024)} KB</span> : null}
        <button className="iconbtn" onClick={() => 设收目录((v) => !v)} title={收目录 ? '展开文件列表' : '收起文件列表，整屏看内容'}>
          {收目录 ? '目录' : '收起'}
        </button>
        <button className="iconbtn" onClick={关}>关</button>
      </div>
      <div className="pvsplit">
        {浏览 && !收目录 && (
          <div className="filelist">
            {目录 === null ? (
              <div className="k" style={{ padding: 10 }}>正在读……</div>
            ) : (
              <>
                <div className="flsearch">
                  <input value={搜} placeholder="搜文件……" onChange={(e) => 设搜(e.target.value)} />
                </div>
                <div className="flbar">
                  {目录.上 ? <button className="iconbtn" onClick={() => 列(目录.上)}><ChevronLeft size={15} />上一级</button> : null}
                  <span className="flpath" title={目录.路径}>{目录.路径}</span>
                </div>
                {过滤后.map((x) => (
                  <button
                    key={x.名}
                    className="flitem"
                    onClick={() => (x.目录 ? 列(目录.路径 + '\\' + x.名) : 开预览?.(目录.路径 + '\\' + x.名))}
                  >
                    {x.目录 ? <Folder size={16} /> : <FileText size={16} />}
                    <span className="flname">{x.名}</span>
                  </button>
                ))}
              </>
            )}
          </div>
        )}
        <div className="pvbody">
          {件 === null ? (
            <div className="k">左边挑一份文件看；点上面「文件」可以翻目录。</div>
          ) : 件.种 === 'markdown' ? (
            <div className="md" dangerouslySetInnerHTML={渲染(件.文本)} />
          ) : 件.种 === 'html' || 件.种 === 'svg' ? (
            <iframe
              className="pvframe"
              title="预览"
              sandbox="allow-scripts"
              srcDoc={件.种 === 'svg' ? 包svg文档(件.文本) : 件.文本}
            />
          ) : 件.种 === 'image' ? (
            <img className="pvimg" src={接口('/file?path=' + encodeURIComponent(件.路径))} alt={件.名 ?? '图'} />
          ) : (
            <pre className="pvpre">{件.文本}</pre>
          )}
        </div>
      </div>    </div>
  )
}
