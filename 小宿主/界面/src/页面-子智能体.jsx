// 子智能体面板（2026-12-24）
// 角色型下属的名单：谁在、状态怎么样、接过多少活、能看施工记录。
//
// 这一页只「看」和「读」，不「改」——冻结/复活/删/授权都是主脑的活
// （模型调 freeze_agent / revive_agent / delete_agent / authorize_agent），
// 面板改了就会绕过账本，留下「谁改的、为什么改」的空白。
// 所以这里能做的只有：看状态、看施工记录、跳到对应项目。
//
// 样式：类名一律带 agt- 前缀，样式写在 样式-子智能体.css 里。
// 为什么单独开文件：styles.css 已经 7 万多字节，同名选择器写两遍就撑坏版式
// （2026-12-23 刚犯过：.sinput 被写两遍，设置页输入框被撑成 200px 大方块）。
import { useState } from 'react'
import { 用数据 } from './状态.js'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'

export function 子智能体页() {
  const { 数据: 表, 错, 重取 } = 用数据('角色表', '/agents', { 保鲜: 3000 })
  const [看施工, 设看施工] = useState('')
  const [施工表, 设施工表] = useState(null)
  const [说, 设说] = useState('')

  // 拉某个角色的施工记录
  const 拉施工 = async (名) => {
    if (看施工 === 名) {
      设看施工('')
      设施工表(null)
      return
    }
    设看施工(名)
    设施工表(null)
    try {
      const r = await fetch(接口('/agent/log?名=' + encodeURIComponent(名)))
      const d = await r.json()
      if (d.ok !== true) throw new Error(d.错误 ?? '读不到施工记录')
      设施工表(d.记录们 ?? [])
    } catch (e) {
      设说(String(e?.message ?? e))
      设施工表([])
    }
  }

  if (表 === null) {
    return (
      <div className="page spage">
        <div className="sinner">
          <h1 className="pagetitle">子智能体</h1>
          <div className="empty">{错 ? '读不到角色列表' : '在读……'}</div>
        </div>
      </div>
    )
  }

  const 角色们 = 表.角色们 ?? []

  return (
    <div className="page spage">
      <div className="sinner">
        <h1 className="pagetitle">子智能体</h1>
        <div className="sdesc">
          角色型是长期下属：有角色卡、有落盘的施工记录，派活时接着老账干。
          改它们的权限、冻结、删除，都由长命自己调工具来做——这里只让你看得见。
        </div>
        {说 !== '' && <div className="sdesc err">{说}</div>}

        {角色们.length === 0 ? (
          <div className="empty">
            还没有角色。让长命用「建角色」建一个（比如叫「前端」「后端」「测试」），它会带角色卡和施工记录。
          </div>
        ) : (
          角色们.map((角) => (
            <div className="sblock agt-card" key={角.名}>
              <div className="shead">
                <span className="shead-t">{角.名}</span>
                <span className="sp" />
                <span className={'agt-state ' + (角.状态 === '启用' ? 'on' : 'off')}>{角.状态}</span>
                <span className="shead-n">施工记录 {角.施工记录页数} 页</span>
              </div>

              <div className="srow" style={{ marginTop: 6 }}>
                <button className="linkbtn" onClick={() => 拉施工(角.名)}>
                  {看施工 === 角.名 ? '收起施工记录' : '看施工记录'}
                </button>
                {角.工具白名单.length > 0 && (
                  <>
                    <span className="sp" />
                    <span className="agt-tag">白名单 {角.工具白名单.length} 个</span>
                  </>
                )}
                {角.允许根.length > 0 && (
                  <>
                    <span className="sp" />
                    <span className="agt-tag">允许根 {角.允许根.length} 个</span>
                  </>
                )}
              </div>

              {看施工 === 角.名 && (
                <div className="agt-log">
                  {施工表 === null ? (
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
      </div>
    </div>
  )
}
