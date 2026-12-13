// 状态右栏（2026-12-13 定调「素面」第 2 步）
// 常驻在对话页右边的一条窄栏。回答老大随时会问的那几件事：
// 它现在在干什么、跑在哪一档、今天花了多少、还悬着什么。
// 数据走 /rail 一次取全（后端那条路由跟 /sandbox、/plugin-tier 同源）。
//
// 排版照定调稿：每块上面一条发丝线，块标题小而淡，
// 数字用大号等宽体摆在那儿，一眼扫得下去。
import { useState, useEffect, useCallback } from 'react'
import { 接口 } from './接口.js'
import { 用数据, 取一次 } from './状态.js'
import { 静默 } from './静默.js'

const 档名 = { 'read-only': '仅可查看', 'workspace-write': '工作区内修改', full: '完全权限' }

/** 秒数摆成 m:ss（定调稿里是「1:12」）。 */
function 时长(秒) {
  const n = Math.max(0, Math.round(Number(秒) || 0))
  const 分 = Math.floor(n / 60)
  const 余 = n % 60
  return 分 + ':' + String(余).padStart(2, '0')
}

/** 一行「名 —— 值」。右栏里到处是这个。 */
function 行({ 名, 值, 弱, 好 }) {
  return (
    <div className="railkv">
      <span className="k">{名}</span>
      <span className={'v' + (弱 ? ' weak' : 好 ? ' ok' : '')}>{值}</span>
    </div>
  )
}

/** 块标题。定调稿里是 11px 的淡字。 */
function 头({ 文 }) {
  return <div className="railh">{文}</div>
}

/** 发丝线。定调稿里每一块之间都有一条。 */
function 线() {
  return <div className="railhr" />
}

/** 下次醒还有多久（心跳自己定的时刻，活的）。 */
function 醒文本(毫秒) {
  const n = Number(毫秒 ?? 0)
  if (!n) return '没定'
  const 差 = Math.round((n - Date.now()) / 60000)
  if (差 <= 0) return '该醒了'
  if (差 < 60) return '还有 ' + 差 + ' 分钟'
  const d = new Date(n)
  const p = (v) => String(v).padStart(2, '0')
  return p(d.getHours()) + ':' + p(d.getMinutes()) + ' 醒'
}

/** 刚才那句话是什么时候说的。
 * 右栏每五秒拉一次，所以这个「几分钟前」自己会走。
 */
function 相对时间(毫秒) {
  const n = Number(毫秒 ?? 0)
  if (!n) return '不知何时'
  const 差 = Date.now() - n
  if (差 < 60000) return '刚刚'
  const 分 = Math.floor(差 / 60000)
  if (分 < 60) return 分 + ' 分钟前'
  const 时 = Math.floor(分 / 60)
  if (时 < 24) return 时 + ' 小时前'
  const d = new Date(n)
  return (d.getMonth() + 1) + '-' + String(d.getDate()).padStart(2, '0')
}

