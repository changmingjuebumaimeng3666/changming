// 收件（2026-12-05 从 部件-对话 抽出来的钩子；2026-12-25 加「点附件预览」）
// 拖和粘贴共用一条路：壳里能拿到真实路径就直接引用，拿不到就上传到地盘换路径。
// 图最多留四张，其他文件最多六个——多了会把账本和上下文撑爆。
// 点附件卡片预览时：原路径直接能看就看；看不了（如桌面文件在允许根外）才懒拷一份到 工作篮\附件。
import { useState } from 'react'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'

export function use收件(通知状态, 开预览) {
  const [图片们, 设图片们] = useState([])
  const [文件们, 设文件们] = useState([])

  /** 把 File 传一份到 工作篮\附件，回 { 路径, 名 }；失败回 null。 */
  const 传一份 = async (f1) => {
    const 是图 = String(f1?.type || '').startsWith('image/')
    const 名 = f1?.name && f1.name !== 'image.png' ? f1.name : ('粘贴-' + Date.now() + (是图 ? '.png' : '.bin'))
    try {
      const 缓冲 = await f1.arrayBuffer()
      const r = await fetch(接口('/upload'), {
        method: 'POST',
        headers: { 'content-type': 'application/octet-stream', 'x-file-name': encodeURIComponent(名) },
        body: 缓冲,
      })
      const d = await r.json()
      if (!d || !d.ok) { 通知状态('附件传不上去：' + (d?.错误 ?? '')); return null }
      return { 路径: d.路径, 名: d.名 ?? 名 }
    } catch (err) {
      通知状态('附件传不上去：' + (err?.message ?? err))
      return null
    }
  }

  const 收件 = async (件们) => {
    if (件们.length === 0) return
    for (const f1 of 件们) {
      const 是图 = String(f1.type || '').startsWith('image/')
      // 在桌面壳里能拿到真实路径：有就先引用原文件（聊天照旧用原路径；预览时再看要不要拷）
      let 真路 = ''
      try { 真路 = window?.壳?.本机路径?.(f1) ?? '' } catch (e) { 静默(e, '收件') }
      if (真路 !== '') {
        const 名0 = f1.name || 真路.split(/[\\/]/).pop() || '文件'
        const 项 = { 路径: 真路, 名: 名0, 文件: f1 }
        if (是图) 设图片们((旧) => [...旧, 项].slice(0, 4))
        else 设文件们((旧) => [...旧, 项].slice(0, 6))
        continue
      }
      const 上 = await 传一份(f1)
      if (上 === null) continue
      const 项 = { 路径: 上.路径, 名: 上.名 }
      if (是图) 设图片们((旧) => [...旧, 项].slice(0, 4))
      else 设文件们((旧) => [...旧, 项].slice(0, 6))
    }
  }

  /** 点附件卡片：在工作台开预览。原路径看不了就懒拷一份到附件目录（只拷一次）。 */
  const 预览附件 = async (项) => {
    if (!项 || typeof 开预览 !== 'function') return
    const 名 = 项.名 || ''
    if (项.预览路径) { await 开预览(项.预览路径, '我', { 标题: 名 }); return }
    if (项.路径) {
      const 好 = await 开预览(项.路径, '我', { 静默: true, 标题: 名 })
      if (好) return
    }
    if (!项.文件) return
    const 上 = await 传一份(项.文件)
    if (上 === null) return
    const 补 = (旧) => 旧.map((x) => (x === 项 ? { ...x, 预览路径: 上.路径 } : x))
    设文件们(补)
    设图片们(补)
    await 开预览(上.路径, '我', { 标题: 名 })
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

  return { 图片们, 设图片们, 文件们, 设文件们, 收件, 粘贴进来, 拖进来, 预览附件 }
}
