// 项目卡面板（2026-12-24）
// 项目是主脑给一件长期活起的名字。卡上永远只有四行：目标/验收/状态/下一步。
// 这一页把那四行摆出来，外加施工记录页数（详细进度在盘上，不进上下文）。
//
// 状态和下一步能改，但改法是「编辑后提交给长命」——不是前端直接写盘。
// 为什么：项目卡是主脑写的单一真值，前端直接改就成了第二个写入方，
// 状态会对不上、账本会缺一笔。要改就让长命调 update_project。
import { useState } from 'react'
import { 用数据 } from './状态.js'
import { 静默 } from './静默.js'

export function 项目页() {
  const { 数据: 表, 错, 重取 } = 用数据('项目表', '/projects', { 保鲜: 3000 })
  const [改谁, 设改谁] = useState('')
  const [状态, 设状态] = useState('')
  const [下一步, 设下一步] = useState('')
  const [说, 设说] = useState('')

  if (表 === null) {
    return (
      <div className="page spage">
        <div className="sinner">
          <h1 className="pagetitle">项目</h1>
          <div className="empty">{错 ? '读不到项目列表' : '在读……'}</div>
        </div>
      </div>
    )
  }

  const 项目们 = 表.项目们 ?? []

  return (
    <div className="page spage">
      <div className="sinner">
        <h1 className="pagetitle">项目</h1>
        <div className="sdesc">
          一个项目 = 主脑手里一件要跨很多轮的活。卡上四行是唯一真值：
          目标、验收、状态、下一步。详细过程沉在施工记录里，不占上下文。
        </div>
        {说 !== '' && <div className="sdesc">{说}</div>}

        {项目们.length === 0 ? (
          <div className="empty">
            还没有项目。当一件活需要分好几次派、或者好几个角色一起干的时候，长命会建个项目。
          </div>
        ) : (
          项目们.map((项) => (
            <div className="sblock prj-card" key={项.名}>
              <div className="shead">
                <span className="shead-t">{项.名}</span>
                <span className="sp" />
                <span className="shead-n">施工记录 {项.施工记录页数} 页</span>
              </div>

              <div className="prj-line">
                <span className="prj-key">目标</span>
                <span className="prj-val">{项.目标 || '（还没写）'}</span>
              </div>
              <div className="prj-line">
                <span className="prj-key">验收</span>
                <span className="prj-val">{项.验收 || '（还没写）'}</span>
              </div>
              <div className="prj-line">
                <span className="prj-key">状态</span>
                <span className="prj-val">{项.状态 || '（还没写）'}</span>
              </div>
              <div className="prj-line">
                <span className="prj-key">下一步</span>
                <span className="prj-val">{项.下一步 || '（还没写）'}</span>
              </div>

              <div className="srow" style={{ marginTop: 6 }}>
                {改谁 === 项.名 ? (
                  <>
                    <input
                      className="prj-input"
                      value={状态}
                      placeholder="新的状态"
                      onChange={(e) => 设状态(e.target.value)}
                    />
                    <span className="sp" />
                    <input
                      className="prj-input"
                      value={下一步}
                      placeholder="新的下一步"
                      onChange={(e) => 设下一步(e.target.value)}
                    />
                    <span className="sp" />
                    <button className="linkbtn" onClick={() => 设改谁('')}>收起</button>
                    <button
                      className="linkbtn"
                      title="改状态和下一步得让长命来写（前端不直接改盘，免得状态对不上账）"
                      onClick={() => {
                        // 这页是只读的：把想改的摆出来，让用户去跟长命说。
                        const 话 = '要改「' + 项.名 + '」：状态改成「' + (状态 || 项.状态) + '」，下一步改成「' + (下一步 || 项.下一步) + '」。'
                        设说('把这句话发给长命，它调 update_project 落盘：' + 话)
                      }}
                    >
                      照这句话改
                    </button>
                  </>
                ) : (
                  <button
                    className="linkbtn"
                    onClick={() => {
                      设改谁(项.名)
                      设状态(项.状态 ?? '')
                      设下一步(项.下一步 ?? '')
                    }}
                  >
                    改状态 / 下一步
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
