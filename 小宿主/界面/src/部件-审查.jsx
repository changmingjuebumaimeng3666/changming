// 审查页签（2026-12-25 · M4）：统一 diff 渲染——增删着色、旧/新行号、折叠未改块。
// 数据来自宿主 /diff：git diff（单个文件或整个仓库）或两份文本对比。
import { useCallback, useEffect, useMemo, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { 接口 } from './接口.js'
import { 解析补丁, 折行 } from './审查.js'

function 改动址(页签) {
  if (页签?.旧路径 && 页签?.新路径) {
    return '/diff?旧=' + encodeURIComponent(页签.旧路径) + '&新=' + encodeURIComponent(页签.新路径)
  }
  const 部 = []
  if (页签?.路径) 部.push('path=' + encodeURIComponent(页签.路径))
  部.push('base=' + encodeURIComponent(页签?.基准 || 'HEAD'))
  return '/diff?' + 部.join('&')
}

function 行({ 件 }) {
  const 类 = 件.型 === '加' ? 'wj-row wj-add'
    : (件.型 === '减' ? 'wj-row wj-del' : (件.型 === '标' ? 'wj-row wj-meta' : 'wj-row wj-ctx'))
  const 号 = 件.型 === '加' ? '+' : (件.型 === '减' ? '-' : (件.型 === '标' ? '\\' : ' '))
  return (
    <div className={类}>
      <span className="wj-no">{件.旧 ?? ''}</span>
      <span className="wj-no">{件.新 ?? ''}</span>
      <span className="wj-sign">{号}</span>
      <span className="wj-code">{件.文 === '' ? ' ' : 件.文}</span>
    </div>
  )
}

export function 审查看({ 页签 }) {
  const [数据, 设数据] = useState(null)
  const [忙, 设忙] = useState(false)
  const [错, 设错] = useState('')
  const [展, 设展] = useState(() => new Set())
  const [折块, 设折块] = useState(() => new Set())
  const 址串 = 改动址(页签)
  const 载 = useCallback(async () => {
    设忙(true)
    设错('')
    try {
      const r = await fetch(接口(址串))
      const d = await r.json()
      if (!d || !d.ok) {
        设数据(null)
        设错(String(d?.错误 ?? '读不到改动'))
        return
      }
      设数据(d)
    } catch (e) {
      设数据(null)
      设错(String(e?.message ?? e))
    } finally {
      设忙(false)
    }
  }, [址串])
  useEffect(() => {
    设数据(null)
    设展(new Set())
    设折块(new Set())
    void 载()
  }, [载])
  const 解析 = useMemo(() => 解析补丁(数据?.补丁 ?? ''), [数据?.补丁])
  const 换展开 = (键) => 设展((旧) => {
    const 新 = new Set(旧)
    if (新.has(键)) 新.delete(键)
    else 新.add(键)
    return 新
  })
  const 换折块 = (键) => 设折块((旧) => {
    const 新 = new Set(旧)
    if (新.has(键)) 新.delete(键)
    else 新.add(键)
    return 新
  })
  const 基准文 = 页签?.基准 === '两版' ? '两版对比' : ('基准 ' + (页签?.基准 || 'HEAD'))
  return (
    <div className="wj">
      <div className="wj-bar">
        <span className="wj-stat">
          <span className="wj-plus">＋{数据?.加 ?? 0}</span>
          <span className="wj-minus">－{数据?.减 ?? 0}</span>
        </span>
        <span className="wj-ref">{基准文}</span>
        <span className="wj-space" />
        <button type="button" className="wj-refresh" onClick={() => void 载()} disabled={忙} title="重新读改动">
          <RefreshCw size={13} /> 刷新
        </button>
      </div>
      {错 !== '' && <div className="wb-err">读不了改动：{错}</div>}
      {忙 && 数据 === null && 错 === '' && <div className="wb-hint">正在读改动……</div>}
      {数据 !== null && 解析.文件们.length === 0 && <div className="wb-hint">没有改动（{基准文}）。</div>}
      {数据?.截了 === true && <div className="wb-note">改动太长，只显示前 40 万字。</div>}
      {数据 !== null && 解析.文件们.length > 0 && (
        <div className="wj-scroll">
          {解析.文件们.map((f, fi) => (
            <div className="wj-filewrap" key={fi}>
              {解析.文件们.length > 1 && <div className="wj-file">{f.名 || ('文件 ' + (fi + 1))}</div>}
              {f.块们.length === 0 && <div className="wb-hint">这个文件的改动不能按行显示（可能是二进制或只剩模式变化）。</div>}
              {f.块们.map((块, hi) => {
                const 键 = fi + '-' + hi
                const 收 = 折块.has(键)
                const 上块 = hi > 0 ? f.块们[hi - 1] : null
                const 上末 = 上块 === null ? 0 : (上块.旧数 > 0 ? 上块.旧起 + 上块.旧数 - 1 : 上块.旧起)
                const 间 = 上块 === null ? 0 : 块.旧起 - 上末 - 1
                const 段们 = 折行(块.行们)
                return (
                  <div className="wj-hunkwrap" key={hi}>
                    {间 > 0 && <div className="wj-gap">⋯ 中间 {间} 行未改（折叠）</div>}
                    <button
                      type="button"
                      className={'wj-hunk' + (收 ? ' folded' : '')}
                      onClick={() => 换折块(键)}
                      title={收 ? '展开这一块' : '收起这一块'}
                    >
                      <span className="wj-hunk-t">{块.头}</span>
                      {块.注 !== '' && <span className="wj-hunk-c">{块.注}</span>}
                    </button>
                    {!收 && 段们.map((段, si) => {
                      if (段.型 === '折') {
                        const 折键 = 键 + '-折' + si
                        if (展.has(折键)) {
                          return <div key={si}>{段.行们.map((行件, ri) => <行 件={行件} key={ri} />)}</div>
                        }
                        return (
                          <button key={si} type="button" className="wj-fold" onClick={() => 换展开(折键)} title="展开未改的这几行">
                            ⋯ 折叠 {段.数} 行未改（点开）
                          </button>
                        )
                      }
                      return <行 件={段.行} key={si} />
                    })}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
