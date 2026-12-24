// 子智能体面板（2026-12-24）
// 角色型下属的名单：谁在、状态怎么样、接过多少活、能看施工记录。
//
// 这一页只「看」和「读」，不「改」——冻结/复活/删/授权都是主脑的活
// （模型调 freeze_agent / revive_agent / delete_agent / authorize_agent），
// 面板改了就会绕过账本，留下「谁改的、为什么改」的空白。
// 所以这里能做的只有：看状态、看施工记录、跳到对应项目。
//
// 骨架走 页壳.jsx（三张面板共用）。
// 样式：类名一律带 agt- 前缀，样式写在 样式-子智能体.css 里。
// 为什么单独开文件：styles.css 已经 7 万多字节，同名选择器写两遍就撑坏版式
// （2026-12-23 刚犯过：.sinput 被写两遍，设置页输入框被撑成 200px 大方块）。
import { useState } from 'react'
import { 用数据 } from './状态.js'
import { 接口 } from './接口.js'
import { 页 } from './页壳.jsx'

export function 子智能体页() {
  const { 数据: 表, 错, 重取 } = 用数据('角色表', '/agents', { 保鲜: 3000 })
  const [看施工, 设看施工] = useState('')
  const [施工表, 设施工表] = useState(null)
  const [施工错, 设施工错] = useState('')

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

  const 角色们 = 表?.角色们 ?? []

  return (
    <页
      名="子智能体"
      说明="角色型是长期下属：有角色卡、有落盘的施工记录，派活时接着老账干。改它们的权限、冻结、删除，都由长命自己调工具来做——这里只让你看得见。"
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
      {角色们.length === 0 ? (
        <div className="empty">
          还没有角色。让长命用「建角色」建一个（比如叫「前端」「后端」「测试」），它会带角色卡和施工记录。
        </div>
      ) : (
        角色们.map((角) => (
          <div className="agt-card" key={角.名}>
            <div className="agt-head">
              <span className="agt-name">{角.名}</span>
              <span className={'agt-state ' + (角.状态 === '启用' ? 'on' : 'off')}>{角.状态}</span>
            </div>

            <div className="agt-meta">
              <div className="agt-m"><span>白名单</span>{' '}<b>{角.工具白名单.length}</b>{' '}<span>个</span></div>
              <div className="agt-m"><span>允许根</span>{' '}<b>{角.允许根.length}</b>{' '}<span>个</span></div>
              <div className="agt-m"><span>施工记录</span>{' '}<b>{角.施工记录页数}</b>{' '}<span>页</span></div>
            </div>

            <div className="agt-foot">
              <button className="linkbtn" onClick={() => 拉施工(角.名)}>
                {看施工 === 角.名 ? '收起施工记录' : '看施工记录'}
              </button>
              <span className="agt-note">这一页只读——改权限、冻结、删除，都得长命自己调工具来做</span>
            </div>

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