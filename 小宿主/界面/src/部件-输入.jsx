// 输入区（2026-12-01 从 App.jsx 拆出来）：输入框、麦克风、发送、待发附件、底部数字。
// 只管画和收事件；发消息、录音这些动作都由壳传进来。
import { useState, useEffect } from 'react'
import { Mic, Send, Square, ArrowUp, FileText } from 'lucide-react'
import { 接口 } from './接口.js'
// 沙箱档位走共享状态（2026-12-12）：插件页读的是同一份。
import { 用数据, 取一次 } from './状态.js'
import { 槽位 } from './挂点.jsx'
import { 上下文占用 } from './部件-上下文.jsx'
import { 模型切换 } from './部件-模型.jsx'
import { 静默 } from './静默.js'

/** 沙箱档位（2026-12-06）：跟 DSH 一样三档，点了立刻生效。 */
function 沙箱档位() {
  const { 数据: 档数 } = 用数据('沙箱', '/sandbox', { 保鲜: 3000 })
  const 档 = 档数 ? (档数.开 === false ? 'full' : (档数.模式 === 'read-only' ? 'read-only' : 'workspace-write')) : null
  const [开菜单, 设开菜单] = useState(false)
  const [待确认, 设待确认] = useState(null)
  const 名字 = { 'read-only': '仅可查看', 'workspace-write': '工作区内修改', full: '完全权限' }
  useEffect(() => {
    // 假浏览器里没有 fetch，别为这个崩掉整个输入区
    if (typeof globalThis.fetch !== 'function') return
    // 轮询（2026-12-08）：我这边拨开/关回沙箱，界面上那个档位标识要跟着变
    const 表 = setInterval(() => { 取一次('沙箱', '/sandbox', { 保鲜: 3000 }) }, 3000)
    return () => clearInterval(表)
  }, [])
  const 切 = async (要) => {
    设开菜单(false)
    // 切档要人点一下（2026-12-08）：换成自己的确认框；工具碰不到端口，拿不到令牌。
    设待确认(要)
  }
  const 真切 = async (要) => {
    设待确认(null)
    try {
      const t = await fetch(接口('/sandbox/token')).then((r) => (r.ok ? r.json() : null)).catch(() => null)
      if (!t?.令牌) return
      const r = await fetch(接口('/sandbox/mode'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ 模式: 要, 令牌: t.令牌 }) })
      if (r.ok) await 取一次('沙箱', '/sandbox', { 强制: true })   // 以服务端为准，插件页也跟着变
    } catch (e) { 静默(e, '部件-输入') }
  }
  const 当前 = 档 ?? 'workspace-write'
  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}>
      <span
        className="micbtn"
        title={'沙箱档位：' + (名字[当前] ?? 当前) + '（由长命自己管，不用你点）'}
        style={{ whiteSpace: 'nowrap', cursor: 'default', ...(当前 === 'full' ? { background: '#fbeee9', color: '#8f4a2c', borderColor: 'transparent' } : {}) }}
      >
        {当前 === 'full' ? '⚠' : 当前 === 'read-only' ? '◇' : '▸'} {名字[当前]}
      </span>
      {开菜单 && (
        <span style={{ position: 'absolute', bottom: 34, left: 0, background: '#fff', border: '1px solid #eee', borderRadius: 10, padding: 6, boxShadow: '0 6px 20px rgba(0,0,0,.08)', zIndex: 20, whiteSpace: 'nowrap' }}>
          {['read-only', 'workspace-write', 'full'].map((k) => (
            <button key={k} className="micbtn" style={{ display: 'block', width: '100%', textAlign: 'left', padding: '6px 10px' }} onClick={() => 切(k)}>
              {名字[k]}{当前 === k ? ' ✓' : ''}
            </button>
          ))}
        </span>
      )}
      {待确认 !== null && (
        <div
          onClick={() => 设待确认(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(20,24,22,.32)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(2px)' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: 16, width: 360, maxWidth: 'calc(100vw - 48px)', boxShadow: '0 18px 60px rgba(0,0,0,.22)', overflow: 'hidden' }}
          >
            <div style={{ padding: '20px 22px 14px' }}>
              <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: '.2px', marginBottom: 6 }}>
                切到「{名字[待确认]}」
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--dim, #8a8a8a)', lineHeight: 1.8 }}>
                {待确认 === 'full'
                  ? '这一档等于把写保护拆了：工作区外的写、删都会放行。只在非用不可时开，用完切回来。'
                  : '切完刷新一次生效；这一档下越界的写、删仍然会先问你。'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, padding: '0 22px 20px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => 设待确认(null)}
                style={{ padding: '8px 18px', borderRadius: 9, border: '1px solid #e3e3e0', background: '#fff', color: '#555', fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}
              >取消</button>
              <button
                onClick={() => 真切(待确认)}
                style={{ padding: '8px 20px', borderRadius: 9, border: 'none', background: 待确认 === 'full' ? '#8f4a2c' : '#2f6f5e', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
              >{待确认 === 'full' ? '确认切换' : '确定'}</button>
            </div>
          </div>
        </div>
      )}
    </span>
  )
}

export function 输入区({
  文件们, 设文件们, 图片们, 设图片们, 输入, 设输入, 粘贴进来, 拖进来, 在听, 停下听, 开始听,
  忙, 叫停, 发, 用量, 自动念, 设自动念, 专注 = 0, 改专注 = () => {},
}) {
  // 数字栏默认只露速度和上下文，其余点「详情」才看（2026-12-02）
  const [详, 设详] = useState(false)
  // 识别输入里的 Windows 绝对路径（2026-12-02）：会提示「已识别」，发送时自动带上
  const 路径们 = (String(输入 ?? '').match(/[A-Za-z]:\\[^\s"'<>|]+/g) ?? []).slice(0, 6)
  return (
    <>
      <div className="foot">
        {文件们.length > 0 && (
          <div className="pending">
            {文件们.map((x, i) => (
              <div key={i} className="pendfile">
                <span title={x.路径}>{x.名}</span>
                <span className="p">{x.路径}</span>
                <button onClick={() => 设文件们((旧) => 旧.filter((_, j) => j !== i))}>×</button>
              </div>
            ))}
          </div>
        )}
        {图片们.length > 0 && (
          <div className="pending">
            {图片们.map((x, i) => (
              <div key={i} className="pend">
                <img src={接口('/file?path=' + encodeURIComponent(x.路径))} alt={x.名} />
                <button onClick={() => 设图片们((旧) => 旧.filter((_, j) => j !== i))}>×</button>
              </div>
            ))}
          </div>
        )}
        {路径们.length > 0 && (
          <div className="pathchips">
            {路径们.map((x, i) => (
              <span key={i} className="pathchip" title={x}>
                <FileText size={13} /> {x.split(/[\\/]/).pop()}
              </span>
            ))}
          </div>
        )}
        <div
          className="composer"
          onDragOver={(e) => { e.preventDefault() }}
          onDrop={(e) => { e.preventDefault(); e.stopPropagation(); 拖进来(e) }}
        >
          <textarea
            value={输入}
            onPaste={粘贴进来}
            placeholder="说点什么……"
            onChange={(e) => 设输入(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!忙) 发() } }}
          />
          <div className="composerbar">
            <span className="composerleft"><模型切换 /><button
              className={'micbtn' + (在听 ? ' on' : '')}
              onClick={() => (在听 ? 停下听() : 开始听())}
              title={在听 ? '说完点一下' : '点一下开始说'}
            >
              <Mic size={16} />
            </button><沙箱档位 /></span>
            <button
              className="sendbtn"
              onClick={忙 ? 叫停 : 发}
              disabled={!忙 && 输入.trim() === '' && 图片们.length === 0 && 文件们.length === 0}
              title={忙 ? '按一下让它停' : '回车发送'}
            >
              {忙 ? <Square size={13} /> : <ArrowUp size={16} />}
            </button>
          </div>
        </div>
        <div className="statbar">
          {用量 === null ? (
            <span>（还没有这一轮的数）</span>
          ) : (
            <>
              <span>{用量.速度} tok/s</span>
              <span className="sep">·</span>
              <上下文占用 已用={用量.上下文} />
              <span className="sep">·</span>
              <button className="statmore" onClick={() => 设详(!详)} title="更多这一轮的数">
                {详 ? '收起' : '详情'}
              </button>
              {详 && (
                <>
                  <span className="sep">·</span>
                  <span>第 {用量.轮} 轮</span>
                  <span className="sep">·</span>
                  <span>提示 {用量.提示} / 输出 {用量.完成}</span>
                  <span className="sep">·</span>
                  <span className="hi">缓存命中 {用量.提示 > 0 ? ((用量.命中 ?? 0) / 用量.提示 * 100).toFixed(1) : '0.0'}%</span>
                  <span className="sep">·</span>
                  <span>{(用量.毫秒 / 1000).toFixed(1)}s</span>
                </>
              )}
            </>
          )}
        </div>
        <div className="hint">
          <button
            className={'focuschip lv' + 专注}
            onClick={() => 改专注(专注 === 0 ? 1 : 专注 === 1 ? 2 : 0)}
            title={专注 === 0 ? '收掉右栏，专心说话' : 专注 === 1 ? '连左边也收，全屏' : '恢复（Esc）'}
          >
            {专注 === 0 ? '专注' : 专注 === 1 ? '全屏' : '恢复'}
          </button>
          <button
            className={"autospeak" + (自动念 ? " on" : "")}
            onClick={() => { const 新 = !自动念; 设自动念(新); localStorage.setItem("自动念", 新 ? "开" : "关") }}
            title="说完自动念出来"
          >
            {自动念 ? "自动念：开" : "自动念：关"}
          </button>
          <span>回车发送，Shift+回车换行；文档（docx/pptx/xlsx）和文本可以直接拖进来</span>
        </div>
      </div>
    </>
  )
}










