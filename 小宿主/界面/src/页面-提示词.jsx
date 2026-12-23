// 提示词页（2026-12-22）：蒸法提示词在这里改。
// 定调稿「素面」：块间一条发丝线，块内不画框；动作全是纯文字按钮。
// 改的是这台机器自己那份（存 家\提示词\），代码里的默认是中性版，进版本库。
import { useState } from 'react'
import { 用数据 } from './状态.js'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'

export function 提示词页() {
  const { 数据: 表, 错, 重取 } = 用数据('提示词表', '/prompts', { 保鲜: 3000 })
  const [开着, 设开着] = useState('')
  const [草, 设草] = useState('')
  const [说, 设说] = useState('')

  if (表 === null) {
    return (
      <div className="page spage">
        <div className="sinner">
          <h1 className="pagetitle">提示词</h1>
          <div className="empty">{错 ? '读不到提示词' : '在读……'}</div>
        </div>
      </div>
    )
  }

  const 开 = (项) => {
    设开着(项.名)
    设草(项.当前)
    设说('')
  }

  const 存 = async (名) => {
    try {
      const r = await fetch(接口('/prompts/save'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ 名, 文本: 草 }),
      })
      const d = await r.json()
      if (d.ok !== true) throw new Error(d.错误 ?? '没存上')
      设说('存好了。下次蒸馏就用这一份。')
      设开着('')
      重取()
    } catch (e) {
      设说(String(e?.message ?? e))
    }
  }

  const 恢复 = async (名) => {
    try {
      const r = await fetch(接口('/prompts/reset'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ 名 }),
      })
      const d = await r.json()
      if (d.ok !== true) throw new Error(d.错误 ?? '没恢复成')
      设说('恢复成默认了。')
      设开着('')
      重取()
    } catch (e) {
      设说(String(e?.message ?? e))
    }
  }

  return (
    <div className="page spage">
      <div className="sinner">
        <h1 className="pagetitle">提示词</h1>
        <div className="sdesc">
          这些是「怎么蒸」的指令：把旧对话蒸成判断、蒸成关系、蒸成相处卡、蒸成摘要块，全靠它们。
          改的是这台机器自己那份，存在下面的目录里，不进版本库；代码里留的是中性版，给别人用。
        </div>
        <div className="shint">目录：{表.目录}</div>
        {说 !== '' && <div className={'sdesc' + (说.startsWith('存好了') || 说.startsWith('恢复成') ? ' ok' : ' err')}>{说}</div>}

        {(表.提示词们 ?? []).map((项) => (
          <div className="sblock" key={项.名}>
            <div className="shead">
              <span className="shead-t">{项.标题}</span>
              <span className="sp" />
              <span className="shead-n">{项.有覆盖 ? '自定义' : '默认'} · {项.字数} 字</span>
            </div>
            <div className="sdesc">{项.说明}</div>
            {开着 === 项.名 ? (
              <>
                <textarea
                  className="stextarea"
                  value={草}
                  rows={12}
                  onChange={(e) => 设草(e.target.value)}
                />
                <div className="srow" style={{ marginTop: 10 }}>
                  <button className="linkbtn" onClick={() => 存(项.名)}>存</button>
                  <span className="sp" />
                  {项.有覆盖 && <button className="linkbtn" onClick={() => 恢复(项.名)}>恢复默认</button>}
                  <button className="linkbtn" onClick={() => { 设开着(''); 设说('') }}>收起</button>
                </div>
              </>
            ) : (
              <div className="srow" style={{ marginTop: 6 }}>
                <button className="linkbtn" onClick={() => 开(项)}>改</button>
                <span className="sp" />
                {项.有覆盖 && <button className="linkbtn" onClick={() => 恢复(项.名)}>恢复默认</button>}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
