import { useState, useCallback, useEffect, useRef, memo, Component } from 'react'
import { marked } from 'marked'
import {
  Send, ScrollText, Trash2, ChevronRight, ChevronDown,
  Wrench, Brain, Check, X, Loader2, MessageSquare, Database, Settings2, RefreshCw, Plus, Circle, FileText, Pencil, Archive, Undo2, Cpu, User,
  Square,
  Mic,
} from 'lucide-react'
import { 思考块, 工具块, 注入块, 心跳块, 摘要块卡 } from './部件.jsx'
import { use外观 } from './外观.js'
import { 槽位 } from './挂点.jsx'
import { 侧栏 } from './部件-侧栏.jsx'
import { 右栏 } from './部件-右栏.jsx'
import { 顶栏 } from './部件-顶栏.jsx'
import { 新版本条 } from './部件-新版本.jsx'
import { 设置 } from './部件-设置.jsx'
import { 对话 } from './部件-对话.jsx'
import { 检查点确认框 } from './部件-检查点框.jsx'
import { 排队念, 切句, 设报语音错 } from './语音门面.js'
import { use发送 } from './发送.js'
import { 内核页, 插件页, 记忆, 人格页, 提示词页, 团队页, 项目页, 技能页, 检查点页 } from './部件-页面.jsx'
import { 建SDK } from './插件SDK.js'

// 所有请求走这一个口子。将来打包成 app，只要改 index.html 里的 window.__API_BASE__，
// 不用到代码里翻。（2026-11-30）
import { 接口 } from './接口.js'

import { 渲染 } from './渲染.js'
import { 静默 } from './静默.js'
// 模型表、默认模型、界面插件清单走共享状态（2026-12-12）：App、设置页、输入框那个胶囊原来各取一遍。
import { 用数据, 取一次, 作废数据 } from './状态.js'


/**
 * 兜错边界（2026-12-01）：DSH 那边每个插件单独挂、单独兜；我们这壳以前没有兜，
 * 渲染里出一点错就整页白，连报错都看不见。这里接住，把话显示出来。
 */
/** 界面出错自动上报：写进服务端日志，不靠用户截图（2026-12-01）。 */
function 报界面错(消息, 栈) {
  try {
    fetch(接口('/ui-error'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ 消息: String(消息 ?? ""), 栈: String(栈 ?? ""), 地址: location.href }),
    }).catch(() => {})
  } catch (e) { 静默(e, 'App') }
}
class 兜错 extends Component {
  constructor(props) {
    super(props)
    this.state = { 错: null }
  }
  static getDerivedStateFromError(错) {
    return { 错 }
  }
  componentDidCatch(错, 信息) {
    try { console.error("界面出错：", 错, 信息) } catch (e) { 静默(e, 'App') }
    报界面错(错?.message ?? 错, 错?.stack ?? "")
  }
  render() {
    if (this.state.错 !== null) {
      return (
        <div className="crashcard">
          <div className="crashcard-title">界面这一块崩了，但壳还在</div>
          <div className="crashcard-desc">把下面这句发给我，我照着修：</div>
          <pre className="crashcard-code">
            {String(this.state.错?.message ?? this.state.错)}
          </pre>
          <button className="iconbtn" onClick={() => location.reload()}>重载页面</button>
        </div>
      )
    }
    return this.props.children
  }
}
/* ---------------- 小块 ---------------- */



/** 这一轮注入了什么：像 DSH 那样一段一个块，点开看正文。 */

/**
 * 念出来：按句排队，一句合成好就开口，不等整段（2026-12-01 改）。
 * 之前是把整段丢给 /speak，等它合成完才出声，长回复要等十几秒。
 */
/**
 * 念的队列（2026-12-01 改）：排进去就立刻开始合成，播的时候按顺序取。
 * 以前是「念完一句才去合成下一句」，句和句之间会空一两秒。
 */


/** 心跳那一轮的标记：一眼看出「这是它自己醒的」（2026-11-30）。 */
/** 天摘要卡：一天一条，点开才展开（2026-12-01）。 */

