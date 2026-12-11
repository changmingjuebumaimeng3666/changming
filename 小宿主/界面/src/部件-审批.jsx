// 审批卡（2026-12-02 照 DSH）：不弹窗，直接长在对话里。
// 一行状态 → 一句说明 → 要碰的路径 → 两个按钮；点完就地变成结果，不再能点。
import { useState } from 'react'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'

export function 审批卡({ 件 }) {
  const [态, 设态] = useState('等') // 等 | 允许 | 拒绝
  const 路径们 = Array.isArray(件.路径们) ? 件.路径们 : (Array.isArray(件.路径) ? 件.路径 : [])

  const 回 = async (允许) => {
    设态(允许 ? '允许' : '拒绝')
    try {
      await fetch(接口('/approve'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: 件.id, 允许 }),
      })
    } catch (e) { 静默(e, '部件-审批') }
  }

  return (
    <div className={'appcard ' + (态 === '等' ? '' : 'done')}>
      <div className="apphead">
        <i className={'appdot ' + 态} />
        {态 === '等' ? '等待审批' : 态 === '允许' ? '已允许这一次' : '已拒绝'}
      </div>
      <div className="appbody">
        工具 <b>{件.工具}</b> 想动地盘外的东西{件.原因 ? '：' + 件.原因 : '。'}
      </div>
      {路径们.length > 0 && <pre className="appcode">{路径们.join('\n')}</pre>}
      {态 === '等' && (
        <div className="appactions">
          <button className="appno" onClick={() => 回(false)}>拒绝</button>
          <button className="appyes" onClick={() => 回(true)}>允许一次</button>
        </div>
      )}
    </div>
  )
}
