// 输入区（2026-12-01 从 App.jsx 拆出来）：输入框、麦克风、发送、待发附件、底部数字。
// 只管画和收事件；发消息、录音这些动作都由壳传进来。
import { useState, useEffect } from 'react'
import { Mic, Send, Square, ArrowUp, FileText } from 'lucide-react'
import { 接口 } from './接口.js'
// 沙箱档位走共享状态（2026-12-12）：插件页读的是同一份。
import { 用数据, 取一次 } from './状态.js'
import { 槽位 } from './挂点.jsx'
import { 上下文占用 } from './部件-上下文.jsx'
import { 后台任务条 } from './部件-任务.jsx'
import { 模型切换 } from './部件-模型.jsx'
import { 静默 } from './静默.js'

/**
 * 插件档位（2026-12-13）：外来代码现在跑在哪一档。
 * 跟沙箱档位不是一回事——沙箱管「命令能写哪儿」，这个管「外来代码整段关在哪」，
 * 所以另起一个只读控件，不跟沙箱开关混在一起。
 */
function 插件档位() {
  const { 数据 } = 用数据('插件档位', '/plugin-tier', { 保鲜: 3000 })
  useEffect(() => {
    if (typeof globalThis.fetch !== 'function') return
    const 表 = setInterval(() => { 取一次('插件档位', '/plugin-tier', { 保鲜: 3000 }) }, 3000)
    return () => clearInterval(表)
  }, [])
  const 首启 = 数据?.首启 ?? null
  const 档 = 数据?.档位 ?? null
  if (档 === null && 首启?.搬家 !== true) return null
  const 名 = String(档?.档位 ?? '未知')
  const 弱 = 名 === '放行' || 名 === '混合'
  const 搬 = 首启?.搬家 === true
  return (
    <span
      className={'plugintag' + (弱 ? ' plain' : '')}
      title={'插件档位：' + 名 + (档?.原因 ? '（' + 档?.原因 + '）' : '') + '。外来代码整段关在哪一档。'}
    >
      {搬 ? '路径已重设' : ('插件 ' + 名)}
    </span>
  )
}

/** 沙箱档位（2026-12-06）：跟 DSH 一样三档，点了立刻生效。 */
function 沙箱档位() {
  const { 数据: 档数 } = 用数据('沙箱', '/sandbox', { 保鲜: 3000 })
  const 档 = 档数 ? (档数.开 === false ? 'full' : (档数.模式 === 'read-only' ? 'read-only' : 'workspace-write')) : null
  const [开菜单, 设开菜单] = useState(false)
  const [待确认, 设待确认] = useState(null)
  const 名字 = { 'read-only': '仅可查看', 'workspace-write': '工作区内修改', full: '完全权限' }
  // 三档各是什么、能写到哪儿：开源出去以后，别人拿到手得自己看得懂、自己能选。
  const 说明 = {
    'read-only': '命令只能读。写、删一律拒绝——工作区和长命自己的目录都不给写。',
    'workspace-write': '命令能写工作区，还能写长命自己的几个目录（家、日志、临时、小宿主）。别处一律拒绝。',
    full: '写保护全拆：工作区以外的写、删也放行。只在非用不可时开，用完切回来。',
  }
  useEffect(() => {
    // 假浏览器里没有 fetch，别为这个崩掉整个输入区
    if (typeof globalThis.fetch !== 'function') return
    // 轮询（2026-12-08）：我这边拨开/关回沙箱，界面上那个档位标识要跟着变
    const 表 = setInterval(() => { 取一次('沙箱', '/sandbox', { 保鲜: 3000 }) }, 3000)
    return () => clearInterval(表)
  }, [])
  // 点菜单外面就收起（2026-12-13）：菜单开了不走开，那颗标签还压在那儿。
  useEffect(() => {
    if (!开菜单) return
    const 按 = (e) => { if (!e.target?.closest?.('.sandboxtagwrap')) 设开菜单(false) }
    document.addEventListener('mousedown', 按)
    return () => document.removeEventListener('mousedown', 按)
  }, [开菜单])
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
    <span className="sandboxtagwrap">
      <button
        type="button"
        className={'sandboxtag' + (当前 === 'full' ? ' full' : '')}
        onClick={() => 设开菜单((v) => !v)}
        title={'文件沙箱：' + (名字[当前] ?? 当前) + '（点一下换档）'}
        aria-haspopup="menu"
        aria-expanded={开菜单}
      >
        {当前 === 'full' ? '⚠' : 当前 === 'read-only' ? '◇' : '▸'} {名字[当前]}
      </button>
      {开菜单 && (
        <span className="sandmenu" role="menu">
          <span className="sandmenu-h">文件沙箱 · 你的命令能写哪儿</span>
          {['read-only', 'workspace-write', 'full'].map((k) => (
            <button key={k} role="menuitem" className={当前 === k ? 'on' : ''} onClick={() => 切(k)}>
              <span className="nm">{名字[k]}{当前 === k ? ' ✓' : ''}</span>
              <span className="ds">{说明[k]}</span>
            </button>
          ))}
          <span className="sandmenu-w">工作区：{String(档数?.工作区 ?? '（读不到）')}</span>
        </span>
      )}
      {待确认 !== null && (
        <div className="sandboxmask" onClick={() => 设待确认(null)}>
          <div className="sandboxmodal" onClick={(e) => e.stopPropagation()}>
            <div className="head">
              <div className="title">
                切到「{名字[待确认]}」
              </div>
              <div className="from">当前 · {名字[当前]}</div>
              <div className="desc">
                {待确认 === 'full'
                  ? '这一档等于把写保护拆了：工作区外的写、删都会放行。只在非用不可时开，用完切回来。'
                  : 待确认 === 'read-only'
                    ? '切完立刻生效。这一档命令只能读；要动别处的写、删会先问你，你点头才放行那一次。'
                    : '切完立刻生效。这一档能写工作区和长命自己的几个目录；要动别处会先问你。'}
              </div>
            </div>
            <div className="acts">
              <button onClick={() => 设待确认(null)}>取消</button>
              <button className={待确认 === 'full' ? 'danger' : 'pri'} onClick={() => 真切(待确认)}>
                {待确认 === 'full' ? '确认切换' : '确定'}
              </button>
            </div>
          </div>
        </div>
      )}
    </span>
  )
}

