// 侧栏（2026-12-01 从 App.jsx 拆出来）：只管画，状态全由壳传进来。
// 以后要往侧栏加东西，先看这儿有没有位置，没有再回壳里加槽位。
//
// 2026-12-13 定调「素面」：照定调稿重排——
//   品牌行 → 新会话 → 「日常」组（对话/记忆/人格/待办）→「系统」组（插件/内核/设置）
//   每行右边一个数字（有多少条），选中的是白底，不是蓝底。
// 用户原话：「我比较喜欢这个素面的侧栏」。
// 排布原则：结构靠留白和发丝线承载，不靠框。
import { RefreshCw } from 'lucide-react'
import { 用数据 } from './状态.js'
import { 槽位 } from './挂点.jsx'
import { 静默 } from './静默.js'

/** 侧栏一行：名字 + 右边的数字。
 *  2026-12-24：连白方框也撤了。十个一模一样的空心方框排下来，
 *  像十个没画完的复选框，认不出任何语义。纯文字 + 数字，靠留白和选中态分层。
 */
function 一行({ 名, 数字, 在, 点 }) {
  return (
    <button className={'navitem' + (在 ? ' on' : '')} onClick={点} title={名}>
      <span className="grow">{名}</span>
      {数字 !== null && 数字 !== undefined && 数字 !== '' ? <span className="n num">{数字}</span> : null}
    </button>
  )
}

export function 侧栏({
  忙, 版本, 开新会话, 页, 设页, 会话们, 当前号, 切到会话, 改名会话, 归档会话, 拖侧栏, 状态, 当前模型,
}) {
  const 未归档 = 会话们.filter((s) => !s.归档)
  // 各页的条数：现算的，宿主那边一改就跟着变。
  // 轮询 5 秒、跟着会话号走（2027-01-01 修）：以前只在挂载时取一次，
  // 换会话、聊完一轮都不重取——那个数就一直停着（当前会话是空会话时就更是 0）。
  const { 数据: 计数 } = 用数据('侧栏计数', '/counts', { 保鲜: 2000, 轮询: 5000, 依赖: 当前号 })
  const 数 = 计数?.数 ?? {}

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
            onClick={() => { try { location.reload() } catch (e) { 静默(e, '部件-侧栏') } }}
          >
            <RefreshCw size={16} />
          </button>
        </div>
        <button className="newbtn" onClick={开新会话}><span>＋ 新会话</span></button>

        {/* 「日常」组：用户天天点的几页 */}
        <div className="sect">日常</div>
        <div className="nav">
          <一行 名="对话" 数字={数.对话} 在={页 === 'chat'} 点={() => 设页('chat')} />
          <一行 名="记忆" 数字={数.记忆} 在={页 === 'memory'} 点={() => 设页('memory')} />
          <一行 名="人格" 数字={数.人格} 在={页 === 'persona'} 点={() => 设页('persona')} />
          {/* 下面三行（2026-12-24）：团队/项目/技能。
              数字先空着——计数接口还没加（后端 /counts 只数对话/记忆/人格/插件），
              空着比编一个假数字诚实。
              「团队」2026-12-24 改名：这页从只读的「子智能体」变成能管事的「团队」
              （顶上主脑 + 下面角色，冻结/启用/换模型/改名都走角色管理器并记账）。 */}
          <一行 名="团队" 在={页 === 'agents'} 点={() => 设页('agents')} />
          <一行 名="项目" 在={页 === 'projects'} 点={() => 设页('projects')} />
          <一行 名="技能" 在={页 === 'skills'} 点={() => 设页('skills')} />
        </div>

        {/* 会话列表：单独一段，因为在日常组下面太长 */}
        {未归档.length > 0 && (
          <>
            <div className="sect">会话</div>
            <div className="nav" style={{ maxHeight: 240, overflowY: 'auto' }}>
              {未归档.map((s) => (
                <div key={s.号} className={'sess' + (s.号 === 当前号 ? ' on' : '')}>
                  <button className="sessbtn" onClick={() => 切到会话(s.号)} title={s.标题}>
                    <span className="grow">{s.标题}</span>
                    <span className="badge num">{s.条}</span>
                  </button>
                  <span className="sessops">
                    <button title="改名" onClick={() => 改名会话(s)}><PencilIcon /></button>
                    <button title="归档" onClick={() => 归档会话(s, true)}><ArchiveIcon /></button>
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
        {会话们.some((s) => s.归档) && (
          <details className="arch">
            <summary><span>已归档 {会话们.filter((s) => s.归档).length}</span></summary>
            <div className="nav" style={{ maxHeight: 200, overflowY: 'auto' }}>
              {会话们.filter((s) => s.归档).map((s) => (
                <div key={s.号} className="sess">
                  <button className="sessbtn" onClick={() => 切到会话(s.号)} title={s.标题}>
                    <span className="grow" style={{ color: 'var(--dim2)' }}>{s.标题}</span>
                  </button>
                  <span className="sessops">
                    <button title="取回" onClick={() => 归档会话(s, false)}><UndoIcon /></button>
                  </span>
                </div>
              ))}
            </div>
          </details>
        )}

        {/* 「系统」组：少去的地方 */}
        <div className="sect">系统</div>
        <div className="nav">
          <一行 名="插件" 数字={数.插件} 在={页 === 'plugins'} 点={() => 设页('plugins')} />
          <一行 名="内核" 数字={数.内核} 在={页 === 'kernel'} 点={() => 设页('kernel')} />
          <一行 名="提示词" 在={页 === 'prompts'} 点={() => 设页('prompts')} />
          <一行 名="检查点" 在={页 === 'checkpoints'} 点={() => 设页('checkpoints')} />
          <一行 名="设置" 在={页 === 'settings'} 点={() => 设页('settings')} />
        </div>

        {/* 状态和模型：定调稿里这两样在顶栏了，这里不重复 */}
        <槽位 名="侧栏底部" 外class="sidebar-slot" />
        <div className="bottom">本地跑着，家在这台机器上。</div>
      </aside>
  )
}

// 会话那几个小图标：直接用 lucide，但单独包一层，免得每次都写 import 一长串。
function PencilIcon() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /></svg>
}
function ArchiveIcon() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="5" x="2" y="3" rx="1" /><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" /><path d="M10 12h4" /></svg>
}
function UndoIcon() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6" /><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" /></svg>
}
