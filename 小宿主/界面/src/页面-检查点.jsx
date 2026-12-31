// 检查点页（2026-12-27）：看宿主给工作篮留下的文件前像，确认后才往回退。
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle, ChevronDown, ChevronRight, Loader2, Plus, RotateCcw,
  ShieldCheck, Trash2,
} from 'lucide-react'
import { 页 } from './页壳.jsx'
import { 检查点确认框, 打点框 } from './部件-检查点框.jsx'
import { 检查点明细内容 } from './部件-检查点明细.jsx'
import { 调检查点, 订检查点, 类名表, 时字, 字节字 } from './检查点数据.js'

const 类表 = ['auto', 'manual', 'safety', 'cmd']

function 显示值(v) {
  return typeof v === 'boolean' ? (v ? '开' : '关') : String(v ?? '—')
}

function 配置行们(c) {
  if (!c || typeof c !== 'object') return []
  return [
    ['单文件上限', c.单文件上限MB + ' MB'],
    ['总量上限', c.总上限MB + ' MB'],
    ['保留份数', c.保留份数 + ' 份'],
    ['保留天数', c.保留天数 + ' 天'],
    ['确认等待', c.确认等待秒 + ' 秒'],
    ['默认覆盖外部改动', 显示值(c.强制覆盖外部改动默认)],
    ['命令覆盖', 显示值(c.命令覆盖)],
    ['命令点保留', (c.命令点保留份数 ?? '—') + ' 份'],
  ]
}

/** 一条检查点：点开才读明细，不把几百个路径一次性堆进页面。 */
function 点卡({ p, 开着, 明细, 忙, 展开, 预览退 }) {
  const 名 = p.title || ((类名表[p.kind] || p.kind) + '检查点')
  return (
    <div className={'cp-row-wrap' + (开着 ? ' open' : '')}>
      <div className="cp-row" onClick={() => { 展开(p) }} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); 展开(p) } }}>
        <span className="cp-chev">{开着 ? <ChevronDown size={15} /> : <ChevronRight size={15} />}</span>
        <span className={'cp-kind ' + p.kind}>{类名表[p.kind] ?? p.kind}</span>
        <span className="cp-row-main">
          <span className="cp-row-title">{名}{p.complete === false ? <em className="cp-incomplete">不完整</em> : null}</span>
          <span className="cp-row-meta">
            {时字(p.createdAt)}
            {' · '}{p.fileCount ?? 0} 个文件{p.newCount ? `（新建 ${p.newCount}）` : ''}
            {' · '}{字节字(p.totalBytes)}
            {p.skippedCount ? ` · 跳过 ${p.skippedCount}` : ''}
            {p.trigger ? ` · ${p.trigger}` : ''}
            {p.session ? ` · ${p.session}` : ''}
          </span>
        </span>
        <button
          type="button"
          className="cp-btn cp-prevbtn"
          disabled={忙}
          onClick={(e) => { e.stopPropagation(); 预览退(p) }}
        >
          {忙 === 'preview:' + p.id ? <Loader2 size={14} className="cp-spin" /> : <RotateCcw size={14} />}
          预览退回
        </button>
      </div>
      {开着 && (
        <div className="cp-detail">
          {!明细 || 明细.loading ? (
            <div className="cp-muted"><Loader2 size={13} className="cp-spin" /> 在读这个检查点的明细…</div>
          ) : 明细.error ? (
            <div className="cp-error">{明细.error}</div>
          ) : (() => {
            const 点 = 明细.point || {}
            return (
              <>
                <div className="cp-detail-meta">
                  <span><code>{p.id}</code></span>
                  <span>seq {p.seq ?? '—'}</span>
                  {p.anchorSeq !== null && p.anchorSeq !== undefined ? <span>锚 seq {p.anchorSeq}</span> : null}
                  {p.session ? <span>会话 {p.session}</span> : null}
                  {p.complete === false && <span className="cp-incomplete">这个点没存全（被规则跳过或超过上限）</span>}
                </div>
                <检查点明细内容 点={点} />
              </>
            )
          })()}
        </div>
      )}
    </div>
  )
}

/**
 * 关键文件清单（2026-12-31）：能改、能试算。
 * 为什么要有「试算」：白名单写错的最大后果不是报错，是**默默不保护**——
 * 图样打错一个斜杠，文件就不在网里了，而界面还显示「已开」。当场数一遍才对。
 */
