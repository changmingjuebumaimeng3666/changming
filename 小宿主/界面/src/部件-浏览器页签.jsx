// 浏览器页签（2026-12-25 · M2）：地址栏 + 前进后退刷新 + 占位框上报给壳。
// 默认「只给我看」：长命能操作页签的接管开关在 M3 接；没有桌面壳就降级成系统浏览器打开。
import { useState, useRef, useEffect, useCallback } from 'react'
import { ArrowLeft, ArrowRight, RotateCw, ExternalLink, Lock, LockOpen } from 'lucide-react'
import { 更新页签 } from './工作台.js'

function 系统打开(址) {
  const 原 = String(址 ?? '').trim()
  if (原 === '') return
  const 完整 = /^[a-z][a-z0-9+.-]*:/i.test(原) ? 原 : (/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i.test(原) ? 'http://' + 原 : 'https://' + 原)
  try { window.open(完整, '_blank', 'noopener') } catch { /* 弹窗被拦就算了 */ }
}

export function 浏览器页签({ 页签, 遮挡 = false, 设态 }) {
  const id = 页签?.id ?? ''
  const 桥 = typeof window !== 'undefined' ? window.壳?.浏览器 : undefined
  const 框 = useRef(null)
  const 初址 = useRef(页签?.地址 || 'about:blank')
  const 初可 = useRef(页签?.可操作 === true)
  const 可操作 = 页签?.可操作 === true
  const 操作中 = 页签?.操作中 === true
  const 锁着 = 页签?.锁 === true
  const [地址栏, 设地址栏] = useState(页签?.地址 && 页签.地址 !== 'about:blank' ? 页签.地址 : '')
  const [可后退, 设可后退] = useState(false)
  const [可前进, 设可前进] = useState(false)
  const [载入, 设载入] = useState(false)
  const [提错, 设提错] = useState('')
  const [下载条, 设下载条] = useState('')
  const 更新 = useCallback((补丁) => { try { 设态?.((旧) => 更新页签(旧, id, 补丁)) } catch { /* 界面卸载后就算了 */ } }, [设态, id])

  useEffect(() => {
    if (!桥 || !id) return undefined
    let 活 = true
    const 报框 = () => {
      const el = 框.current
      if (!el) return
      const r = el.getBoundingClientRect()
      try { Promise.resolve(桥.设框(id, { x: r.left, y: r.top, w: r.width, h: r.height })).catch(() => {}) } catch { /* 壳不在就算了 */ }
    }
    ;(async () => {
      try {
        const r = await 桥.开(id, 初址.current, 初可.current)
        if (!活) return
        if (r && r.ok === false) { 更新({ 状态: '失败', 错误: r.错误 || '打不开' }); return }
        报框()
        await 桥.设可见(id, !遮挡)
      } catch (e) { if (活) 更新({ 状态: '失败', 错误: String(e?.message ?? e) }) }
    })()
    const 察 = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(报框) : null
    if (框.current && 察) 察.observe(框.current)
    window.addEventListener('resize', 报框)
    let 止听 = null
    try {
      止听 = 桥.监听((事) => {
        if (!活 || !事 || 事.id !== id) return
        if (事.类型 === '载入中') { 设载入(true); 更新({ 状态: '载入中', 错误: '' }) }
        else if (事.类型 === '就绪') { 设载入(false); 更新({ 状态: '就绪' }) }
        else if (事.类型 === '失败') { 设载入(false); 设提错(事.错误 || '打不开'); 更新({ 状态: '失败', 错误: 事.错误 || '打不开' }) }
        else if (事.类型 === '导航') {
          设可后退(!!事.可后退); 设可前进(!!事.可前进)
          const 址 = 事.地址 && 事.地址 !== 'about:blank' ? 事.地址 : ''
          if (址 !== '') { 设地址栏(址); 设提错('') }
          if (事.标题) 更新({ 标题: 事.标题, 地址: 事.地址 || 页签?.地址 || 'about:blank' })
          else if (事.地址) 更新({ 地址: 事.地址 })
        }
        else if (事.类型 === '被拒权限') 设提错('这个网页要「' + (事.权限 || '权限') + '」，没给。')
        else if (事.类型 === '下载中') 设下载条('正在下载：' + (事.名 || '文件'))
        else if (事.类型 === '下载') 设下载条((事.状态 === 'completed' ? '已下载到 工作篮/下载：' : '下载失败：') + (事.名 || '文件'))
      })
    } catch { /* 监听挂了就靠 DOM 状态 */ }
    return () => {
      活 = false
      if (typeof 止听 === 'function') 止听()
      if (察) 察.disconnect()
      window.removeEventListener('resize', 报框)
      try { Promise.resolve(桥.设可见(id, false)).catch(() => {}) } catch { /* 忽略 */ }
    }
  }, [桥, id]) // 只跟着页签 id 走；地址变化不让视图重建

  // 抽屉/弹层盖在工作台上时把原生视图藏起来（原生视图永远盖在 DOM 上面）
  useEffect(() => {
    if (!桥 || !id) return
    try { Promise.resolve(桥.设可见(id, !遮挡)).catch(() => {}) } catch { /* 忽略 */ }
  }, [桥, id, 遮挡])

  const 走 = async (动作, 址) => {
    if (!桥) return
    try {
      const r = await 桥.导航(id, 动作, 址)
      if (r && r.ok === false) 设提错(r.错误 || '走不了')
    } catch (e) { 设提错(String(e?.message ?? e)) }
  }
  const 回车提交 = (e) => {
    e?.preventDefault?.()
    const 址 = 地址栏.trim()
    if (址 === '') return
    void 走('go', 址)
  }
  // 接管开关（M3）：默认「只给我看」；点「让长命操作」才放开，点「我来」收回
  const 设可 = async (开) => {
    if (!桥 || typeof 桥.设可操作 !== 'function') return
    try {
      const r = await 桥.设可操作(id, 开)
      if (r && r.ok === false) 设提错(r.错误 || '改不了权限')
    } catch (e) { 设提错(String(e?.message ?? e)) }
  }
  const 切锁 = () => 更新({ 锁: !锁着 })

  if (!桥) {
    return (
      <div className="wb-web">
        <form className="wb-webbar" onSubmit={(e) => { e.preventDefault(); 系统打开(地址栏) }}>
          <input className="wb-addr" value={地址栏} placeholder="输入网址，比如 example.com" onChange={(e) => 设地址栏(e.target.value)} spellCheck={false} />
          <button type="submit" className="wb-webbtn wb-webbtn-t">用系统浏览器打开</button>
        </form>
        <div className="wb-webview wb-webph">
          <div className="wb-webph-t">内嵌浏览器要在桌面壳里用</div>
          <div className="wb-hint">纯网页版先在系统浏览器里看；桌面壳里能停在右侧工作台。</div>
        </div>
      </div>
    )
  }

  return (
    <div className="wb-web">
      <form className="wb-webbar" onSubmit={回车提交}>
        <button type="button" className="wb-webbtn" onClick={() => 走('back')} disabled={!可后退} title="后退"><ArrowLeft size={15} /></button>
        <button type="button" className="wb-webbtn" onClick={() => 走('forward')} disabled={!可前进} title="前进"><ArrowRight size={15} /></button>
        <button type="button" className="wb-webbtn" onClick={() => 走(载入 ? 'stop' : 'reload')} title={载入 ? '停止' : '刷新'}><RotateCw size={14} /></button>
        <input className="wb-addr" value={地址栏} placeholder="输入网址，比如 example.com" onChange={(e) => 设地址栏(e.target.value)} spellCheck={false} aria-label="网址" />
        <span className={'wb-perm' + (可操作 ? ' on' : '')}>
          {可操作 ? (
            <>
              <span className="wb-perm-t">{操作中 ? '长命操作中' : '长命可操作'}</span>
              <button type="button" className="wb-perm-btn" onClick={() => { void 设可(false) }} title="收回权限，我来接管这一页">我来</button>
            </>
          ) : (
            <button type="button" className="wb-perm-btn" onClick={() => { void 设可(true) }} title="默认只给我看；点一下放开，长命可以读、点、输入这一页">让长命操作</button>
          )}
          <button
            type="button"
            className={'wb-lockbtn' + (锁着 ? ' on' : '')}
            onClick={切锁}
            title={锁着 ? '解锁：长命操作别的页签时可以切走画面' : '锁住：长命操作别的页签时不抢走当前画面'}
            aria-label={锁着 ? '解锁当前页签' : '锁住当前页签'}
          >
            {锁着 ? <Lock size={13} /> : <LockOpen size={13} />}
          </button>
        </span>
      </form>
      {(提错 !== '' || 下载条 !== '') && (
        <div className={'wb-webnote' + (提错 !== '' ? ' wb-webnote-err' : '')}>
          {提错 !== '' ? 提错 : 下载条}
          {提错 !== '' && <a className="wb-weblink" href="#" onClick={(e) => { e.preventDefault(); 系统打开(地址栏) }}><ExternalLink size={12} /> 用系统浏览器打开</a>}
        </div>
      )}
      <div className="wb-webview" ref={框} />
    </div>
  )
}