/** 今日归档里新增了几条。 */
function 今日块({ 今日 }) {
  if (!今日) return null
  const 归档 = Number(今日.归档 ?? 0)
  const 说了 = Number(今日.说了 ?? 0)
  const 心跳次数 = Number(今日.心跳次数 ?? 0)
  const 下次醒 = Number(今日.下次醒 ?? 0)
  return (
    <div>
      <头 文="今日" />
      <行 名="说了" 值={说了 + ' 句'} />
      <行 名="心跳" 值={心跳次数 + ' 次'} />
      <行 名="归档" 值={归档 + ' 条'} />
      {/* 心情那一行 2026-12-13 撤了：老大说不要。
          它接的是当天那条天摘要的「当时什么味」，本来是想让它活起来，
          但右栏已经够挤了，这一格不如空着。 */}
      <行 名="下次醒" 值={醒文本(下次醒)} />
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
      <头 文={'待办 · ' + 待办们.length} />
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
  // 右栏得自己会动（2026-12-13）：以前只在进页面时取一次，数字全是死的——
  // 「0:00 这一轮」永远停在那儿。每 5 秒取一次，这一轮秒数、说了几句、归档几条都会跟着变。
  useEffect(() => {
    if (typeof globalThis.fetch !== 'function') return
    const 表 = setInterval(() => { 取一次('右栏', '/rail', { 保鲜: 0 }) }, 5000)
    return () => clearInterval(表)
  }, [])
  // 朗读状态（2026-12-13）：语音插件在 Electron 的渲染进程里，把状态挂在 window 上。
  const [念着, 设念着] = useState(false)
  useEffect(() => {
    const 看 = () => {
      try { 设念着(globalThis.__念状态?.()?.在念 === true) } catch (e) { 设念着(false) }
    }
    看()
    const 表 = setInterval(看, 1000)
    return () => clearInterval(表)
  }, [])
  // 上下文用量走共享状态（跟底部那颗气泡同一份，别自己再算一遍）。
  const { 数据: 用量数 } = 用数据('上下文用量', '/usage')
  const [近话, 设近话] = useState([])
  // 最近说过的话：真·对话记录最近三句（2026-12-13）。
  // 以前读的是记忆时间线，停在 12-07 不动——那是「记忆」，不是「刚才说过的话」。
  const 拉话 = useCallback(async () => {
    try {
      const r = await fetch(接口('/recent-sayings'))
      if (!r.ok) return
      const d = await r.json()
      if (d.ok === true) 设近话(d.条 ?? [])
    } catch (e) { 静默(e, '右栏') }
  }, [])
  // 最近说过：以前只拉一次，等于死的（2026-12-13）。跟右栏一个节奏，五秒一次。
  useEffect(() => {
    拉话()
    const 表 = setInterval(拉话, 5000)
    return () => clearInterval(表)
  }, [拉话])

  const 沙 = 数据?.沙箱 ?? null
  const 插件档 = String(数据?.插件档 ?? '')
  const 命令行档 = String(数据?.命令行档 ?? '')
  const 缺口们 = Array.isArray(数据?.缺口) ? 数据.缺口 : []
  const 本轮 = 数据?.本轮 ?? { 在跑: false, 秒: 0, 上一轮秒: 0 }
  // 跑着就显示这一轮（秒数会动），闲着就显示上一轮跑了多久——
  // 不再显示一个永远不动的 0:00。
  const 本轮秒 = 本轮.在跑 === true ? Number(本轮.秒 ?? 0) : Number(本轮.上一轮秒 ?? 0)
  const 窗口 = Number(用量数?.窗口) || 1000000
  const 上下文 = Number(用量数?.已用) || Number(用量?.上下文) || 0
  const 占比 = 窗口 > 0 ? Math.min(100, Math.round((上下文 / 窗口) * 100)) : null
  const 档文字 = 沙 ? (沙.开 === false ? '完全权限' : (档名[沙.模式] ?? 沙.模式)) : ''

  return (
    <aside className="rail">
      {/* 顶头：它是谁，现在什么状态（定调稿里是「长命 · 空闲」） */}
      <div className="railtop">
        <span className="railname">长命</span>
        <span className="railsep">·</span>
        <span className="railstate">{忙 ? (状态 || '在忙') : '空闲'}</span>
      </div>

      {/* 这一轮跑了多久 */}
      <div>
        <div className="railstat">
          <span className="big num">{时长(本轮秒)}</span>
          <span className="lab">{本轮.在跑 === true ? '这一轮' : '上一轮'}</span>
        </div>
      </div>

      <线 />

      {占比 !== null && (
        <div>
          <头 文="上下文" />
          <div className="railstat">
            <span className="big num">{上下文 >= 10000 ? Math.round(上下文 / 10000) + ' 万' : 上下文}</span>
            <span className="lab">{占比}%</span>
          </div>
          <div className="railmeter"><i style={{ width: 占比 + '%' }} /></div>
        </div>
      )}

      <线 />

      <div>
        <头 文="档位" />
        <行 名="沙箱" 值={档文字 || '读不到'} 好={!!沙 && 沙.开 !== false} 弱={!沙 || 沙.开 === false} />
        <行 名="外来代码" 值={插件档 || '无外来插件'} />
        <行 名="命令行" 值={命令行档 || '没探过'} 好={命令行档 === '沙箱'} 弱={命令行档 !== '' && 命令行档 !== '沙箱'} />
        <行 名="这台机器" 值={缺口们.length === 0 ? '全好' : '还差 ' + 缺口们.length + ' 件'} 弱={缺口们.length > 0} />
        <行 名="朗读" 值={念着 ? '正在念' : '闲着'} 好={念着} />
      </div>

      <线 />

      <今日块 今日={数据?.今日} />

      <线 />

      <待办块 待办们={数据?.待办们} />

      {近话.length > 0 && (
        <>
          <线 />
          <div>
            <头 文="最近说过" />
            {近话.map((x, i) => (
              <div className="railquote" key={i}>
                <span className="qd num">{相对时间(x.时间)}</span>
                <span className="qt">
                  <span className="qw">{x.谁}</span>
                  {String(x.文 ?? '').slice(0, 44)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="railfoot">
        {沙?.工作区 ? <span>工作区 {沙.工作区}</span> : null}
      </div>
    </aside>
  )
}
