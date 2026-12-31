// 检查点确认框（2026-12-27）：退回文件前，把要动哪些文件摊开让人点头。
// 两种来源共用：主脑调 restore 工具时的 checkpoint询问；页面点「退回」后的预览令牌。
import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, FileText, RotateCcw, ShieldCheck, X } from 'lucide-react'
import { 调检查点, 发检查点事件, 字节字, 文件名, 类名表, 动作表, 跳因 } from './检查点数据.js'
import { 静默 } from './静默.js'

function 数动作(actions) {
  const c = { restore: 0, delete: 0, noop: 0 }
  for (const a of actions) if (c[a.action] !== undefined) c[a.action] += 1
  return c
}

export function 检查点确认框({ 初件, 关, 通知 }) {
  const [件, 设件] = useState(初件)
  const [忙, 设忙] = useState(false)
  const [错, 设错] = useState('')
  const [结果, 设结果] = useState(null)

  useEffect(() => { 设件(初件); 设结果(null); 设错('') }, [初件])
  useEffect(() => {
    const 按 = (e) => { if (e.key === 'Escape' && !忙) { try { 关?.() } catch (e2) { 静默(e2, '检查点框') } } }
    window.addEventListener('keydown', 按)
    return () => window.removeEventListener('keydown', 按)
  }, [忙, 关])

  const 是工具 = 件?.来源 === 'tool'
  const 令牌 = String(件?.令牌 ?? 件?.token ?? '')
  const 过期 = 件?.过期 === true || 令牌 === ''
  const 动作们 = useMemo(() => (Array.isArray(件?.actions) ? 件.actions : []), [件])
  const 计数 = 件?.counts && typeof 件.counts === 'object' ? 件.counts : 数动作(动作们)
  const 跳过们 = Array.isArray(件?.skipped) ? 件.skipped : []
  const 被外改 = 件?.externalChanged === true || 件?.强制外部覆盖 === true
  const 还能强制 = 跳过们.some((x) => x?.reason === 'external_changed')
  const 已强制 = 件?.强制外部覆盖 === true
  const 有改 = Number(计数?.restore || 0) + Number(计数?.delete || 0) > 0
  const 点类 = 件?.点类 ?? 件?.kind
  const 名 = 件?.point?.title || (点类 ? (类名表[点类] || 点类) + '检查点' : '检查点')

  const 同意 = async () => {
    if (忙 || 过期 || 结果) return
    设忙(true); 设错('')
    try {
      if (是工具) {
        await 调检查点('/checkpoints/decide', { token: 令牌, agree: true })
        发检查点事件({ 类型: '刷新' })
        通知?.('已同意退回，长命正在处理')
        关?.()
      } else {
        // 2026-12-31：退回可能只成一部分——让顶层 ok:false 也把 result 带回来，
        // 下面按 结果.ok 决定红绿并逐条列失败项，而不是抛成一句「接口失败」丢掉明细。
        const d = await 调检查点('/checkpoints/restore', { token: 令牌, forceExternal: 已强制 }, { 允许失败: true })
        设结果(d.result ?? { ok: d.ok !== false, message: String(d.error ?? '检查点已退回') })
        发检查点事件({ 类型: '刷新' })
        通知?.(d.result?.message ?? d.error ?? '检查点已退回')
      }
    } catch (e) {
      设错(String(e?.message ?? e))
    } finally { 设忙(false) }
  }

  const 拒绝 = async () => {
    if (忙) return
    设错('')
    if (是工具 && !过期 && !结果) {
      设忙(true)
      try { await 调检查点('/checkpoints/decide', { token: 令牌, agree: false }) } catch (e) { 静默(e, '检查点框') }
      finally { 设忙(false) }
    }
    关?.()
  }

  const 强制重看 = async () => {
    if (忙 || 是工具) return
    设忙(true); 设错('')
    try {
      const 预 = await 调检查点('/checkpoints/preview', { id: 件?.pointId ?? 件?.point?.id, forceExternal: true })
      if (预?.token) 设件({ 来源: 'ui', ...预, 强制外部覆盖: true })
      else 设错(预?.message ?? '没有需要退回的改动')
    } catch (e) { 设错(String(e?.message ?? e)) } finally { 设忙(false) }
  }

  return (
    <div className="cp-mask" role="presentation">
      <div className="cp-dialog" role="dialog" aria-modal="true" aria-label="检查点退回确认">
        <div className="cp-dialog-head">
          <span className="cp-dialog-k"><RotateCcw size={15} />{是工具 ? '长命想退回检查点' : '确认退回检查点'}</span>
          <button type="button" className="cp-x" onClick={拒绝} disabled={忙} aria-label="关闭"><X size={16} /></button>
        </div>
        <div className="cp-dialog-title">{名}</div>
        <div className="cp-sem">{件?.semantics || (点类 === 'auto' ? '撤销这一轮及之后由文件工具产生的改动' : 点类 === 'safety' ? '回到退回前保护时的内容' : '把下面这些文件恢复为打点时的内容；当时不存在、后来新建的也会删掉')}</div>

        {件?.过期 ? (
          <div className="cp-expired"><AlertTriangle size={16} /><span>这次确认已经过期，或者主脑那边不等了。文件一点没动；需要退回请重新预览。</span></div>
        ) : 结果 ? (
          <div className={'cp-result ' + (结果.ok ? 'ok' : 'err')}>
            {结果.ok ? <CheckCircle2 size={19} /> : <AlertTriangle size={19} />}
            <div>
              <div>{结果.message || (结果.ok ? '文件已退回' : '退回没有全部完成')}</div>
              {结果.ok && <div className="cp-meta">恢复 {结果.restored ?? 0} 个 · 删除 {结果.deleted ?? 0} 个 · 未变 {结果.unchanged ?? 结果.noop ?? 0} 个</div>}
              {结果.safetyId && <div className="cp-meta">退前自保点 <code>{结果.safetyId}</code> — 反悔时可以退回它。</div>}
              {Array.isArray(结果.failures) && 结果.failures.length > 0 && (
                <ul className="cp-ul cp-fail">{结果.failures.map((f, i) => <li key={i}><code>{文件名(f.path)}</code>：{f.error}</li>)}</ul>
              )}
              {Array.isArray(结果.warnings) && 结果.warnings.length > 0 && (
                <ul className="cp-ul cp-warn">{结果.warnings.map((w, i) => <li key={i}>{w}</li>)}</ul>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="cp-counts">
              <span className="cp-pill restore">恢复 {计数.restore ?? 0}</span>
              <span className="cp-pill delete">删除 {计数.delete ?? 0}</span>
              <span className="cp-pill noop">不变 {计数.noop ?? 0}</span>
              {件?.强制外部覆盖 === true && <span className="cp-pill danger">强制覆盖外部改动</span>}
            </div>

            {被外改 && !已强制 && (
              <div className="cp-warnbox"><AlertTriangle size={16} /><span>有文件在检查点之后又被外部改过。默认不覆盖，先看下面的跳过项。</span></div>
            )}

            <div className="cp-files">
              {动作们.length === 0 ? <div className="cp-muted">没有可列出的文件动作。</div> : 动作们.map((a, i) => (
                <div className="cp-file" key={String(a.path ?? i)} title={String(a.path ?? '')}>
                  <FileText size={14} />
                  <span className="cp-file-name">{文件名(a.path)}</span>
                  <span className="cp-file-dir">{String(a.path ?? '')}</span>
                  <span className={'cp-act ' + String(a.action)}>{动作表[a.action] ?? a.action}</span>
                  {a.externalChanged === true && <span className="cp-flag">外部有改动</span>}
                </div>
              ))}
            </div>

            {跳过们.length > 0 && (
              <div className="cp-skipped">
                <div className="cp-muted">没放进这次退回的 {跳过们.length} 项：</div>
                {跳过们.slice(0, 8).map((s, i) => (
                  <div className="cp-skip-row" key={i}><code>{文件名(s.path)}</code>：{跳因(s.reason)}</div>
                ))}
                {跳过们.length > 8 && <div className="cp-muted">……另有 {跳过们.length - 8} 项，详见宿主审计。</div>}
              </div>
            )}

            {!是工具 && 还能强制 && !已强制 && (
              <button type="button" className="cp-forcebtn" onClick={强制重看} disabled={忙}>
                仍要覆盖外部改动并重新预览
              </button>
            )}

            <div className="cp-note">
              <ShieldCheck size={14} />
              <span>退回前会先留一个退前保护点。这里只恢复或删除文件内容，不撤销命令的外部副作用，也不替代 Git 或备份。</span>
            </div>
          </>
        )}

        {错 !== '' && <div className="cp-error" role="alert">{错}</div>}

        <div className="cp-actions">
          {结果 ? (
            <button type="button" className="cp-btn primary" onClick={() => { 关?.() }}>关闭</button>
          ) : (
            <>
              <button type="button" className="cp-btn" onClick={拒绝} disabled={忙}>{是工具 ? '不同意' : '取消'}</button>
              {!过期 && (
                <button type="button" className="cp-btn primary" onClick={同意} disabled={忙 || !有改}>
                  {忙 ? '正在处理…' : (是工具 ? '同意退回' : (被外改 && 已强制 ? '强制退回' : '确认退回'))}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/** 手动打点框：名称可留空；路径至少写一个，免得不知不觉扫了整个工作篮。 */
export function 打点框({ 会话号 = '', 锚seq = null, 关, 成了 }) {
  const [名, 设名] = useState('')
  const [路们, 设路们] = useState('')
  const [忙, 设忙] = useState(false)
  const [错, 设错] = useState('')
  useEffect(() => {
    const 按 = (e) => { if (e.key === 'Escape' && !忙) 关?.() }
    window.addEventListener('keydown', 按)
    return () => window.removeEventListener('keydown', 按)
  }, [忙, 关])
  const 交 = async (e) => {
    e?.preventDefault?.()
    if (忙) return
    设忙(true); 设错('')
    try {
      const paths = String(路们 ?? '').split(/[\r\n,，;；]+/).map((x) => x.trim()).filter(Boolean)
      if (paths.length === 0) throw new Error('至少要写一个要保护的文件或目录路径')
      const d = await 调检查点('/checkpoints/create', {
        name: 名.trim(), paths, session: 会话号,
        ...(锚seq === null || 锚seq === undefined ? {} : { anchorSeq: 锚seq }),
      })
      发检查点事件({ 类型: '刷新' })
      成了?.(d)
      关?.()
    } catch (err) { 设错(String(err?.message ?? err)) } finally { 设忙(false) }
  }
  return (
    <div className="cp-mask" role="presentation">
      <form className="cp-dialog cp-create" onSubmit={交} role="dialog" aria-modal="true" aria-label="手动打检查点">
        <div className="cp-dialog-head">
          <span className="cp-dialog-k"><ShieldCheck size={15} />手动打一个检查点</span>
          <button type="button" className="cp-x" onClick={() => { if (!忙) 关?.() }} aria-label="关闭"><X size={16} /></button>
        </div>
        <label className="cp-label" htmlFor="cp-create-name">名字（可不填）</label>
        <input id="cp-create-name" className="cp-input" autoFocus value={名} onChange={(e) => 设名(e.target.value)} placeholder="比如：改文档之前" maxLength={120} />
        <label className="cp-label" htmlFor="cp-create-paths">要保护哪些路径（至少一个）</label>
        <textarea id="cp-create-paths" className="cp-textarea" value={路们} onChange={(e) => 设路们(e.target.value)} placeholder={'每行一个文件或目录，比如：\nE:\\长命\\工作篮\\某目录'} rows={4} />
        <div className="cp-note"><ShieldCheck size={14} /><span>只存普通文件的内容前像；敏感文件、排除目录、过大或过多的内容会跳过并列出来。不管 Git、不动别处。</span></div>
        {错 !== '' && <div className="cp-error" role="alert">{错}</div>}
        <div className="cp-actions">
          <button type="button" className="cp-btn" onClick={() => { if (!忙) 关?.() }} disabled={忙}>取消</button>
          <button type="submit" className="cp-btn primary" disabled={忙}>{忙 ? '正在存…' : '打点'}</button>
        </div>
      </form>
    </div>
  )
}