function 关键文件区({ 初始 = [], 通知 = null, 刷新 = null }) {
  const [们, 设们] = useState(Array.isArray(初始) ? 初始 : [])
  const [新条, 设新条] = useState('')
  const [试算表, 设试算表] = useState([])
  const [算时, 设算时] = useState('')
  const [忙, 设忙] = useState(false)
  const [错, 设错] = useState('')

  const 键 = (列表) => (Array.isArray(列表) ? 列表 : []).join('\n')

  const 跑试算 = async (列表, 静 = false) => {
    try {
      const d = await 调检查点('/checkpoints/whitelist/check', { 关键文件: 列表 })
      设试算表(Array.isArray(d?.试算) ? d.试算 : [])
      设算时(键(列表))
      if (!静) 设错('')
      return true
    } catch (e) {
      if (!静) 设错(String(e?.message ?? e))
      return false
    }
  }

  // 打开就数一遍：让人马上知道现在的清单到底管着几个文件
  useEffect(() => { void 跑试算(们, true) }, [])

  const 保存 = async () => {
    if (忙) return
    设忙(true); 设错('')
    try {
      const d = await 调检查点('/checkpoints/whitelist', { 关键文件: 们 })
      设们(Array.isArray(d?.清单) ? d.清单 : 们)
      设试算表(Array.isArray(d?.试算) ? d.试算 : [])
      设算时(键(Array.isArray(d?.清单) ? d.清单 : 们))
      通知?.('白名单存好了：' + (d?.清单?.length ?? 0) + ' 条')
      刷新?.()
    } catch (e) { 设错(String(e?.message ?? e)) } finally { 设忙(false) }
  }

  const 加一条 = () => {
    const s = 新条.trim()
    if (s === '') return
    if (!们.includes(s)) 设们([...们, s])
    设新条('')
  }

  const 数 = (p) => (算时 === 键(们) ? 试算表.find((x) => x.图样 === p) : null)
  const 认到 = (p) => {
    const x = 数(p)
    return x ? `认到 ${x.命中数} 个` : '没试算'
  }

  return (
    <div className="cp-wl">
      <div className="cp-wl-head">
        <ShieldCheck size={13} />
        <span>关键文件：命令的前后像只管这些。清单外的文件被命令改了，这儿管不着。</span>
        <span className="cp-sp" />
        <button type="button" className="cp-btn" onClick={() => 跑试算(们)} disabled={忙}>试算</button>
        <button type="button" className="cp-btn primary cp-wl-save" onClick={保存} disabled={忙}>保存</button>
      </div>
      {们.length === 0 ? (
        <div className="cp-muted">一条都没有：命令改了文件，检查点现在完全不管。</div>
      ) : (
        <div className="cp-wl-list">
          {们.map((p, i) => (
            <div className="cp-wl-row" key={i}>
              <input
                className="cp-input cp-wl-in"
                value={p}
                aria-label={'第 ' + (i + 1) + ' 条关键文件图样'}
                onChange={(e) => { const n = [...们]; n[i] = e.target.value; 设们(n) }}
              />
              <span className={'cp-wl-n' + (数(p)?.命中数 === 0 ? ' zero' : '')}>{认到(p)}</span>
              <button type="button" className="cp-x" aria-label="删掉这条图样" onClick={() => 设们(们.filter((_, j) => j !== i))}>×</button>
            </div>
          ))}
        </div>
      )}
      <div className="cp-wl-add">
        <input
          className="cp-input"
          value={新条}
          placeholder="加一条图样，例：家/记忆/人格/*.md（相对项目根，* 不跨目录，** 跨目录）"
          onChange={(e) => 设新条(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); 加一条() } }}
        />
        <button type="button" className="cp-btn" onClick={加一条} disabled={忙}>加一条</button>
      </div>
      {错 !== '' && <div className="cp-error" role="alert">{错}</div>}
    </div>
  )
}

