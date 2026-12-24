// 团队面板（2026-12-24；原名「子智能体」，只读版）
// 顶上是你自己（主脑）：用什么模型、走哪条接口、允许根几个、几件工具。
// 下面每个角色一行：状态、模型/接口、白名单、允许根、施工记录。
//
// 这一页现在能改了（2026-12-24）：冻结 / 启用 / 换模型 / 改名。
// 规矩没破——界面不自己写盘，POST /agent/act 调的是角色管理器同一批方法
// （跟主脑工具同一个单例），成功后宿主往会话账本追加一条「（团队）……」，
// 主脑下一轮看得到：谁、何时、改了什么。
// 不在这里做的事：删角色（主脑要问用户点头）、改权限白名单（那是 authorize_agent 的活）。
//
// 骨架走 页壳.jsx；类名一律 agt- 前缀，样式在 样式-下属.css。
import { useState } from 'react'
import { 用数据 } from './状态.js'
import { 接口 } from './接口.js'
import { 页 } from './页壳.jsx'

export function 团队页() {
  const { 数据: 表, 错, 重取 } = 用数据('角色表', '/agents', { 保鲜: 3000 })
  const { 数据: 模型表 } = 用数据('模型表', '/models')
  const [看施工, 设看施工] = useState('')
  const [施工表, 设施工表] = useState(null)
  const [施工错, 设施工错] = useState('')
  // 四只手的界面状态（2026-12-24）：改名的输入框、正在发请求的那个角色、最近一次回话。
  const [在改, 设在改] = useState('')
  const [新名, 设新名] = useState('')
  const [忙, 设忙] = useState('')
  const [话, 设话] = useState('')
  const [话错, 设话错] = useState(false)

  // 拉某个角色的施工记录
  const 拉施工 = async (名) => {
    if (看施工 === 名) {
      设看施工('')
      设施工表(null)
      设施工错('')
      return
    }
    设看施工(名)
    设施工表(null)
    设施工错('')
    try {
      const r = await fetch(接口('/agent/log?名=' + encodeURIComponent(名)))
      const d = await r.json()
      if (d.ok !== true) throw new Error(d.错误 ?? '读不到施工记录')
      设施工表(d.记录们 ?? [])
    } catch (e) {
      // 读失败要说读失败（2026-12-24）：以前这里塞一个空数组，
      // 页面上就显示「这个角色还没接过活」——明明是读挂了，
      // 却看着像「它一次活都没接过」，把人带偏。
      设施工错(String(e?.message ?? e))
    }
  }

  // 四只手都走这一个口（2026-12-24）：冻结 / 启用 / 换模型 / 改名。
  // 回的是管理器的原话（「（...）」开头 = 没成），照着显示就行。
  const 动 = async (名, 动作, 值 = '') => {
    if (忙 !== '') return
    设忙(名)
    设话('')
    设话错(false)
    try {
      const r = await fetch(接口('/agent/act'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ 名, 动作, 值 }),
      })
      const d = await r.json()
      设话(String(d.说明 ?? d.错误 ?? (d.ok ? '好了' : '没成')))
      设话错(d.ok !== true)
      if (d.ok === true) {
        设在改('')
        设新名('')
        重取()
      }
    } catch (e) {
      设话('没发出去：' + String(e?.message ?? e))
      设话错(true)
    }
    设忙('')
  }

  const 角色们 = 表?.角色们 ?? []
  const 主脑 = 表?.主脑 ?? { 模型: '', 接口: '', 允许根: [], 工具数: 0 }
  const 模型们 = 模型表?.models ?? []

  return (
    <页
      名="团队"
      说明="角色是长期下属：有角色卡、有落盘的施工记录，派活时接着老账干。顶上是你自己（主脑）；下面的冻结、启用、换模型、改名，改完都记进对话账本。"
      错={错 ? '读不到角色列表（' + String(错?.message ?? 错) + '）' : ''}
      重取={重取}
      表={表}
      概览={[
        { 值: 角色们.length, 标签: '角色' },
        { 值: 角色们.filter((x) => x.状态 === '启用').length, 标签: '启用' },
        { 值: 角色们.filter((x) => x.状态 !== '启用').length, 标签: '冻结' },
        { 值: 角色们.reduce((s, x) => s + (Number(x.施工记录页数) || 0), 0), 标签: '施工记录页' },
      ]}
    >
      {话 !== '' && <div className={'sdesc ' + (话错 ? 'err' : 'ok')}>{话}</div>}

      {/* 主脑状态条（2026-12-24）：你自己现在跑在哪 —— 模型 / 接口 / 允许根 / 工具 */}
      <div className="agt-card agt-boss">
        <div className="agt-head">
          <span className="agt-name">主脑</span>
          <span className="agt-tag">你自己</span>
        </div>
        <div className="agt-meta">
          <div className="agt-m"><span>模型</span> <b>{主脑.模型 || '—'}</b></div>
          <div className="agt-m"><span>接口</span> <b>{主脑.接口 || '—'}</b></div>
          <div className="agt-m"><span>允许根</span> <b>{(主脑.允许根 ?? []).length}</b> <span>个</span></div>
          <div className="agt-m"><span>工具</span> <b>{主脑.工具数 ?? 0}</b> <span>个 · 全放行</span></div>
        </div>
      </div>

      {角色们.length === 0 ? (
        <div className="empty">
          还没有角色。让长命用「建角色」建一个（比如叫「前端」「后端」「测试」），它会带角色卡和施工记录。
        </div>
      ) : (
        角色们.map((角) => (
          <div className="agt-card" key={角.名}>
            <div className="agt-head">
              <span className="agt-name">{角.名}</span>
              <span className={'agt-state ' + (角.状态 === '启用' ? 'on' : 'off')}>{角.在跑 === true ? '干活中' : 角.状态}</span>
            </div>

            <div className="agt-meta">
              <div className="agt-m"><span>模型</span> <b>{角.模型 || '跟主脑'}</b>{' '}<span>· {角.接口 || 主脑.接口 || '主脑接口'}</span></div>
              <div className="agt-m"><span>白名单</span>{' '}<b>{角.工具白名单.length}</b>{' '}<span>个</span></div>
              <div className="agt-m"><span>允许根</span>{' '}<b>{角.允许根.length}</b>{' '}<span>个</span></div>
              <div className="agt-m"><span>施工记录</span>{' '}<b>{角.施工记录页数}</b>{' '}<span>页</span></div>
            </div>

            <div className="agt-ops">
              <button className="linkbtn" disabled={忙 === 角.名} onClick={() => 动(角.名, 角.状态 === '启用' ? '冻结' : '启用')}>
                {角.状态 === '启用' ? '冻结' : '启用'}
              </button>
              <span className="agt-pickwrap">
                <span className="agt-tag">换模型</span>
                <select
                  className="agt-pick"
                  value={角.模型 || ''}
                  disabled={忙 === 角.名}
                  onChange={(e) => 动(角.名, '换模型', e.target.value)}
                >
                  <option value="">跟主脑</option>
                  {[...new Set([...(模型们 ?? []), 角.模型].filter(Boolean))].map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </span>
              <button
                className="linkbtn"
                disabled={忙 === 角.名}
                onClick={() => {
                  if (在改 === 角.名) { 设在改(''); 设新名('') } else { 设在改(角.名); 设新名(角.名) }
                }}
              >
                {在改 === 角.名 ? '收起改名' : '改名'}
              </button>
              <button className="linkbtn" onClick={() => 拉施工(角.名)}>
                {看施工 === 角.名 ? '收起施工记录' : '看施工记录'}
              </button>
            </div>

            {在改 === 角.名 && (
              <div className="agt-rename">
                <input
                  className="agt-rname"
                  value={新名}
                  onChange={(e) => 设新名(e.target.value)}
                  placeholder="新名字"
                />
                <button
                  className="linkbtn"
                  disabled={忙 === 角.名 || 新名.trim() === '' || 新名.trim() === 角.名}
                  onClick={() => 动(角.名, '改名', 新名.trim())}
                >
                  确定改名
                </button>
              </div>
            )}

            {看施工 === 角.名 && (
              <div className="agt-log">
                {施工错 !== '' ? (
                  <div className="empty">读不到施工记录：{施工错}</div>
                ) : 施工表 === null ? (
                  <div className="empty">在读施工记录……</div>
                ) : 施工表.length === 0 ? (
                  <div className="empty">这个角色还没接过活。</div>
                ) : (
                  施工表.map((记) => (
                    <details className="agt-logitem" key={记.文件}>
                      <summary>{记.名.replace(/\.md$/, '')}</summary>
                      <pre className="agt-logtext">{记.内容}</pre>
                    </details>
                  ))
                )}
              </div>
            )}
          </div>
        ))
      )}
    </页>
  )
}
