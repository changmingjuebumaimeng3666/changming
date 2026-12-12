// 头像（2026-12-02）：独立小件，不塞进主渲染。
// 长命用固定那张；老大默认是蓝鲸头像，点一下能换（换完存本地路径，不进账本）。
import { useState } from 'react'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'

// v2：作废旧键（2026-12-02），旧的失效路径曾经把默认蓝鲸顶掉
const 键 = '我的头像路径_v2'

export function 头像({ 是它 }) {
  const [我的, 设我的] = useState(() => {
    try { return localStorage.getItem(键) ?? '' } catch { return '' }
  })
  const [忙, 设忙] = useState(false)

  const 源 = 我的 !== ''
    ? 接口('/file?path=' + encodeURIComponent(我的))
    : '/头像-老大.svg'

  const 选 = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    设忙(true)
    try {
      const 名 = '头像-' + Date.now() + '.' + (f.name.split('.').pop() || 'png')
      const r = await fetch(接口('/upload'), {
        method: 'POST',
        headers: { 'x-file-name': encodeURIComponent(名) },
        body: f,
      })
      const j = await r.json()
      const 路 = j?.路径 ?? j?.path ?? ''
      if (路 !== '') {
        try { localStorage.setItem(键, 路) } catch (e) { 静默(e, '部件-头像') }
        设我的(路)
      }
    } catch (e) { 静默(e, '部件-头像') } finally { 设忙(false) }
  }

  // 两边都能点：长命那张点开也能看大图；老大那张点开就是换头像
  if (是它) {
    return <img className="avatar" src="/头像-长命.png" alt="长命" />
  }

  return (
    <label className={'avatar avlabel' + (忙 ? ' busy' : '')} title="点一下换你的头像">
      <input type="file" accept="image/*" onChange={选} style={{ display: 'none' }} />
      <img
        className="avatar"
        src={源}
        alt="老大"
        onError={() => { try { localStorage.removeItem(键) } catch (e) { 静默(e, '部件-头像') }; 设我的('') }}
      />
    </label>
  )
}


