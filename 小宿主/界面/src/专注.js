// 专注模式（2026-12-05 从 部件-对话 抽出来的钩子）
// 0 正常，1 收右栏，2 右栏和侧栏都收。记在 localStorage，重开还是上次那样。
// Esc 退回 0；级 2 时给 body 挂 zen 类（布局靠 CSS，不靠这里改结构）。
import { useState, useCallback, useEffect } from 'react'
import { 静默 } from './静默.js'

export function use专注() {
  const [专注, 设专注] = useState(() => {
    try { return Math.min(2, Math.max(0, Number(localStorage.getItem('专注级') ?? 0) || 0)) } catch { return 0 }
  })

  const 改专注 = useCallback((级) => {
    const v = Math.min(2, Math.max(0, 级))
    设专注(v)
    try { localStorage.setItem('专注级', String(v)) } catch (e) { 静默(e, '专注') }
    try { document.body.classList.toggle('zen', v >= 2) } catch (e) { 静默(e, '专注') }
  }, [])

  // Esc 退出专注
  useEffect(() => {
    const 按 = (e) => { if (e.key === 'Escape') 改专注(0) }
    document.addEventListener('keydown', 按)
    return () => document.removeEventListener('keydown', 按)
  }, [改专注])

  // 页面刚开时把侧栏也收好
  useEffect(() => {
    try { document.body.classList.toggle('zen', 专注 >= 2) } catch (e) { 静默(e, '专注') }
  }, [专注])

  return { 专注, 改专注 }
}
