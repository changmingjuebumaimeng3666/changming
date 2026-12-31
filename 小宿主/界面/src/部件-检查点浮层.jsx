// 检查点浮层（2026-12-27）：一个入口同时收成顶部胶囊和消息旁小签。
// 点开就在触发按钮旁看最近几个点；详情按需读、退回仍走确认框，全部记录留在管理页。
import {
  useCallback, useEffect, useLayoutEffect, useRef, useState,
} from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowRight, Bookmark, ChevronDown, ChevronRight, Loader2, Plus, RotateCcw, ShieldCheck, X,
} from 'lucide-react'
import { 调检查点, 类名表, 时字, 近字, 字节字 } from './检查点数据.js'
import { 检查点确认框, 打点框 } from './部件-检查点框.jsx'
import { 检查点明细内容 } from './部件-检查点明细.jsx'

const 最多显示 = 5

function 用浮层位置(开, 钮引, 层引, 靠右) {
  const [位, 设位] = useState(null)
  const 排 = useCallback(() => {
    const 钮 = 钮引.current
    const 层 = 层引.current
    if (!钮 || !层) return
    const a = 钮.getBoundingClientRect()
    const b = 层.getBoundingClientRect()
    const 宽 = b.width || Math.min(400, window.innerWidth - 16)
    const 高 = b.height || 0
    let 左 = 靠右 ? a.right - 宽 : a.left
    左 = Math.max(8, Math.min(左, Math.max(8, window.innerWidth - 宽 - 8)))
    const 下 = a.bottom + 8
    const 上 = a.top - 8 - 高
    const 顶 = 下 + 高 <= window.innerHeight - 8
      ? 下
      : (上 >= 8 ? 上 : Math.max(8, window.innerHeight - 8 - 高))
    设位((旧) => (旧 && Math.abs(旧.左 - 左) < 0.5 && Math.abs(旧.顶 - 顶) < 0.5 ? 旧 : { 左, 顶 }))
  }, [靠右, 钮引, 层引])
  useLayoutEffect(() => {
    if (!开) { 设位(null); return undefined }
    排()
    window.addEventListener('resize', 排)
    document.addEventListener('scroll', 排, true)
    let 观 = null
    if (typeof ResizeObserver === 'function' && 层引.current) {
      观 = new ResizeObserver(排)
      观.observe(层引.current)
    }
    return () => {
      window.removeEventListener('resize', 排)
      document.removeEventListener('scroll', 排, true)
      观?.disconnect()
    }
  }, [开, 排, 层引])
  return 位
}

