// 侧栏（2026-12-01 从 App.jsx 拆出来）：只管画，状态全由壳传进来。
// 以后要往侧栏加东西，先看这儿有没有位置，没有再回壳里加槽位。
import { Plus, MessageSquare, Cpu, Database, Settings2, Pencil, Archive, Undo2, User, Circle, RefreshCw } from 'lucide-react'
import { 槽位 } from './挂点.jsx'

export function 侧栏({
  忙, 版本, 开新会话, 页, 设页, 会话们, 当前号, 切到会话, 改名会话, 归档会话, 拖侧栏, 状态, 当前模型,
}) {
  return (
      <aside className="side">
        <div className="grip" onMouseDown={拖侧栏} title="拖动调宽" />
        <div className="brand">
          <span className={'dot' + (忙 ? '' : ' off')} />
          <span>长命</span>
          <span className="ver">{版本}</span>
          <button
            className="iconbtn"
            style={{ marginLeft: 'auto' }}
            title="重新加载页面（F5 在壳里不管用）"
            onClick={() => { try { location.reload() } catch {} }}
          >
            <RefreshCw size={13} />
          </button>
        </div>
        <button className="newbtn" onClick={开新会话}><Plus size={14} /><span>新会话</span></button>
        <nav className="nav">
          <button className={'navitem' + (页 === 'chat' ? ' on' : '')} onClick={() => 设页('chat')}>
            <MessageSquare size={15} /><span className="grow">对话</span>
          </button>
          <button className={"nav" + (页 === "plugins" ? " on" : "")} onClick={() => 设页("plugins")}>
            <Cpu size={15} /><span className="grow">插件</span>
          </button>
          <button className={'navitem' + (页 === 'memory' ? ' on' : '')} onClick={() => 设页('memory')}>
            <Database size={15} /><span className="grow">记忆</span>
          </button>
          <button className={'navitem' + (页 === 'settings' ? ' on' : '')} onClick={() => 设页('settings')}>
            <Settings2 size={15} /><span className="grow">设置</span>
          </button>
        </nav>
        <div className="sect">会话</div>
        <div className="nav" style={{ maxHeight: 240, overflowY: 'auto' }}>
          {会话们.filter((s) => !s.归档).map((s) => (
            <div key={s.号} className={'sess' + (s.号 === 当前号 ? ' on' : '')}>
              <button className="sessbtn" onClick={() => 切到会话(s.号)} title={s.标题}>
                <span className="grow">{s.标题}</span>
                <span className="badge">{s.条}</span>
              </button>
              <span className="sessops">
                <button title="改名" onClick={() => 改名会话(s)}><Pencil size={12} /></button>
                <button title="归档" onClick={() => 归档会话(s, true)}><Archive size={12} /></button>
              </span>
            </div>
          ))}
          {会话们.filter((s) => !s.归档).length === 0 && <div className="badge" style={{ padding: '4px 10px' }}>（还没有）</div>}
        </div>
        {会话们.some((s) => s.归档) && (
          <details className="arch">
            <summary><Archive size={12} /><span>已归档 {会话们.filter((s) => s.归档).length}</span></summary>
            <div className="nav" style={{ maxHeight: 200, overflowY: 'auto' }}>
              {会话们.filter((s) => s.归档).map((s) => (
                <div key={s.号} className="sess">
                  <button className="sessbtn" onClick={() => 切到会话(s.号)} title={s.标题}>
                    <span className="grow" style={{ color: 'var(--dim2)' }}>{s.标题}</span>
                  </button>
                  <span className="sessops">
                    <button title="取回" onClick={() => 归档会话(s, false)}><Undo2 size={12} /></button>
                  </span>
                </div>
              ))}
            </div>
          </details>
        )}
        <div className="sect">现在</div>
        <div className="nav">
          <button className={"navitem" + (页 === "persona" ? " on" : "")} onClick={() => 设页("persona")}>
            <User size={14} style={{ opacity: .7 }} />
            <span className="grow">人格</span>
          </button>
          <button className={"navitem" + (页 === "kernel" ? " on" : "")} onClick={() => 设页("kernel")}>
            <Cpu size={14} style={{ opacity: .7 }} />
            <span className="grow">内核</span>
          </button>
        </div>
        <div className="navitem" style={{ cursor: 'default' }}>
          <Circle size={9} /><span className="grow" style={{ fontSize: 12.5 }}>状态</span><span className="badge">{状态 || '空闲'}</span>
        </div>
        <div className="navitem" style={{ cursor: 'default' }}>
          <Circle size={9} style={{ opacity: 0 }} /><span className="grow" style={{ fontSize: 12.5 }}>模型</span><span className="badge">{当前模型}</span>
        </div>
        <槽位 名="侧栏底部" 外class="sidebar-slot" />
        <div className="bottom">本地跑着，家在这台机器上。</div>
      </aside>
  )
}
