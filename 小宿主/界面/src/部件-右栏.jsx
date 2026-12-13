// 状态右栏（2026-12-13 定调「素面」第 2 步）
// 常驻在对话页右边的一条窄栏。回答老大随时会问的那几件事：
// 它现在在干什么、跑在哪一档、今天花了多少、还悬着什么。
// 数据走 /rail 一次取全（后端那条路由跟 /sandbox、/plugin-tier 同源）。
import { useState, useEffect, useCallback } from 'react'
import { 接口 } from './接口.js'
import { 用数据 } from './状态.js'
import { 静默 } from './静默.js'

const 档名 = { 'read-only': '仅可查看', 'workspace-write': '工作区内修改', full: '完全权限' }

/** 一行「名 —— 值」。右栏里到处是这个。 */
function 行({ 名, 值, 弱 }) {
  return (
    <div className="railkv">
      <span className="k">{名}</span>
      <span className={'v' + (弱 ? ' weak' : '')}>{值}</span>
    </div>
  )
}

/** 今日归档里新增了几条。 */
function 今日块({ 今日 }) {
  if (!今日) return null
  const 归档 = Number(今日.归档 ?? 0)
  const 心情 = String(今日.心情档 ?? '')
  const 心情新 = String(今日.心情更新 ?? '')
  const 心跳 = String(今日.心跳 ?? '')
  return (
    <div>
      <div className="railh">今日</div>
      <行 名="归档" 值={归档 + ' 条'} />
      {心情 !== '' && <行 名="心情" 值={心情 + (心情新 ? ' · ' + 心情新 : '')} />}
      {心跳 !== '' && <行 名="心跳" 值={心跳} 弱={心跳 !== 'alive'} />}
    </div>
  )
}

/** 待办：不是打勾清单——字段是「标题 / 卡在哪 / 下一步 / 截止」。 */
function 待办块({ 待办们 }) {
  // 折叠状态放这儿，不放外头——外头那个函数看不到。
  const [全开, 设全开] = useState(false)
  if (!Array.isArray(待办们) || 待办们.length === 0) return null
  return (
    <div>
      <div className="railh">待办 · {待办们.length}</div>
      {待办们.slice(0, 全开 ? 待办们.length : 3).map((x, i) => (
        <div className="railtodo" key={i}>
          <div className="td-h">{x.标题}</div>
          {x.卡在哪 !== '' && <div className="td-w">{x.卡在哪}</div>}
          {x.下一步 !== '' && <div className="td-n">{x.下一步}</div>}
          {x.截止 !== '' && <div className="td-d">{x.截止}</div>}
        </div>
      ))}
      {!全开 && 待办们.length > 3 && (
        <button className="td-more" onClick={() => 设全开(true)}>还有 {待办们.length - 3} 条 · 展开</button>
      )}
      {全开 && 待办们.length > 3 && (
        <button className="td-more" onClick={() => 设全开(false)}>收起</button>
      )}
    </div>
  )
}

export function 右栏({ 忙, 状态, 用量, 页 }) {
  const { 数据 } = 用数据('右栏', '/rail', { 保鲜: 5000 })
  // 上下文用量走共享状态（跟底部那颗气泡同一份，别自己再算一遍）。
  const { 数据: 用量数 } = 用数据('上下文用量', '/usage')
  const [近话, 设近话] = useState([])
  // 最近说过的话：时间线里最近三条（这条线本来就是真内容）。
  const 拉话 = useCallback(async () => {
    try {
      const r = await fetch(接口('/memory/timeline'))
      if (!r.ok) return
      const d = await r.json()
      if (d.ok === true) 设近话((d.条 ?? []).slice(0, 3))
    } catch (e) { 静默(e, '右栏') }
  }, [])
  useEffect(() => { 拉话() }, [拉话])

  const 沙 = 数据?.沙箱 ?? null
  const 插件档 = String(数据?.插件档 ?? '')
  const 命令行档 = String(数据?.命令行档 ?? '')
  const 窗口 = Number(用量数?.窗口) || 1000000
  const 上下文 = Number(用量数?.已用) || Number(用量?.上下文) || 0
  const 占比 = 窗口 > 0 ? Math.min(100, Math.round((上下文 / 窗口) * 100)) : null
  const 档文字 = 沙 ? (沙.开 === false ? '完全权限' : (档名[沙.模式] ?? 沙.模式)) : ''

  return (
    <aside className="rail">
      <div className="railtop">
        <span className={'dot' + (忙 ? '' : ' off')} />
        <span className="railstate">{忙 ? (状态 || '在忙') : '空闲'}</span>
      </div>

      {占比 !== null && (
        <div>
          <div className="railh">上下文</div>
          <div className="railstat">
            <span className="big num">{上下文 >= 10000 ? Math.round(上下文 / 10000) + ' 万' : 上下文}</span>
            <span className="lab">{占比}%</span>
          </div>
          <div className="railmeter"><i style={{ width: 占比 + '%' }} /></div>
        </div>
      )}

      <div>
        <div className="railh">档位</div>
        <行 名="沙箱" 值={档文字 || '读不到'} 弱={沙 ? (沙.开 === false) : true} />
        <行 名="外来代码" 值={插件档 || '没有外来插件'} />
        <行 名="命令行" 值={命令行档 || '没探过'} 弱={命令行档 !== '' && 命令行档 !== '沙箱'} />
      </div>

      <今日块 今日={数据?.今日} />

      <待办块 待办们={数据?.待办们} />

      {近话.length > 0 && (
        <div>
          <div className="railh">最近说过</div>
          {近话.map((x, i) => (
            <div className="railquote" key={i}>
              <span className="qd num">{String(x.date ?? '').slice(5)}</span>
              <span className="qt">{String(x.we ?? '').slice(0, 46)}…</span>
            </div>
          ))}
        </div>
      )}

      <div className="railfoot">
        {沙?.工作区 ? <span>工作区 {沙.工作区}</span> : null}
      </div>
    </aside>
  )
}
