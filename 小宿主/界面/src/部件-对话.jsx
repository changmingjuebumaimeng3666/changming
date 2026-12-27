// 对话（2026-12-01 从 App.jsx 整块搬出来）：消息流 + 预览 + 输入区。
// 它自己管自己的状态；壳只递进来「消息、忙不忙、用量、提醒」这几样。
import { Fragment, useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from 'react'
import { Mic, Send, Square, ChevronRight, FileText, Wrench, Brain, Check, X, Loader2, Pencil, Archive, Undo2, RefreshCw, Trash2, Cpu, Database, Settings2, User, Circle, Plus, MessageSquare, ScrollText } from 'lucide-react'
import { 接口 } from './接口.js'
import { 渲染 } from './渲染.js'
import { 抠交付们 } from './交付物.js'
import { 槽位 } from './挂点.jsx'
import { 用滚动跟随 } from './滚动跟随.js'
import { 思考块, 工具块, 注入块, 心跳块, 摘要块卡 } from './部件.jsx'
import { 一条, 折叠条 } from './部件-消息.jsx'
import { 审批卡, 提问卡 } from './部件-审批.jsx'
import { 检查点条, 消息检查点条, 用检查点列表 } from './部件-检查点条.jsx'
import { 输入区 } from './部件-输入.jsx'
import { 工作台 } from './部件-工作台.jsx'
import { 排队念, 切句, 设报语音错, 停播放 } from './语音门面.js'
import { use发送, 中断本轮 } from './发送.js'

import { use专注 } from './专注.js'
import { use工作台 } from './预览.js'
import { use收件 } from './收件.js'
import { 静默 } from './静默.js'

export function 对话({ 条们, 设条们, 忙, 设忙, 通知状态, 用量, 设用量, 提醒, 设提醒, 清提醒, 压缩态, 设压缩态, 刷新, 设框, 有框 = false, 可见 = true, 当前号 = '', 开检查点 = null, 设检查点询问 = null }) {
  const 检查点表 = 用检查点列表(当前号, 忙)
  // 一次只画这么多条，多的收在上面：三百多条全画一遍，打字会卡（2026-12-01）
  const [显示条数, 设显示条数] = useState(40)
  useEffect(() => { 设报语音错((m) => 通知状态(m + "（点一下页面再试）")) }, [通知状态])
  // 预览那摊抽成钩子了（2026-12-05）：状态、宽度、开哪份都归 预览.js。
  const { 工作台开, 开工作台, 关工作台, 态: 工作台态, 设态: 设工作台态, 宽度: 工作台宽, 设宽: 设工作台宽, 开预览, 开审查 } = use工作台(通知状态)
  // 本轮交付（2026-12-25 · M0）：最近一条带 present 交付物的消息；工作台空着的时候直接摆出来
  const 本轮交付们 = useMemo(() => {
    const 条列 = Array.isArray(条们) ? 条们 : []
    for (let i = 条列.length - 1; i >= 0; i -= 1) {
      const 件们 = 抠交付们(条列[i]?.parts)
      if (件们.length > 0) return 件们
    }
    return []
  }, [条们])

  const [输入, 设输入] = useState('')
  // 审批卡 / 提问卡（2026-12-25）：都住在输入框上面的弹层里，共用这一份「已答」表。
  // 点一下就下去（审批记 允许/拒绝，提问记 答了）。
  const [审批答, 设审批答] = useState({})
  const 设审批态 = useCallback((id, 态) => {
    if (!id) return
    设审批答((旧) => ({ ...旧, [id]: 态 }))
  }, [])
  const 待审们 = useMemo(() => {
    const 出 = []
    for (const 条 of 条们) {
      for (const p of (条.parts ?? [])) {
        if (p?.type !== 'approval' && p?.type !== 'ask') continue
        if (审批答[p.id]) continue   // 点过了：不上了
        出.push(p)
      }
    }
    return 出
  }, [条们, 审批答])
  const [拖, 设拖] = useState(false)
  // 收件（图/文档）也抽成钩子了（2026-12-05）：上传、真实路径、数量上限都在 收件.js。
  const { 图片们, 设图片们, 文件们, 设文件们, 收件, 粘贴进来, 拖进来, 预览附件 } = use收件(通知状态, 开预览)
  // 自动念：说完就念，不用点（2026-11-30 用户要的）；默认开，记在浏览器里
  const [自动念, 设自动念] = useState(() => localStorage.getItem('自动念') !== '关')
  // 干活档位（2026-12-23）：'work' 走任务闭环（改文件必验证），'chat' 走对话轮。默认关。
  const [干活档, 设干活档] = useState(() => localStorage.getItem('干活档') === '开')
  // 目标档（2026-12-24）：独立第三档，不跟干活档叠着开——
  // 目标模式有它自己的收工判定（逐步验收 + critic 拿任务判据审），
  // 跟干活档的「改文件必验证」不是一回事，混在一个开关里以后会互相牵制。
  const [目标档, 设目标档] = useState(() => localStorage.getItem('目标档') === '开')
  const 底 = useRef(null)
  // 滚动探针（2026-12-03）留下的空壳：2026-12-06 拆掉，别再留一条死声明
  // 计数（2026-12-03 临时诊断）：分清是「我们自己贴底」还是「浏览器/别处」在动
  const 贴次数 = useRef(0)
  const 手次数 = useRef(0)
  // 专注模式抽成钩子了（2026-12-05）：逻辑在 专注.js，这里只管拿。
  const { 专注, 改专注 } = use专注()

  // 拖文件进来（2026-12-02 重写）：跟粘贴共用一套「收件」——上传到地盘、拿回路径。
  // 以前那种「非图片就写一句不认」的做法撤了：视频、音频、压缩包都能收。
  useEffect(() => {
    const 进来 = (e) => { e.preventDefault() }
    const 放下 = (e) => {
      e.preventDefault()
      const 些 = [...(e.dataTransfer?.files ?? [])].filter(Boolean)
      if (些.length === 0) return
      void 收件(些)
    }
    window.addEventListener('dragover', 进来)
    window.addEventListener('drop', 放下)
    return () => {
      window.removeEventListener('dragover', 进来)
      window.removeEventListener('drop', 放下)
    }
  }, [])

  // 「跟不跟」搬进 滚动跟随.js 了（2026-12-25）：离底多远算跟着、什么时候停跟，
  // 那儿一处说了算，别在这儿再留一份半吊子的。

  // 滚动交给 滚动跟随.js（2026-12-03 照 DSH 重写）：这里只留几个转交的壳，
  // 老代码还在调它们（扩窗、首次定位、发送后贴底），行为统一由控制器决定。
  const { 强制贴底, 是否跟随 } = 用滚动跟随(底, 可见)
  const 取滚动盒 = useCallback((起点) => {
    let el = 起点
    while (el && el !== document.body) {
      if (el.scrollHeight > el.clientHeight + 4) return el
      el = el.parentElement
    }
    return document.scrollingElement || document.documentElement
  }, [])
  const 滚到底 = useCallback((强制) => {
    const 盒 = 底.current ? 取滚动盒(底.current) : null
    if (!盒) return
    // 关键（2026-12-03）：发送循环每来一个包都会喊一次滚到底。
    // 这里以前无条件贴底，等于每个字都把人按回底部——被拽就是它。
    // 2026-12-25 18:20：不再自己拿距离判断，改听滚动跟随的「跟随意图」——
    // 你往上滚了就算走开了，内容再变高也不碰你的视口；
    // 滑回底部才恢复跟随（那边管阈值，这里只管听不听它的）。
    if (强制 === true) { 强制贴底(盒); return }
    if (!是否跟随()) return
    强制贴底(盒)
  }, [取滚动盒, 强制贴底, 是否跟随])
  const 记滚动 = useCallback(() => {}, [])

  /**
   * 首次挂载、以及第一次拿到历史时，直接落到底——不要「先画在顶上再滑下来」。
   * 用 useLayoutEffect：在浏览器绘制之前就把位置定好，看不见那一下闪（2026-12-02）。
   */
  const 首次定位 = useRef(false)
  // 第一次定位好之前不显示内容（2026-12-02）：这样绝不会让你看见「从顶上滑下来」那一下
  const [就绪, 设就绪] = useState(false)
  // 兜底：真是一条消息都没有的会话，也不能一直藏着（2026-12-02）
  useEffect(() => {
    const t = setTimeout(() => 设就绪(true), 900)
    return () => clearTimeout(t)
  }, [])

  // （开机补贴的 7 个定时器已删：2026-12-03 换成上面的 ResizeObserver）
  useLayoutEffect(() => {
    const 盒 = (底.current ? 取滚动盒(底.current) : null)
    if (!盒) return
    if (条们.length === 0) return
    if (首次定位.current) return
    首次定位.current = true
    盒.scrollTop = 盒.scrollHeight
    设就绪(true)
  }, [条们.length])

  /**
   * 窗口化（2026-12-02 用户要的「虚拟化」）：
   * 只挂最近 40 条，往上滚到顶再多放 40 条，放之前记高度、放完补回滚动位置，
   * 看着就像「翻上去了」，而不是被弹回顶上。
   */
  const 扩窗 = useCallback(() => {
    if (条们.length <= 显示条数) return
    const 盒 = (底.current ? 取滚动盒(底.current) : null)
    const 旧高 = 盒?.scrollHeight ?? 0
    const 旧顶 = 盒?.scrollTop ?? 0
    设显示条数((n) => n + 40)
    requestAnimationFrame(() => {
      const 新盒 = (底.current ? 取滚动盒(底.current) : null)
      if (!新盒) return
      新盒.scrollTop = 新盒.scrollHeight - 旧高 + 旧顶
    })
  }, [条们.length, 显示条数])

  const 滚动时 = useCallback(() => {
    const 盒 = (底.current ? 取滚动盒(底.current) : null)
    if (!盒) return
    if (盒.scrollTop < 120) 扩窗()
    记滚动()
  }, [扩窗, 记滚动])

  // 按 id 定位（2026-12-10 不发飘）：以前认「数组最后一条」，
  // 一轮进行中消息列表被换过的话，最后一条可能已经是别的消息，话就写错地方。
  // 找不到就什么都不改——宁可不动，也不写错地方。
  const 改末条 = useCallback((id, 改法) => {
    设条们((旧) => {
      if (旧.length === 0) return 旧
      const 位 = 旧.findIndex((x) => x.id === id)
      if (位 < 0) return 旧
      const 新 = 旧.slice()
      const 末 = { ...新[位], parts: 新[位].parts.slice() }
      改法(末)
      新[位] = 末
      return 新
    })
  }, [设条们])
  // 藏起来再回来（2026-12-10 不发飘）：display:none 时滚动位置算不出来。
  // 2026-12-25：交给 滚动跟随.js 管——它记着刚才是「跟着」还是「走开了」：
  // 跟着就重新贴底；走开了就留在原来那位置（别再一把把人拽到底）。

  useEffect(() => { 滚到底() }, [条们, 滚到底])

  const 删条 = useCallback((条) => {
    const 数 = (条.seqs ?? [条.seq]).length
    设框({
      标题: '删掉这条？',
      说明: `会从这一轮起不再带上它（${数} 个片段，含它的思考和工具结果）。账本不动，回放还在。`,
      确定: '删',
      动作: async () => {
        try {
          await fetch(接口('/drop'), {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ seq: 条.seq, seqs: 条.seqs ?? [条.seq] }),
          })
          await 刷新()
        } catch (e) { 设框({ 标题: '删不掉', 说明: e.message }) }
      },
    })
  }, [刷新, 设框])

  const 改条 = useCallback((条) => {
    const 正文 = (条.parts ?? []).filter((p) => p.type === 'text').map((p) => p.text).join('')
    const 思考 = (条.parts ?? []).filter((p) => p.type === 'think').map((p) => p.text).join('')
    const 字段们 = [{ 名: '文本', 标签: '正文', 值: 正文, 多行: 6 }]
    if (条.role === 'you') 字段们.push({ 名: '思考', 标签: '思考（毒通常在这儿）', 值: 思考, 多行: 8 })
    设框({
      标题: 条.role === 'me' ? '改你说的这句' : '改我说的这句',
      说明: 'Ctrl+回车 确定。改过的会标「改过」，以后分得清哪句是原话。',
      字段们,
      确定: '保存',
      动作: async (值) => {
        try {
          const r = await fetch(接口('/edit'), {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ seq: 条.seq, 文本: String(值.文本 ?? ''), ...(条.role === 'you' ? { 思考: String(值.思考 ?? '') } : {}) }),
          })
          const d = await r.json()
          if (!d.ok) { 设框({ 标题: '没改成', 说明: d.错误 ?? '' }); return }
          await 刷新()
        } catch (e) { 设框({ 标题: '没改成', 说明: e.message }) }
      },
    })
  }, [刷新, 设框])

  // 叫停：这一轮松手（2026-12-01）
  // 2026-12-11 改：先当场断掉前端这条连接（页面立刻不转圈），再让服务端松手。
  const 叫停 = useCallback(async () => {
    中断本轮()
    通知状态('叫停了，这一轮停在这儿')
    try {
      await fetch(接口('/stop'), { method: 'POST' })
    } catch (e) {
      通知状态('叫停没发出去：' + (e?.message ?? e))
    }
  }, [通知状态])

  // Esc 停（2026-12-13 M5）：没弹框、不在专注模式时，Esc = 叫停
  useEffect(() => {
    const 按 = (e) => {
      if (e.key !== 'Escape') return
      if (专注 >= 1) return   // 专注模式自己的 Esc 管退出
      if (有框) return        // 弹框自己的 Esc 管关
      if (忙) 叫停()
    }
    window.addEventListener('keydown', 按)
    return () => window.removeEventListener('keydown', 按)
  }, [忙, 有框, 专注, 叫停])

  // 耳朵：按住说话，松手转成字塞进输入框（2026-12-01）
  const [在听, 设在听] = useState(false)
  const 录音器 = useRef(null)
  const 录块们 = useRef([])

  const 开始听 = useCallback(async () => {
    try {
      // 开口即打断：正在念的先闭嘴
      停播放()
      const 流 = await navigator.mediaDevices.getUserMedia({ audio: true })
      const 机 = new MediaRecorder(流, { mimeType: "audio/webm" })
      录块们.current = []
      机.ondataavailable = (e) => { if (e.data && e.data.size > 0) 录块们.current.push(e.data) }
      机.onstop = async () => {
        流.getTracks().forEach((t2) => t2.stop())
        const 音 = new Blob(录块们.current, { type: "audio/webm" })
        if (音.size < 1000) { 通知状态("没录到什么"); return }
        通知状态("在听")
        try {
          const r = await fetch(接口('/listen'), { method: 'POST', headers: { 'content-type': 'audio/webm' }, body: 音 })
          const d = await r.json()
          if (!d.ok) { 通知状态("没听清：" + (d.错误 ?? "")); return }
          const 文 = String(d.文本 ?? "").trim()
          if (文 === "") { 通知状态("没听出字"); return }
          设输入((旧) => (旧.trim() === "" ? 文 : 旧 + 文))
          通知状态("")
        } catch (e) { 通知状态("转写失败：" + e.message) }
      }
      录音器.current = 机
      机.start()
      设在听(true)
      通知状态("在听，说完再点一下")
    } catch (e) {
      通知状态("开不了麦克风：" + e.message)
    }
  }, [通知状态, 设输入])

  const 停下听 = useCallback(() => {
    try { 录音器.current?.stop() } catch (e) { 静默(e, '部件-对话') }
    录音器.current = null
    设在听(false)
  }, [])

  const 发 = use发送({
    改末条, 滚到底,
    条们, 设条们, 忙, 设忙, 输入, 设输入, 图片们, 设图片们, 文件们, 设文件们,
    通知状态, 刷新, 自动念, 排队念, 切句, 设用量, 设框, 设提醒, 设压缩态, 干活档, 目标档, 设检查点询问,
  })
  // 重发（2026-12-13 M5）：错误卡、起手句要「原样再发一次」，走一个稳定壳指向最新的 发，
  // 否则把会变的 发 直接传下去，消息列表的 memo 就废了。
  const 发Ref = useRef(发)
  useEffect(() => { 发Ref.current = 发 }, [发])
  const 重发 = useCallback((文) => { 发Ref.current(文) }, [])
  // 手动收也走两拍（2026-12-27）：挂账 → 摘要机候选 → 主脑审稿 → 定稿；盯到收手结束再刷待压状态。
  const [收着, 设收着] = useState(false)
  const 收一段 = useCallback(async () => {
    if (收着) return
    设收着(true)
    try {
      const r = await fetch(接口('/compact'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
      const d = await r.json()
      if (!d.ok) { window.alert(d.错误 ?? '没收到'); return }
      if (d.开始 === false) { window.alert(d.说明 ?? '现在收不了'); await 刷新(); return }
      清提醒()
      let 收完 = false
      for (let i = 0; i < 120; i += 1) {
        await new Promise((ok) => setTimeout(ok, i === 0 ? 200 : 500))
        try {
          const s = await fetch(接口('/compact/status'))
          const st = await s.json()
          if (设压缩态) 设压缩态(st?.压缩态 ?? null)
          if (st?.在收 === false) { 收完 = true; break }
        } catch (e) { 静默(e, '对话') }
      }
      await 刷新()
      if (!收完) 通知状态?.('收段还在跑，稍后刷新看结果')
    } catch (e) { window.alert('收不动：' + e.message) } finally { 设收着(false) }
  }, [收着, 清提醒, 刷新, 设压缩态, 通知状态])

  return (
    <>
      <检查点条 表={检查点表} 去检查点={开检查点} 会话号={当前号} 通知={通知状态} />
      {压缩态 && (
        <div className="compactbar">
          <span>
            {(() => {
              const 段 = `seq ${压缩态.起}–${压缩态.止}（${压缩态.条数} 条，约 ${压缩态.token >= 1000 ? Math.round((压缩态.token || 0) / 1000) + 'k' : (压缩态.token || 0)} token）`
              if (压缩态.阶段 === '弃稿终态') return `待压 ${段}：主脑两次弃稿，原文保留，需要人工处理。`
              if (压缩态.阶段 === '已定稿' || 压缩态.摘要稿) {
                const 定稿谁 = 压缩态.写者 === '主脑'
                  ? '主脑改稿'
                  : (压缩态.审者 === '兜底' ? '主脑审稿无效，摘要机转述兜底' : '摘要机写稿、主脑已收')
                return `待压 ${段}：${定稿谁}（${压缩态.稿字} 字），下一轮开头过账替换。`
              }
              if (压缩态.阶段 === '待主脑审') return `待压 ${段}：摘要机候选已写（${压缩态.稿字} 字），等主脑审。`
              return `待压 ${段}：等着摘要机写候选。`
            })()}
          </span>
        </div>
      )}
      {提醒 && (
        <div className="nudge">
          <span>表层估到 {(提醒.估 / 10000).toFixed(1)} 万 token，过了软线（{(提醒.软线 / 10000).toFixed(0)} 万）。硬线在 {(提醒.硬线 / 10000).toFixed(0)} 万。</span>
          <button
            className="nudgeb"
            disabled={收着}
            onClick={收一段}
          >
            {收着 ? '收着…' : '收一段'}
          </button>
        </div>
      )}
      <div className="workspace">
      {/* 「文件」按钮跟着消息列走（2026-12-25 18:30）：挪进 .workspace，
          它的定位就跟着工作区走——右栏打开时也不会飘到右栏上面去。 */}
      {工作台开 ? null : (
        <button className="panelbtn" onClick={开工作台} title="打开右侧工作台">
          文件
        </button>
      )}
      <div className="stream" onScroll={滚动时} style={{ visibility: 就绪 ? 'visible' : 'hidden' }}>
        <div className="msgcol">
          {条们.length === 0 && !忙 && (
            <div className="starts">
              <div className="starts-hi">今天还没说话，想聊点什么？</div>
              <div className="starts-row">
                {['今天想弄点什么？', '把最近在忙的事理一理', '帮我记一件小事'].map((句) => (
                  <button key={句} className="startchip" onClick={() => 发(句)}>{句}</button>
                ))}
              </div>
            </div>
          )}
          {条们.length === 0 && 忙 && (
            <div className="row">
              <div className="who">长命</div>
              <div className="bubble you"><div className="md" dangerouslySetInnerHTML={渲染('（在想……）')} /></div>
            </div>
          )}
          {条们.length > 显示条数 && (
            <div style={{ textAlign: "center", padding: "8px 0" }}>
              <button className="iconbtn" onClick={扩窗}>
                还有 {条们.length - 显示条数} 条更早的（往上滚也行）
              </button>
            </div>
          )}
          {条们.slice(-显示条数).map((条, i, 列) => {
            // 最近六条永远展开；再往前的长条折成一行，点开才渲染（2026-12-02 照 DSH）
            const 旧 = i < 列.length - 6
            const 长 = (条.parts ?? []).length >= 4 || (条.parts ?? []).some((p) => p.type === 'text' && String(p.text ?? '').length > 400)
            return (
              <Fragment key={条.id}>
                {旧 && 长
                  ? <折叠条 条={条} 删={删条} 改={改条} 开预览={开预览} 开审查={开审查} 重发={重发} />
                  : <一条 条={条} 删={删条} 改={改条} 开预览={开预览} 开审查={开审查} 重发={重发} />}
                {条.role === 'me' && 条.seq !== undefined && <消息检查点条 表={检查点表} 锚seq={条.seq} 去检查点={开检查点} 会话号={当前号} 通知={通知状态} />}
              </Fragment>
            )
          })}
          <div ref={底} />
        </div>
      </div>
      {专注 < 1 && 工作台开 && (
        <工作台 态={工作台态} 设态={设工作台态} 宽={工作台宽} 设宽={设工作台宽} 开预览={开预览} 开审查={开审查} 交付们={本轮交付们} 关={关工作台} />
      )}
      </div>
      {拖 && <div className="dropmask">松手就放进来</div>}
      {/* 输入区外面套一层（2026-12-25 18:30）：审批弹层盖在这一层上，
          把输入框完全盖住——主流做法，审批没点头之前不让话往下写。 */}
      <div className="inputdock">
        {待审们.length > 0 && (
          <div className="appovl">
            <div className="appovlin">
              {待审们.map((p) => (p.type === 'ask'
                ? <提问卡 key={String(p.id)} 件={p} 设答={设审批态} 通知={通知状态} />
                : <审批卡 key={String(p.id)} 件={p} 设答={设审批态} 通知={通知状态} />
              ))}
            </div>
          </div>
        )}
        <输入区
          文件们={文件们} 设文件们={设文件们} 图片们={图片们} 设图片们={设图片们}
          输入={输入} 设输入={设输入} 粘贴进来={粘贴进来} 拖进来={拖进来} 预览附件={预览附件} 专注={专注} 改专注={改专注}
          在听={在听} 停下听={停下听} 开始听={开始听}
          忙={忙} 叫停={叫停} 发={发} 用量={用量}
          自动念={自动念} 设自动念={设自动念}
          干活档={干活档} 设干活档={设干活档}
          目标档={目标档} 设目标档={设目标档}
         />
      </div>
    </>
  )
}




