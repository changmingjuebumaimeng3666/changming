// 右侧工作台（2026-12-25 · M0）：页签栏 + 头 + 渲染区 + 状态条 + 浏览抽屉。
// 旧「预览面板」的升级：点开就是渲染好的内容（本轮交付优先），文件树收进「浏览」抽屉。
import { useState, useCallback, useEffect } from 'react'
import { X, FolderOpen, FileText, Maximize2, Minimize2, Globe, FileDiff } from 'lucide-react'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'
import { 渲染器 } from './部件-渲染器.jsx'
import { 浏览器页签 } from './部件-浏览器页签.jsx'
import { 交付物区 } from './部件-交付.jsx'
import { 开页签 as 开页签模型, 关页签 as 关页签模型, 切页签 as 切页签模型, 种文 } from './工作台.js'

function 浏览抽屉({ 开预览, 关 }) {
  const [目录, 设目录] = useState(null)
  const [搜, 设搜] = useState('')
  const 列 = useCallback(async (路径) => {
    try {
      const r = await fetch(接口('/list') + (路径 ? '?path=' + encodeURIComponent(路径) : ''))
      const d = await r.json()
      if (d && d.ok) 设目录(d)
    } catch (e) { 静默(e, '工作台') }
  }, [])
  useEffect(() => { 列('') }, [列])
  const 过滤后 = (目录?.项们 ?? []).filter((x) => 搜 === '' || String(x.名).toLowerCase().includes(搜.toLowerCase()))
  return (
    <div className="wb-browse">
      <div className="wb-browse-head">
        <FolderOpen size={15} />
        <span>浏览文件</span>
        <button type="button" className="wb-btn" onClick={关} title="收起浏览">收起</button>
      </div>
      <div className="filelist">
        <div className="flsearch">
          <input value={搜} placeholder="搜文件……" onChange={(e) => 设搜(e.target.value)} />
        </div>
        <div className="flbar">
          {目录?.上 ? <button type="button" className="wb-btn" onClick={() => 列(目录.上)}>上一级</button> : null}
          <span className="flpath" title={目录?.路径 ?? ''}>{目录?.路径 ?? ''}</span>
        </div>
        {目录 === null ? <div className="wb-hint">正在读……</div> : 过滤后.map((x) => (
          <button
            key={x.名}
            type="button"
            className="flitem"
            onClick={() => {
              if (x.目录) { void 列(目录.路径 + '\\' + x.名); return }
              void 开预览(目录.路径 + '\\' + x.名, '我')
              关()
            }}
          >
            {x.目录 ? <FolderOpen size={15} /> : <FileText size={15} />}
            <span className="flname">{x.名}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function 工作台({ 态, 设态, 宽, 设宽, 开预览, 开审查, 交付们 = [], 关 }) {
  const 页签们 = Array.isArray(态?.页签们) ? 态.页签们 : []
  const 当前 = 页签们.find((x) => x.id === 态?.当前) ?? null
  const 索引 = 当前 === null ? -1 : 页签们.findIndex((x) => x.id === 当前.id)
  const [抽屉开, 设抽屉开] = useState(false)
  const [专注, 设专注] = useState(false)

  const 切 = (id) => 设态((旧) => 切页签模型(旧, id))
  const 开网页 = () => 设态((旧) => 开页签模型(旧, { 类: '浏览器', 标题: '新网页', 地址: 'about:blank', 来源: '我', 状态: '就绪' }))
  const 关一个 = (e, id) => {
    e?.stopPropagation?.()
    const 要关 = 页签们.find((x) => x.id === id)
    设态((旧) => 关页签模型(旧, id))
    if (要关?.类 === '浏览器') {
      try { window.壳?.浏览器?.关?.(id)?.catch?.(() => {}) } catch (err) { 静默(err, '工作台') }
    }
    if (页签们.length <= 1) 设抽屉开(false)
  }
  const 关工作台 = () => { 设抽屉开(false); 设专注(false); 关?.() }

  const 开始拖 = (e) => {
    e.preventDefault()
    const 起X = e.clientX
    const 起宽 = 宽
    const 动 = (ev) => {
      const 右限 = Math.max(380, Math.min(1200, window.innerWidth - 240))
      const 新 = Math.max(380, Math.min(右限, 起宽 - (ev.clientX - 起X)))
      设宽(新)
    }
    const 停 = () => {
      window.removeEventListener('pointermove', 动)
      window.removeEventListener('pointerup', 停)
    }
    window.addEventListener('pointermove', 动)
    window.addEventListener('pointerup', 停)
  }

  // Esc 退出专注
  useEffect(() => {
    if (!专注) return undefined
    const 按 = (e) => { if (e.key === 'Escape') 设专注(false) }
    window.addEventListener('keydown', 按)
    return () => window.removeEventListener('keydown', 按)
  }, [专注])

  return (
    <aside className={'wb' + (专注 ? ' wb-focus' : '')} style={{ width: 专注 ? '100vw' : 宽 }} aria-label="工作台">
      <div className="wb-drag" onPointerDown={开始拖} title="拖我改宽度" />
      <div className="wb-tabs">
        <div className="wb-tablist">
          {页签们.map((t) => (
            <div key={t.id} className={'wb-tab' + (t.id === 态?.当前 ? ' on' : '')}>
              <button
                type="button"
                className="wb-tab-main"
                onClick={() => 切(t.id)}
                title={t.路径 ?? t.地址 ?? t.标题 ?? ''}
              >
                <span className="wb-tab-name">{t.标题 || t.地址 || '未命名'}</span>
                {t.操作中 === true ? <span className="wb-tab-src">长命操作中</span> : (t.来源 === '长命' && <span className="wb-tab-src">长命</span>)}
              </button>
              <button type="button" className="wb-tab-x" onClick={(e) => 关一个(e, t.id)} title="关这个页签">×</button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="wb-btn wb-newweb"
          onClick={开网页}
          title="新建网页页签（内嵌浏览器）"
        >
          <Globe size={15} />
        </button>
        {typeof 开审查 === 'function' && (
          <button
            type="button"
            className="wb-btn wb-revdiff"
            onClick={() => 开审查('', { 基准: 'HEAD' })}
            title="看全部未提交改动（审查页签）"
          >
            <FileDiff size={15} />
          </button>
        )}
        <button
          type="button"
          className="wb-btn wb-browse-toggle"
          onClick={() => 设抽屉开((v) => !v)}
          title="浏览文件"
        >
          <FolderOpen size={15} />
        </button>
        <button
          type="button"
          className={'wb-btn' + (专注 ? ' on' : '')}
          onClick={() => 设专注((v) => !v)}
          title={专注 ? '退出专注' : '专注（铺满整窗）'}
        >
          {专注 ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
        <button type="button" className="wb-btn" onClick={关工作台} title="关闭工作台（页签留着，下次点「文件」回来）">
          <X size={16} />
        </button>
      </div>
      <div className="wb-head">
        <span className="wb-kind">{当前 === null ? '工作台' : 种文(当前)}</span>
        <span className="wb-title">{当前 === null ? '本轮产物' : (当前.标题 || 当前.地址 || '未命名')}</span>
        <span className="wb-path" title={当前?.路径 ?? 当前?.地址 ?? ''}>{当前?.路径 ?? 当前?.地址 ?? ''}</span>
      </div>
      <div className={'wb-body' + (当前?.类 === '浏览器' ? ' wb-body-web' : '')}>
        {当前 === null ? (
          <div className="wb-land">
            {交付们.length > 0 ? (
              <交付物区 件们={交付们} 开预览={开预览} />
            ) : (
              <div className="wb-empty">
                <div className="wb-empty-t">还没有打开的东西</div>
                <div className="wb-empty-d">点上面那个文件夹图标挑一份文件；对话里的交付物点一下，也会开到这里。</div>
              </div>
            )}
            <button type="button" className="wb-browsebtn" onClick={() => 设抽屉开(true)}>浏览文件</button>
          </div>
        ) : 当前.类 === '浏览器' ? (
          <浏览器页签 key={当前.id} 页签={当前} 遮挡={抽屉开} 设态={设态} />
        ) : (
          <渲染器 key={当前.id} 页签={当前} />
        )}
        {抽屉开 && <浏览抽屉 开预览={开预览} 关={() => 设抽屉开(false)} />}
      </div>
      <div className="wb-status">
        <span>{当前 === null ? '还没开页签' : ('页签 ' + (索引 + 1) + ' / ' + 页签们.length)}</span>
        {当前?.字节 !== undefined && <span>{Math.max(0, Math.round(Number(当前.字节) / 1024))} KB</span>}
        {当前 !== null && <span>来源：{当前.来源 === '长命' ? '长命' : '我'}</span>}
        {当前 !== null && <span>{当前.状态 === '失败' ? '失败' : (当前.状态 === '载入中' ? '载入中' : '就绪')}</span>}
      </div>
    </aside>
  )
}
