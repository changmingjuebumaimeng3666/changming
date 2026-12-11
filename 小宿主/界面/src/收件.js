// 收件（2026-12-05 从 部件-对话 抽出来的钩子）
// 拖和粘贴共用一条路：壳里能拿到真实路径就直接引用，拿不到就上传到地盘换路径。
// 图最多留四张，其他文件最多六个——多了会把账本和上下文撑爆。
import { useState } from 'react'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'

export function use收件(通知状态) {
  const [图片们, 设图片们] = useState([])
  const [文件们, 设文件们] = useState([])

  const 收件 = async (件们) => {
    if (件们.length === 0) return
    for (const f1 of 件们) {
      const 是图 = String(f1.type || '').startsWith('image/')
      // 在桌面壳里能拿到真实路径：有就不拷、直接引用原文件
      try {
        const 真路 = window?.壳?.本机路径?.(f1) ?? ''
        if (真路 !== '') {
          const 名0 = f1.name || 真路.split(/[\\/]/).pop() || '文件'
          if (是图) 设图片们((旧) => [...旧, { 路径: 真路, 名: 名0 }].slice(0, 4))
          else 设文件们((旧) => [...旧, { 路径: 真路, 名: 名0 }].slice(0, 6))
          continue
        }
      } catch (e) { 静默(e, '收件') }
      const 名 = f1.name && f1.name !== 'image.png' ? f1.name : ('粘贴-' + Date.now() + (是图 ? '.png' : '.bin'))
      try {
        const 缓冲 = await f1.arrayBuffer()
        const r = await fetch(接口('/upload'), {
          method: 'POST',
          headers: { 'content-type': 'application/octet-stream', 'x-file-name': encodeURIComponent(名) },
          body: 缓冲,
        })
        const d = await r.json()
        if (!d.ok) { 通知状态('粘贴传不上去：' + (d.错误 ?? '')); continue }
        if (是图) 设图片们((旧) => [...旧, { 路径: d.路径, 名: d.名 }].slice(0, 4))
        else 设文件们((旧) => [...旧, { 路径: d.路径, 名: d.名 }].slice(0, 6))
      } catch (err) {
        通知状态('粘贴失败：' + err.message)
      }
    }
  }

  const 粘贴进来 = (e) => {
    const 件们 = [...(e.clipboardData?.files ?? [])].filter(Boolean)
    if (件们.length === 0) return
    e.preventDefault()
    void 收件(件们)
  }

  // 拖文件进对话框：松手就上传，返回本机路径
  const 拖进来 = (e) => {
    const 件们 = [...(e.dataTransfer?.files ?? [])].filter(Boolean)
    if (件们.length === 0) return
    e.preventDefault()
    void 收件(件们)
  }

  return { 图片们, 设图片们, 文件们, 设文件们, 收件, 粘贴进来, 拖进来 }
}