export function 输入区({
  文件们, 设文件们, 图片们, 设图片们, 输入, 设输入, 粘贴进来, 拖进来, 在听, 停下听, 开始听,
  忙, 叫停, 发, 用量, 自动念, 设自动念, 专注 = 0, 改专注 = () => {}, 干活档 = false, 设干活档 = () => {},
  目标档 = false, 设目标档 = () => {},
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
                <FileText size={15} /> {x.split(/[\\/]/).pop()}
              </span>
            ))}
          </div>
        )}
        {/* 后台任务浮卡（2026-12-24）：输入框上方，默认收成一条，点了才展开 */}
        <后台任务条 />
        <div
          className="composer"
          onDragOver={(e) => { e.preventDefault() }}
          onDrop={(e) => { e.preventDefault(); e.stopPropagation(); 拖进来(e) }}
        >
          <textarea
            value={输入}
            rows={1}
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
              <Mic size={19} />
            </button><沙箱档位 /><插件档位 /></span>
            <button
              className="sendbtn"
              onClick={忙 ? 叫停 : () => 发()}
              disabled={!忙 && 输入.trim() === '' && 图片们.length === 0 && 文件们.length === 0}
              title={忙 ? '按一下让它停' : '回车发送'}
            >
              {忙 ? <Square size={16} /> : <ArrowUp size={19} />}
            </button>
          </div>
        </div>
        {/* 2026-12-12：数字栏和提示行并成一行（原来是上下两行，白占 44px）。
            这行是「机器的话」，跟输入盒争地方不值得。 */}
        <div className="footrow">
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
            <button
              className={"workchip" + (干活档 ? " on" : "")}
              onClick={() => {
                const 新 = !干活档
                设干活档(新)
                localStorage.setItem("干活档", 新 ? "开" : "关")
                // 独立第三档：开一个就关另一个（2026-12-24）
                if (新) { 设目标档(false); localStorage.setItem("目标档", "关") }
              }}
              title={干活档 ? "干活档：开。改文件会先验证再收工。" : "干活档：关。普通对话。"}
            >
              {干活档 ? "干活：开" : "干活：关"}
            </button>
            <button
              className={"workchip" + (目标档 ? " on" : "")}
              onClick={() => {
                const 新 = !目标档
                设目标档(新)
                localStorage.setItem("目标档", 新 ? "开" : "关")
                if (新) { 设干活档(false); localStorage.setItem("干活档", "关") }
              }}
              title={目标档 ? "目标档：开。先拆计划，再一步步干，每步打勾。" : "目标档：关。"}
            >
              {目标档 ? "目标：开" : "目标：关"}
            </button>
            <span>回车发送，Shift+回车换行；文档和文本可以直接拖进来</span>
          </div>
        </div>
      </div>
    </>
  )
}









