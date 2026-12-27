// 检查点明细内容（2026-12-27）：管理页和对话浮层共用，只负责把条目/跳过项摊开。
import { FileText } from 'lucide-react'
import { 字节字, 文件名, 跳因 } from './检查点数据.js'

export function 检查点明细内容({ 点 = {} }) {
  const 项们 = Array.isArray(点.entries) ? 点.entries : []
  const 跳们 = Array.isArray(点.skipped) ? 点.skipped : []
  const 旧 = (x) => x?.present ? 字节字(x.size) : '不存在'
  const 前后 = (e) => e.after ? `${旧(e.before)} → ${旧(e.after)}` : `当时：${旧(e.before)}`
  if (项们.length === 0 && 跳们.length === 0) return <div className="cp-muted">这个点里没有文件明细。</div>
  return (
    <>
      {项们.length > 0 && (
        <div className="cp-entrylist">
          {项们.map((e, i) => (
            <div className="cp-entry" key={i} title={String(e.path ?? '')}>
              <div className="cp-entry-top">
                <FileText size={13} />
                <span className="cp-entry-name">{文件名(e.path)}</span>
                <span className="cp-entry-size">{前后(e)}</span>
              </div>
              <div className="cp-entry-path">{String(e.path ?? '')}</div>
            </div>
          ))}
        </div>
      )}
      {跳们.length > 0 && (
        <div className="cp-skipped">
          <div className="cp-muted">当时跳过的 {跳们.length} 项（只列前 12 条）：</div>
          {跳们.slice(0, 12).map((x, i) => (
            <div className="cp-skip-row" key={i}><code>{文件名(x.path)}</code>：{跳因(x.reason)}</div>
          ))}
        </div>
      )}
    </>
  )
}