/** 自己的弹框：输入 / 确认都用它，样式跟页面一致。（2026-11-30） */
function 弹框({ 配置, 关 }) {
  const 有选项 = Array.isArray(配置.选项们) && 配置.选项们.length > 0
  const 字段们 = 配置.字段们 ?? (配置.输入 || 有选项 ? [{ 名: '值', 标签: 有选项 ? '或者自己写' : '', 值: 配置.值 ?? '', 多行: 配置.输入 ? 3 : 1 }] : [])
  const [值们, 设值们] = useState(() => Object.fromEntries(字段们.map((x) => [x.名, x.值 ?? ''])))
  const 改一个 = (名, v) => 设值们((旧) => ({ ...旧, [名]: v }))
  const 定 = () => { 关(); 配置.动作?.(值们) }
  const 取消 = () => { 关(); 配置.取消动作?.(值们) }
  return (
    <div className="mask" onMouseDown={(e) => { if (e.target === e.currentTarget) 取消() }}>
      <div className="modal" onKeyDown={(e) => {
        if (e.key === 'Escape') 取消()
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) 定()
      }}>
        <h3>{配置.标题}</h3>
        {配置.状态 && <div className="approvalstate"><i className="dot" />{配置.状态}</div>}
        {配置.说明 && <div className="desc">{配置.说明}</div>}
        {配置.代码 && <pre className="approvalcode">{配置.代码}</pre>}
        {Array.isArray(配置.选项们) && 配置.选项们.length > 0 && (
          <div className="choices">
            {配置.选项们.map((x, i) => (
              <button key={i} className="choice" onClick={() => { 关(); 配置.动作?.({ 文本: x }) }}>{x}</button>
            ))}
          </div>
        )}
        {字段们.map((x, i) => (
          <div key={x.名} style={{ marginBottom: i === 字段们.length - 1 ? 0 : 10 }}>
            {x.标签 && <div className="flabel">{x.标签}</div>}
            <textarea
              autoFocus={i === 0}
              className={'finput' + ((x.多行 ?? 1) > 1 ? ' tall' : '')}
              rows={x.多行 ?? 1}
              value={值们[x.名] ?? ''}
              placeholder={x.占位 ?? ''}
              onChange={(e) => 改一个(x.名, e.target.value)}
            />
          </div>
        ))}
        <div className="actions">
          <button onClick={取消}>{配置.取消 ?? '取消'}</button>
          <button className="pri" onClick={定}>{配置.确定 ?? '确定'}</button>
        </div>
      </div>
    </div>
  )
}

/* ---------------- 对话页 ---------------- */

/**
 * 右侧预览面板（2026-12-01）：点文件就在右边读，边框能拖、松手记住宽度。
 */

/** 核心根服务器：七个服务 + 最近一轮注了什么 + 阈值（只读，2026-11-30）。 */
/** 余额条：真余额 + 充值入口（2026-11-30）。 */
/** 人格面板：宪法能改，其余只读（2026-11-30）。 */
/** 可改的人格档：编辑框 + 保存（写前自动备份）。2026-12-01 */
/** 插件页：根服务在不在、可选能力开没开（2026-12-01）。 */
/* ---------------- 记忆页 ---------------- */


/* ---------------- 设置页 ---------------- */

/** 模型接口：填地址、填钥匙、测连通、设默认（2026-11-30）。 */

/* ---------------- 主界面 ---------------- */

