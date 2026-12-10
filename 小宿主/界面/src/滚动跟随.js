// 滚动跟随（2026-12-03 照 DSH 的 ScrollFollow 重写，不做简化）
//
// 三条事实驱动，不靠「跟不跟」这种随手改的标记：
//   1. ackTop：上一次「认定」的滚动位置。程序贴底后也会更新它，
//      所以程序滚动天然不算「用户动了」。
//   2. pending：用户动过手、但还没采样定论。这期间不贴、不判。
//   3. following：只有「采样后确认在离底 25 像素内」才为真。
//
// 采样时机：scrollend 立刻采；否则 500 毫秒后采（DSH 就是这两个时机）。

import { useCallback, useEffect, useRef } from 'react'

const 底阈值 = 25

export function 用滚动跟随(锚点) {
  const ackTop = useRef(0)
  const pending = useRef(false)
  const following = useRef(true)
  const 计时 = useRef(null)

  const 找盒 = useCallback((起点) => {
    let el = 起点
    while (el && el !== document.body) {
      const 可滚 = el.scrollHeight > el.clientHeight + 4
      if (可滚) return el
      el = el.parentElement
    }
    return document.scrollingElement || document.documentElement
  }, [])

  const 贴底 = useCallback((盒) => {
    if (!盒) return
    盒.scrollTop = 盒.scrollHeight
    ackTop.current = 盒.scrollTop
  }, [])

  useEffect(() => {
    const 盒 = 锚点.current ? 找盒(锚点.current) : null
    if (!盒) return

    const 采样 = () => {
      const 离 = 盒.scrollHeight - 盒.scrollTop - 盒.clientHeight
      following.current = 离 <= 底阈值
      pending.current = false
      ackTop.current = 盒.scrollTop
    }

    const 滚动时 = () => {
      const 离 = 盒.scrollHeight - 盒.scrollTop - 盒.clientHeight
      // 用户动过手的判定：和「上次认定的位置」差超过 0.5 像素
      const 动过 = Math.abs(盒.scrollTop - Math.min(ackTop.current, 盒.scrollHeight - 盒.clientHeight)) > 0.5
      if (!动过) return
      // 正好滚到底了：立刻恢复跟随
      if (离 < 1) { following.current = true; pending.current = false; ackTop.current = 盒.scrollTop; return }
      pending.current = true
      if (计时.current) clearTimeout(计时.current)
      计时.current = setTimeout(采样, 500)
    }

    const 手势 = () => {
      // 手势只做两件事：标 pending、取消等待中的采样。绝不在手势里改 following。
      pending.current = true
      if (计时.current) clearTimeout(计时.current)
    }

    const 松手 = () => 采样()

    const 变化 = () => {
      if (pending.current) return          // 用户还没定论：一个像素都不碰
      if (following.current) 贴底(盒)       // 只有确认在跟，才贴
    }

    盒.addEventListener('scroll', 滚动时, { passive: true })
    盒.addEventListener('scrollend', 松手)
    盒.addEventListener('wheel', 手势, { passive: true })
    盒.addEventListener('touchstart', 手势, { passive: true })
    盒.addEventListener('pointerdown', 手势, { passive: true })
    盒.addEventListener('keydown', 手势)

    let 观察 = null
    if (typeof ResizeObserver === 'function') {
      观察 = new ResizeObserver(变化)
      观察.observe(盒)
      if (盒.firstElementChild) 观察.observe(盒.firstElementChild)
    }
    // 首屏落底
    贴底(盒)

    return () => {
      盒.removeEventListener('scroll', 滚动时)
      盒.removeEventListener('scrollend', 松手)
      盒.removeEventListener('wheel', 手势)
      盒.removeEventListener('touchstart', 手势)
      盒.removeEventListener('pointerdown', 手势)
      盒.removeEventListener('keydown', 手势)
      if (观察) 观察.disconnect()
      if (计时.current) clearTimeout(计时.current)
    }
  }, [锚点, 找盒, 贴底])

  return { 强制贴底: useCallback((盒) => { following.current = true; pending.current = false; 贴底(盒) }, [贴底]) }
}