export function 检查点页({ 会话号 = '', 通知 = null }) {
  const [状, 设状] = useState(null)
  const [列, 设列] = useState(null)
  const [错, 设错] = useState('')
  const [滤, 设滤] = useState('全部')
  const [开着表, 设开着表] = useState({})
  const [忙, 设忙] = useState('')
  const [确认, 设确认] = useState(null)
  const [要打点, 设要打点] = useState(false)

  const 读 = useCallback(async (轻声 = false) => {
    try {
      const [s, l] = await Promise.all([
        调检查点('/checkpoints/status'),
        // 2026-12-31：全部记录页要看到所有会话的检查点（会话号按天变，筛了就只剩今天的）。
        调检查点('/checkpoints/list?limit=200'),
      ])
      设状(s); 设列(l); 设错('')
    } catch (e) {
      if (!轻声) { 设错(String(e?.message ?? e)); 设列((旧) => 旧 ?? { ok: true, points: [], total: 0, bytes: 0, enabled: false }) }
    }
  }, [会话号])

  useEffect(() => { 读() }, [读])
  useEffect(() => {
    const 钟 = setInterval(() => { 读(true) }, 15000)
    const 退 = 订检查点((ev) => {
      if (ev?.类型 === '刷新' || ev?.kind === 'checkpoint') 读(true)
    })
    return () => { clearInterval(钟); 退() }
  }, [读])

  const 展开 = useCallback(async (p) => {
    if (开着表[p.id]?.open) { 设开着表((旧) => ({ ...旧, [p.id]: { ...旧[p.id], open: false } })); return }
    设开着表((旧) => ({ ...旧, [p.id]: { open: true, loading: true, point: 旧[p.id]?.point ?? null } }))
    try {
      const d = await 调检查点('/checkpoints/item?id=' + encodeURIComponent(p.id))
      设开着表((旧) => ({ ...旧, [p.id]: { open: true, loading: false, point: d.point } }))
    } catch (e) {
      设开着表((旧) => ({ ...旧, [p.id]: { open: true, loading: false, error: String(e?.message ?? e) } }))
    }
  }, [开着表])

  const 预览退 = useCallback(async (p) => {
    if (忙) return
    设忙('preview:' + p.id)
    try {
      const 预 = await 调检查点('/checkpoints/preview', { id: p.id })
      if (!预.token) {
        通知?.(预.message ?? '没有需要退回的改动')
        return
      }
      设确认({ 来源: 'ui', ...预 })
    } catch (e) {
      通知?.(String(e?.message ?? e))
    } finally { 设忙('') }
  }, [忙, 通知])

  const 手动成 = useCallback((d) => {
    const 数 = Array.isArray(d?.skipped) ? d.skipped.length : 0
    通知?.('打好了检查点' + (数 ? `，跳过 ${数} 项（敏感文件/排除目录/过大过多）` : ''))
    读(true)
  }, [通知, 读])

  const 清理 = useCallback(async () => {
    if (忙) return
    const 行吗 = typeof window !== 'undefined' && typeof window.confirm === 'function'
      ? window.confirm('清理超过份数或天数的旧检查点？最早自动点和最新退前保护点会保留。')
      : true
    if (!行吗) return
    设忙('clean')
    try {
      const d = await 调检查点('/checkpoints/cleanup', {})
      通知?.('清理完成：删了 ' + Number(d.removed ?? d.删除 ?? 0) + ' 个旧点')
      await 读(true)
    } catch (e) { 通知?.(String(e?.message ?? e)) } finally { 设忙('') }
  }, [忙, 读, 通知])

  const 点们 = Array.isArray(列?.points) ? 列.points : []
  const 分类数 = useMemo(() => {
    const 数 = { 全部: 点们.length, auto: 0, manual: 0, safety: 0, cmd: 0 }
    for (const p of 点们) if (数[p.kind] !== undefined) 数[p.kind] += 1
    return 数
  }, [点们])
  const 显示们 = 滤 === '全部' ? 点们 : 点们.filter((p) => p.kind === 滤)
  const 配 = 状?.配置 || 列?.limits || {}
  const 关键们 = Array.isArray(状?.关键文件) ? 状.关键文件 : (Array.isArray(配.关键文件) ? 配.关键文件 : [])
  const 是开 = 状 ? 状.开 !== false : 列?.enabled === true
  const 点总 = 列?.total ?? 点们.length
  const 字节总 = 状?.对象字节 ?? 列?.bytes ?? 0

  return (
    <>
      <页
        名="检查点"
        说明="宿主给工作篮里的普通文件留的前像。自动点由写文件前自动生成；要退回先预览，点确认后才动文件。"
        重取={() => { if (!忙) 读() }}
        错={错}
        表={列}
      >
        <div className="cp-headline">
          <span className={'cp-live' + (是开 ? '' : ' off')}><i />{是开 ? '自动检查点已开' : '自动检查点已关 · 仍可手动打点'}</span>
          <span className="cp-meta">
            保留近 {显示值(配.保留份数 ?? 配.保留点数 ?? '—')} 份 / {显示值(配.保留天数 ?? '—')} 天；单文件到 {显示值(配.单文件上限MB ?? 配.单文件MB ?? '—')} MB 为止；命令覆盖 {显示值(配.命令覆盖)}
          </span>
          <span className="cp-sp" />
          <button type="button" className="cp-btn cp-addbtn" onClick={() => 设要打点(true)} disabled={忙 !== ''} title="现在给工作篮或指定路径手动存一份前像（关了自动也能手动）">
            <Plus size={15} /> 手动打点
          </button>
          <button type="button" className="cp-btn cp-clearbtn" onClick={清理} disabled={忙 !== ''} title="按保留份数/天数清掉旧点，最早自动点和最新退前保护点不动">
            {忙 === 'clean' ? <Loader2 size={14} className="cp-spin" /> : <Trash2 size={14} />}
            清理旧点
          </button>
        </div>

        {!是开 && (
          <div className="cp-warnbox cp-offbox">
            <AlertTriangle size={16} />
            <span>自动检查点现在关着：宿主写文件前不会自动留前像；仍可手动打点，也可预览/退回已经存下的点。要自动安全网，把配置里的「检查点.开」设回 true 并重启宿主。</span>
          </div>
        )}

        <div className="cp-overview">
          <div className="cp-ov"><b className="num">{点总}</b><span>个检查点</span></div>
          <div className="cp-ov"><b className="num">{字节字(字节总)}</b><span>对象库占用</span></div>
          <div className="cp-ov"><b className="num">{分类数.auto ?? 0}</b><span>自动前像</span></div>
          <div className="cp-ov"><b className="num">{分类数.safety ?? 0}</b><span>退前保护</span></div>
          <div className="cp-ov"><b className="num">{分类数.cmd ?? 0}</b><span>命令改动</span></div>
        </div>

        <div className="cp-cfg">
          {配置行们(配).map(([k, v]) => <span key={k}><i>{k}</i>{v}</span>)}
        </div>
        <关键文件区
          key={关键们.join('\n')}
          初始={关键们}
          通知={通知}
          刷新={() => 读(true)}
        />
        {状?.库目录 && <div className="cp-where"><ShieldCheck size={13} /><span>对象库在 <code>{状.库目录}</code>；只收普通文件，敏感名 / 排除目录 / 符号链接不进库。</span></div>}

        <div className="cp-tabs" role="tablist" aria-label="按类型筛检查点">
          {['全部', ...类表].map((k) => (
            <button key={k} type="button" role="tab" aria-selected={滤 === k} className={'cp-tab' + (滤 === k ? ' on' : '')} onClick={() => 设滤(k)}>
              {k === '全部' ? '全部' : 类名表[k]} <span className="num">{分类数[k] ?? 0}</span>
            </button>
          ))}
          <span className="cp-sp" />
          <span className="cp-muted">全部会话的保留点{列?.total !== undefined ? ` · 共 ${列.total}` : ''}</span>
        </div>

        {显示们.length === 0 ? (
          <div className="cp-empty">
            <ShieldCheck size={22} />
            <b>{点们.length === 0 ? '还没有检查点' : '这一类里是空的'}</b>
            <span>{点们.length === 0 ? '宿主下次写文件前会自动留前像；也可以点上面的「手动打点」先存一份。' : '换个筛选项看看。'}</span>
          </div>
        ) : (
          <div className="cp-list">
            {显示们.map((p) => (
              <点卡 key={p.id} p={p} 开着={开着表[p.id]?.open === true} 明细={开着表[p.id]} 忙={忙} 展开={展开} 预览退={预览退} />
            ))}
          </div>
        )}

        <div className="cp-footnote">
          <AlertTriangle size={14} />
          <span>边界：这里只保存和恢复文件内容，不管命令的外部副作用（网络、进程、已发出的消息），也不是整机备份或 Git 替代。退回前会自动留一个退前保护点；默认不覆盖外部改过的文件，跳过项会列在预览里。手动「清理旧点」只清超过保留份数和保留天数的旧点，最早自动点和最新退前保护点不动。命令造成的改动只覆盖上面那份「关键文件」清单，清单外的文件命令改了这儿管不着；命令点只在命令跑完的那段时间里比对，不是全程盯着。</span>
        </div>
      </页>

      {确认 && <检查点确认框 key={String(确认.token || 确认.pointId || 'cp')} 初件={确认} 关={() => 设确认(null)} 通知={通知} />}
      {要打点 && <打点框 会话号={会话号} 关={() => 设要打点(false)} 成了={手动成} />}
    </>
  )
}