export default function App() {
  // 界面插件：运行时按清单加载；插件版一变就整体卸载再装（2026-12-01）
  const [插件版, 设插件版] = useState(0)
  useEffect(() => {
    window.__重装插件 = () => 设插件版((n) => n + 1)
    let 活着 = true
    const 卸们 = []
    const 装 = async () => {
      const sdk = 建SDK()
      const 清单 = (await 取一次('界面插件清单', '/ui-plugin/清单.json')) ?? []
      for (const 项 of 清单.filter((x) => x.启用 !== false)) {
        if (!活着) break
        try {
          const m = await import(接口('/ui-plugin/' + 项.文件))
          if (typeof m.装 === "function") {
            const 卸 = m.装(sdk)
            if (typeof 卸 === "function") 卸们.push(卸)
          }
        } catch (e) { console.warn("插件没装上：" + 项.名, e) }
      }
    }
    装()
    return () => { 活着 = false; for (const f of 卸们) { try { f() } catch (e) { 静默(e, 'App') } } }
  }, [插件版])

  const [页, 设页] = useState('chat')
  const [条们, 设条们] = useState([])
  const [忙, 设忙] = useState(false)
  const [状态, 设状态] = useState('')
  // 模型表和默认模型走共享状态（2026-12-12）：设置页的下拉框、输入框那个胶囊原来各取一遍。
  const { 数据: 模型表 } = 用数据('模型表', '/models')
  const { 数据: 配置 } = 用数据('配置', '/config')
  const 模型们 = 模型表?.models ?? []
  const 当前模型 = 配置?.model ?? 模型表?.default ?? ''
  const [版本, 设版本] = useState('')
  const [就绪, 设就绪] = useState(false)
  const [用量, 设用量] = useState(null)
  const [会话们, 设会话们] = useState([])
  const [当前号, 设当前号] = useState('')
  const [框, 设框] = useState(null)
  // 主脑调 checkpoint_restore 时由 SSE 推醒，弹在壳根上：不在对话页也能确认。
  const [检查点询问, 设检查点询问] = useState(null)
  // 状态右栏（2026-12-24）：改成抽屉，按需打开。面板页一律不开。
  const [开状态栏, 设开状态栏] = useState(false)
  // 外观三样（侧宽、字号、字体）抽成钩子了（2026-12-05）：逻辑在 外观.js。
  const { 侧宽, 设侧宽, 拖侧栏, 字号, 设字号, 字体, 设字体 } = use外观()
  const [提醒, 设提醒] = useState(null)
  // 两拍压缩的当前状态（2026-12-25）：待压区间、摘要稿写好了没有。刷新/回合结束/手动轮询同步。
  const [压缩态, 设压缩态] = useState(null)

  // 有轮在跑时不刷历史（2026-12-10 不发飘）：账本要整轮跑完才写，
  // 这时候刷历史会把正在跑的那一轮整份顶掉——发出去的话会从界面上消失，模型却还在跑。
  // 会话列表照常刷。
  const 忙Ref = useRef(false)
  useEffect(() => { 忙Ref.current = 忙 }, [忙])

  const 刷新会话 = useCallback(async () => {
    if (!忙Ref.current) {
      try {
        const r = await fetch(接口('/history'))
        const d = await r.json()
        设条们((d.messages ?? []).map((m, i) => ({
          id: 'h' + i,
          role: m.role === 'system' ? 'sys' : (m.role === 'user' ? 'me' : 'you'),
          来源: m.来源 ?? '',
          parts: Array.isArray(m.parts) ? m.parts : [{ type: 'text', text: String(m.content ?? '') }],
          注入: Array.isArray(m.注入) ? m.注入 : null,
          // 每条带上它在账本里的 seq：鼠标放上去才能出「改 / 删」
          seq: m.seq,
          时间: m.时间 ?? 0,
          // 这一轮跑了多久（2026-12-24）：后端按「用户开口 → 长命答完」算好的。
          // 不带过来的话，前端只能用消息开始时间减用户时间，算出来是响应延迟（几秒），不是整轮时长。
          秒: m.秒 ?? 0,
          改写: m.改写 ?? null,
          seqs: Array.isArray(m.seqs) ? m.seqs : (m.seq !== undefined ? [m.seq] : []),
          流式: false,
        })))
        if (d.用量) 设用量(d.用量)
        设压缩态(d.压缩态 ?? null)
      } catch (e) { 静默(e, 'App') }
    }
    try {
      const r = await fetch(接口('/sessions'))
      const d = await r.json()
      设会话们(d.会话们 ?? [])
      设当前号(d.当前号 ?? '')
    } catch (e) { 静默(e, 'App') }
  }, [])

  useEffect(() => {
    ;(async () => {
      await 取一次('模型表', '/models')
      await 取一次('配置', '/config')
      await 刷新会话()
      // 版本戳：页面上看得见，一眼知道是不是新包
      const meta = document.querySelector('meta[name="build"]')
      设版本(meta?.getAttribute('content') ?? '')
      设就绪(true)
    })()
  }, [])

  // 换模型（2026-12-24）：走 /model/set —— 选中哪个模型，服务端就换到拥有它的那条接口
  // （地址、钥匙、适配器一起跟着走）。以前这里只改模型名，钥匙还是旧那家的。
  const 换模型 = useCallback(async (m) => {
    try {
      const r = await fetch(接口('/model/set'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ 名: m }) })
      const d = await r.json()
      if (!d.ok) throw new Error(d.错误 ?? '换不了')
    } catch (e) {
      静默(e, 'App')
    }
    // 不管成没成，都以服务端的真值为准，别让界面骗人
    await 取一次('模型表', '/models', { 强制: true })
    await 取一次('配置', '/config', { 强制: true })
    // 团队页顶上那条主脑状态条跟着换（2026-12-24）：角色表作废，下次进团队页现取。
    作废数据('角色表')
  }, [])

  const 开新会话 = useCallback(async () => {
    try {
      await fetch(接口('/new'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
      await 刷新会话()
      设页('chat')
    } catch (e) { 静默(e, 'App') }
  }, [刷新会话])

  const 切到会话 = useCallback(async (号) => {
    // 点到的就是当前会话：不发切换请求（不碰正在跑的那一轮），但照样回到对话页（2026-12-10 侧栏入口合并）
    if (号 === 当前号) { 设页('chat'); return }
    try {
      await fetch(接口('/switch'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ 号 }) })
      await 刷新会话()
      设页('chat')
    } catch (e) { 静默(e, 'App') }
  }, [当前号, 刷新会话])

  const 改名会话 = useCallback((s) => {
    设框({
      标题: '给这个会话起个名',
      说明: '留空就还用第一句话当标题。',
      输入: true,
      占位: s.标题,
      值: s.自起标题 || '',
      动作: async (入) => {
        // 弹框交出来的是个对象，别当字符串用（2026-12-01 修）
        const 新名 = String(入?.值 ?? 入 ?? '').trim()
        try {
          await fetch(接口('/rename'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ 号: s.号, 标题: 新名 }) })
          await 刷新会话()
        } catch (e) { 静默(e, 'App') }
      },
    })
  }, [刷新会话])

  const 归档会话 = useCallback(async (s, 归档) => {
    try {
      await fetch(接口('/archive'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ 号: s.号, 归档 }) })
      await 刷新会话()
    } catch (e) { 静默(e, 'App') }
  }, [刷新会话])

  const 清屏 = useCallback(() => 设条们([]), [])

  // 最近一次没接住的异常：一闪而过的东西留在这儿，不用你眼疾手快（2026-12-01）
  const [最近异常, 设最近异常] = useState("")
  useEffect(() => {
    const 记 = (e) => {
      const r = e?.reason ?? e?.error ?? e
      const 话 = String(r?.message ?? r ?? "未接住的异常")
      设最近异常(话.slice(0, 120))
    }
    window.addEventListener('error', 记)
    window.addEventListener('unhandledrejection', 记)
    return () => {
      window.removeEventListener('error', 记)
      window.removeEventListener('unhandledrejection', 记)
    }
  }, [])

  return (
    <div className="shell">
      <侧栏
        忙={忙} 版本={版本} 开新会话={开新会话}
        页={页} 设页={设页}
        会话们={会话们} 当前号={当前号} 切到会话={切到会话} 改名会话={改名会话} 归档会话={归档会话}
        拖侧栏={拖侧栏} 状态={状态} 当前模型={当前模型}
      />
      <div className="main">
        {/* 顶栏（2026-12-24 再定调）：一句话状态 + 状态抽屉开关。
            模型、沙箱、插件档不再在这儿重复——它们在输入区那一排，能点。 */}
        <顶栏 忙={忙} 状态={状态} 开状态栏={() => 设开状态栏(!开状态栏)} />
        <兜错>
        {!就绪 ? (
          <div className="page"><div className="inner"><div className="empty">正在启动……</div></div></div>
        ) : (
          <>
            {/* 对话常驻（2026-12-10 不发飘）：切页签只藏不卸载。
                草稿、显示条数、滚动位置、折叠状态都不丢，正在跑的那一轮也不会断。 */}
            <div style={{ display: 页 === 'chat' ? 'contents' : 'none' }}>
              <对话 条们={条们} 设条们={设条们} 忙={忙} 设忙={设忙} 通知状态={设状态} 用量={用量} 设用量={设用量} 提醒={提醒} 设提醒={设提醒} 清提醒={() => 设提醒(null)} 压缩态={压缩态} 设压缩态={设压缩态} 刷新={刷新会话} 设框={设框} 有框={框 !== null} 可见={页 === 'chat'} 当前号={当前号} 开检查点={() => 设页('checkpoints')} 设检查点询问={设检查点询问} />
            </div>
            {页 !== 'chat' && (页 === 'persona' ? (
          <人格页 设框={设框} />
        ) : 页 === 'plugins' ? (
          <插件页 设框={设框} />
        ) : 页 === 'kernel' ? (
          <内核页 />
        ) : 页 === 'prompts' ? (
          <提示词页 />
        ) : 页 === 'memory' ? (
          <记忆 />
        ) : 页 === 'agents' ? (
          <团队页 />
        ) : 页 === 'projects' ? (
          <项目页 />
        ) : 页 === 'skills' ? (
          <技能页 />
        ) : 页 === 'checkpoints' ? (
          <检查点页 会话号={当前号} 通知={设状态} />
        ) : (
          <设置 模型们={模型们} 当前模型={当前模型} 换模型={换模型} 清屏={清屏} 字号={字号} 设字号={设字号} 字体={字体} 设字体={设字体} />
            ))}
          </>
        )}
        </兜错>
      </div>
      {/* 状态右栏（2026-12-24 再定调）：改成抽屉，按需打开。
          面板页（项目 / 技能 / 子智能体……）一律不开——它讲的是对话的状态，
          那几页跟它没关系，却一直被它挤着。 */}
      {页 === 'chat' && 开状态栏 && <右栏 忙={忙} 状态={状态} 用量={用量} 页={页} />}
      {/* 宿主那边换了新包就提示一句（2026-12-13）：壳里的窗口不会自己刷新。 */}
      <新版本条 />
      {最近异常 !== "" && (
        <div className="lasterr" onClick={() => 设最近异常("")} title="点一下关掉">
          最近一条异常：{最近异常}
        </div>
      )}
      {框 && <弹框 配置={框} 关={() => 设框(null)} />}
      {检查点询问 && <检查点确认框 初件={检查点询问} 关={() => 设检查点询问(null)} 通知={设状态} />}
    </div>
  )
}

