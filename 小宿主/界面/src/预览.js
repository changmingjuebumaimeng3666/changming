// 预览面板的状态（2026-12-05 从 部件-对话 抽出来的钩子）
// 管三件事：打开哪份、面板开没开、面板多宽；宽度写进 CSS 变量 --pw，让整页往左让。
// 不自动恢复（2026-12-01 的教训：个别浏览器状态下会把整页弄白），只记住上次的路径。
import { useState, useEffect, useCallback } from 'react'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'

export function use预览(通知状态) {
  const [预览, 设预览] = useState(null)
  const [开面板, 设开面板] = useState(false)
  const [预览宽, 设预览宽] = useState(() => {
    const n = Number(localStorage.getItem('预览宽'))
    return Number.isFinite(n) && n >= 260 && n <= 1400 ? n : 460
  })

  // 预览占多宽，整页就往左让多少（用 CSS 变量，不动结构）
  useEffect(() => {
    const 开 = (开面板 || 预览 !== null) ? 预览宽 + 'px' : '0px'
    document.documentElement.style.setProperty('--pw', 开)
  }, [预览, 预览宽, 开面板])

  // 预览开着的时候，右边那条状态栏收掉（2026-12-13 老大点名）。
  // 为什么：预览是浮在右边的固定面板，右栏还占着 280——两块挤在一起，
  // 谁也看不清，而且中间空出一条谁都不管的带子。收掉右栏，位置让给预览。
  // 用根节点上的标记，不用往下传参——预览状态在对话页里，右栏在壳的外头。
  useEffect(() => {
    const 根 = document.documentElement
    if (开面板 || 预览 !== null) 根.setAttribute('data-预览', '开')
    else 根.removeAttribute('data-预览')
    return () => { 根.removeAttribute('data-预览') }
  }, [预览, 开面板])

  const 开预览 = useCallback(async (路径) => {
    try {
      const r = await fetch(接口('/preview?path=') + encodeURIComponent(路径))
      const d = await r.json()
      if (!d.ok) { 通知状态(d.错误 ?? '打不开'); return }
      设预览(d)
      try { localStorage.setItem('预览路径', 路径) } catch (e) { 静默(e, '预览') }
      try { localStorage.setItem('预览宽', String(预览宽)) } catch (e) { 静默(e, '预览') }
    } catch (e) { 通知状态('打不开：' + e.message) }
  }, [通知状态, 预览宽])

  return { 预览, 设预览, 开面板, 设开面板, 预览宽, 设预览宽, 开预览 }
}