export function 检查点入口({
  变体 = '顶部', 表, 点们: 给点们 = null, 锚seq = null,
  会话号 = '', 去检查点 = null, 通知 = null,
}) {
  const [开, 设开] = useState(false)
  const [忙, 设忙] = useState('')
  const [展开们, 设展开们] = useState({})
  const [确认, 设确认] = useState(null)
  const [打点, 设打点] = useState(false)
  const [错, 设错] = useState('')
  const 钮引 = useRef(null)
  const 层引 = useRef(null)
  const 开引 = useRef(开)
  开引.current = 开
  const 靠右 = 变体 === '消息'
  const 位 = 用浮层位置(开, 钮引, 层引, 靠右)
  const 点们 = Array.isArray(给点们) ? 给点们 : (Array.isArray(表?.points) ? 表.points : [])
  const 是开 = 表?.enabled === true
  const 总 = 变体 === '消息' ? 点们.length : Number(表?.total ?? 点们.length)
  const 最近 = 点们[0] || null
  const 显示们 = 点们.slice(0, 最多显示)

  const 闭 = useCallback((还焦 = false) => {
    设开(false)
    if (还焦) 钮引.current?.focus()
  }, [])

  useEffect(() => {
    if (!开) return undefined
    设错('')
    const 外边 = (e) => {
      if (钮引.current?.contains?.(e.target)) return
      if (层引.current?.contains?.(e.target)) return
      if (e.target?.closest?.('.cp-mask')) return
      设开(false)
    }
    const 键 = (e) => {
      if (e.key !== 'Escape' || document.querySelector('.cp-mask')) return
      闭(true)
    }
    document.addEventListener('mousedown', 外边)
    document.addEventListener('keydown', 键)
    return () => {
      document.removeEventListener('mousedown', 外边)
      document.removeEventListener('keydown', 键)
    }
  }, [开, 闭])

  const 切明细 = async (p) => {
    const 旧 = 展开们[p.id]
    if (旧?.开) {
      设展开们((s) => ({ ...s, [p.id]: { ...旧, 开: false } }))
      return
    }
    设展开们((s) => ({ ...s, [p.id]: { 开: true, 载: !旧?.点, 点: 旧?.点 ?? null } }))
    if (旧?.点) return
    try {
      const d = await 调检查点('/checkpoints/item?id=' + encodeURIComponent(p.id))
      设展开们((s) => ({ ...s, [p.id]: { 开: s[p.id]?.开 ?? true, 载: false, 点: d.point || {} } }))
    } catch (e) {
      设展开们((s) => ({ ...s, [p.id]: { 开: s[p.id]?.开 ?? true, 载: false, 错误: String(e?.message ?? e) } }))
    }
  }

  const 预览退 = async (p) => {
    if (忙) return
    设忙('预览:' + p.id)
    设错('')
    try {
      const 预 = await 调检查点('/checkpoints/preview', { id: p.id })
      if (!开引.current) return
      if (!预.token) {
        const 话 = 预.message || '这个点现在没有需要退回的改动'
        设错(话)
        通知?.(话)
        return
      }
      设确认(预)
    } catch (e) {
      const 话 = String(e?.message ?? e)
      if (开引.current) { 设错(话); 通知?.(话) }
    } finally {
      设忙('')
    }
  }

  const 胶囊文案 = !是开
    ? `检查点 · 自动已关${总 ? ` · ${总} 个` : ''}`
    : 总 === 0
      ? '检查点 · 还没有 · 改文件前自动留档'
      : `检查点 · 已开 · ${总} 个${最近 ? ` · 最新 ${近字(最近.createdAt)}` : ''}`

  const 签文案 = 点们.length > 1 ? `${点们.length} 个点` : `${Number(点们[0]?.fileCount ?? 0)} 个文件`
  const 签题 = 点们.length > 1
    ? `检查点：${点们.length} 个${最近 ? `，最近 ${时字(最近.createdAt)}` : ''}`
    : `检查点：${点们[0]?.title || '文件前像'} · ${时字(点们[0]?.createdAt)} · ${签文案}`

  return (
    <>
      {靠右 ? (
        <button
          type="button" ref={钮引} className={'cpmsg' + (开 ? ' on' : '')}
          aria-haspopup="dialog" aria-expanded={开} aria-controls={开 ? 'checkpoint-pop' : undefined}
          title={签题} onClick={() => 设开((v) => !v)}
        >
          <Bookmark size={11} /><span>{签文案}</span>
        </button>
      ) : (
        <button
          type="button" ref={钮引} className={'cpcapsule' + (是开 ? '' : ' off')}
          aria-haspopup="dialog" aria-expanded={开} aria-controls={开 ? 'checkpoint-pop' : undefined}
          title="检查点是宿主保存的文件前像，不是 Git 或整机备份" onClick={() => 设开((v) => !v)}
        >
          <i className="cpdot" aria-hidden="true" />
          <Bookmark size={13} />
          <span className="cpcapsule-t">{胶囊文案}</span>
          <ChevronDown size={13} className="cpcapsule-caret" />
        </button>
      )}
      {开 && createPortal(
        <>
          <div
            ref={层引} id="checkpoint-pop" role="dialog" aria-label="检查点" className="cppop"
            style={位 ? { left: 位.左, top: 位.顶 } : undefined}
          >
            <div className="cppop-head">
              <div className="cppop-hmain">
                <span className="cppop-hicon"><Bookmark size={15} /></span>
                <div className="cppop-htext">
                  <strong>{靠右 ? (点们.length > 1 ? `这一轮的 ${点们.length} 个检查点` : '这一轮的检查点') : '检查点'}</strong>
                  <span className={'cppop-state' + (是开 ? '' : ' off')}>
                    <i aria-hidden="true" />{是开 ? '自动已开 · 写文件前留前像' : '自动已关 · 仍可手动打点'}
                  </span>
                </div>
              </div>
              <button type="button" className="cp-x cppop-x" aria-label="关闭检查点浮层" onClick={() => 闭(true)}><X size={16} /></button>
            </div>
            <div className="cppop-tools">
              <button type="button" className="cp-btn cppop-addbtn" onClick={() => 设打点(true)}><Plus size={14} />留个点</button>
              <span className="cppop-hint">
                {靠右 ? `共 ${点们.length} 个` : `最近 ${显示们.length}${总 > 显示们.length ? ` / 共 ${总}` : ''} 个`}
              </span>
            </div>
            <div className="cppop-body">
              {显示们.length === 0 ? (
                <div className="cppop-empty">
                  <ShieldCheck size={22} />
                  <b>{是开 ? '还没有检查点' : '自动检查点关着'}</b>
                  <span>{是开 ? '下一轮改文件前会自动留前像；也可以现在点「留个点」先存一份。' : '仍可按上面的「留个点」手动存一份前像，也可以退回已有的点。'}</span>
                </div>
              ) : 显示们.map((p) => {
                const 细 = 展开们[p.id] || {}
                const 名 = p.title || ((类名表[p.kind] || p.kind) + '检查点')
                return (
                  <div className={'cppop-item' + (细.开 ? ' open' : '')} key={p.id}>
                    <div className="cppop-row">
                      <button
                        type="button" className="cppop-rowbtn" aria-expanded={!!细.开}
                        aria-controls={'cp-pop-detail-' + p.id} title={名} onClick={() => 切明细(p)}
                      >
                        <span className={'cp-kind ' + p.kind}>{类名表[p.kind] || p.kind}</span>
                        <span className="cppop-rowmain">
                          <span className="cppop-name">
                            {名}{p.complete === false && <em className="cp-incomplete">不完整</em>}
                          </span>
                          <span className="cppop-meta">
                            {时字(p.createdAt)} · {Number(p.fileCount ?? 0)} 个文件 · {字节字(p.totalBytes)}
                            {p.trigger === 'before_restore' ? ' · 退回前自动留' : ''}
                            {p.session ? ` · ${p.session}` : ''}
                          </span>
                        </span>
                        {细.开 ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      </button>
                      <button
                        type="button" className="cppop-prevbtn" disabled={!!忙}
                        title="先预览会动哪些文件，确认后才退回" onClick={() => 预览退(p)}
                      >
                        {忙 === '预览:' + p.id ? <Loader2 size={13} className="cp-spin" /> : <RotateCcw size={13} />}
                        <span>预览退回</span>
                      </button>
                    </div>
                    {细.开 && (
                      <div className="cppop-detail" id={'cp-pop-detail-' + p.id}>
                        {细.载 ? (
                          <div className="cp-muted"><Loader2 size={13} className="cp-spin" /> 正在读文件明细…</div>
                        ) : 细.错误 ? (
                          <div className="cp-error" role="alert">{细.错误}</div>
                        ) : (
                          <>
                            <div className="cp-detail-meta">
                              <code>{p.id}</code><span>seq {p.seq ?? '—'}</span>
                              <span>锚 seq {p.anchorSeq ?? '—'}</span>
                              {p.session ? <span>会话 {p.session}</span> : null}
                            </div>
                            <检查点明细内容 点={细.点 || {}} />
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            {错 && <div className="cp-error cppop-err" role="alert">{错}</div>}
            <div className="cppop-foot">
              <span className="cppop-foot-hint">{总 > 最多显示 ? `只列最近 ${最多显示} 个` : '只回退文件内容'}</span>
              <button
                type="button" className="cppop-all"
                onClick={() => { 设开(false); 去检查点?.() }}
              >全部记录 <ArrowRight size={13} /></button>
            </div>
          </div>
          {确认 && <检查点确认框 初件={确认} 关={() => 设确认(null)} 通知={通知} />}
          {打点 && <打点框 会话号={会话号} 锚seq={锚seq} 关={() => 设打点(false)} />}
        </>,
        document.body,
      )}
    </>
  )
}
