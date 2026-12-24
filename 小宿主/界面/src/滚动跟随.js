// 滚动跟随（2026-12-25 18:20 重写）：你往上滚，它就不跟了
//
// 病根（用户实测：「它始终在把我往底部拽，我没法正常滑动」）：
// 第一版把「跟不跟」判成「离底 120 像素内就算跟」。你滑上去 60 像素，
// 工具组一展开、屏幕外的消息一排版，视口高度就跟着变——它趁机把你贴回底部。
// 你滑多少都被拽回去，怎么滑都像没滑。是我这一版判据写松了。
//
// 现在的规矩（三条，缺一不可）：
//   1. 你往上滚（滚轮／手指／拖滚动条）→ 立刻不跟，一个像素都不贴。
//      在 wheel 事件里就定下来，不等 scroll 事件——不然同一帧的排版会抢在前面。
//   2. 你刚动过手（250 毫秒内）→ 不贴。同一帧里视口高度变了也照样不碰。
//   3. 只有「本来就在底部」才贴。往下滑回底部那一圈（48 像素）才恢复跟随。
//
// 程序自己贴的底不算「人动了」：ackTop 记的就是程序认下的位置，
// 跟它对不上才当是人在滚。

import { useCallback, useEffect, useRef } from 'react'

// 离底多远算「就在底部」。往下滑回这一圈里才恢复跟随。
export const 跟阈值 = 48
// 你刚动过手多久之内不贴底（毫秒）
const 手感窗口 = 250

export function 用滚动跟随(锚点, 可见 = true) {
  const ackTop = useRef(0)
  const following = useRef(true)
  const 首贴 = useRef(false)
  const 盒ref = useRef(null)
  const 上次顶 = useRef(0)
  const 末次动手 = useRef(0)
  const 起点指 = useRef(0)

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
    if (盒.clientHeight <= 0) return   // 藏起来了：量不出位置，别乱写
    盒.scrollTop = 盒.scrollHeight
    ackTop.current = 盒.scrollTop
    上次顶.current = 盒.scrollTop
  }, [])

  useEffect(() => {
    const 盒 = 锚点.current ? 找盒(锚点.current) : null
    if (!盒) return
    盒ref.current = 盒

    const 离底 = () => Math.max(0, 盒.scrollHeight - 盒.scrollTop - 盒.clientHeight)

    const 滚动时 = () => {
      // 程序自己贴的底不算「人动了」
      const 认位 = Math.min(ackTop.current, Math.max(0, 盒.scrollHeight - 盒.clientHeight))
      if (Math.abs(盒.scrollTop - 认位) <= 0.5) return
      const 上 = 盒.scrollTop < 上次顶.current - 2
      上次顶.current = 盒.scrollTop
      ackTop.current = 盒.scrollTop
      if (上) { following.current = false; return }          // 往上滑：立刻不跟
      if (离底() <= 跟阈值) following.current = true         // 滑回底部才恢复
    }

    const 变化 = () => {
      if (!following.current) return                          // 你走开了：一个像素都不碰
      if (Date.now() - 末次动手.current < 手感窗口) return     // 你刚动过手：不碰
      贴底(盒)
    }

    // 往上滚：当场就定「不跟」，不等 scroll 事件。
    // 差一点点（还在底部那一圈里）就别停——只是轻轻挪一下而已。
    const 滚轮 = (e) => {
      末次动手.current = Date.now()
      if (typeof e.deltaY !== 'number' || e.deltaY >= 0) return
      if (离底() + (-e.deltaY) > 跟阈值) following.current = false
    }

    const 触摸起 = (e) => {
      末次动手.current = Date.now()
      const t = e.touches && e.touches[0]
      if (t) 起点指.current = t.clientY
    }
    const 触摸动 = (e) => {
      末次动手.current = Date.now()
      const t = e.touches && e.touches[0]
      if (!t) return
      // 手指往下拖 = 视口往上走 = 往上读
      if (t.clientY > 起点指.current) following.current = false
    }

    const 按键 = (e) => {
      末次动手.current = Date.now()
      if (e.key === 'PageUp' || e.key === 'ArrowUp') following.current = false
    }

    const 动手 = () => { 末次动手.current = Date.now() }

    盒.addEventListener('scroll', 滚动时, { passive: true })
    盒.addEventListener('wheel', 滚轮, { passive: true })
    盒.addEventListener('touchstart', 触摸起, { passive: true })
    盒.addEventListener('touchmove', 触摸动, { passive: true })
    盒.addEventListener('keydown', 按键)
    盒.addEventListener('pointerdown', 动手, { passive: true })

    let 观察 = null
    if (typeof ResizeObserver === 'function') {
      观察 = new ResizeObserver(变化)
      观察.observe(盒)
      if (盒.firstElementChild) 观察.observe(盒.firstElementChild)
    }

    // 首屏落底：只来一次
    if (!首贴.current) {
      首贴.current = true
      贴底(盒)
    }

    return () => {
      盒.removeEventListener('scroll', 滚动时)
      盒.removeEventListener('wheel', 滚轮)
      盒.removeEventListener('touchstart', 触摸起)
      盒.removeEventListener('touchmove', 触摸动)
      盒.removeEventListener('keydown', 按键)
      盒.removeEventListener('pointerdown', 动手)
      if (观察) 观察.disconnect()
      if (盒ref.current === 盒) 盒ref.current = null
    }
  }, [锚点, 找盒, 贴底])

  // 切页签：藏起来的时候别动它的位置，回来时按刚才的意图接着走。
  const 上次可 = useRef(true)
  useEffect(() => {
    const 盒 = 盒ref.current
    if (上次可.current === 可见) return
    上次可.current = 可见
    if (!盒 || !可见) return
    if (following.current) 贴底(盒)
    else 盒.scrollTop = 上次顶.current
  }, [可见, 贴底])

  return {
    强制贴底: useCallback((盒) => { following.current = true; 贴底(盒) }, [贴底]),
    是否跟随: useCallback(() => following.current, []),
  }
}
