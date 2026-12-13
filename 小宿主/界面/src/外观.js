// 外观（2026-12-05 从 App 抽出来的钩子）
// 侧栏宽度、字号、字体三样，都记在浏览器里，改完立刻生效（写 CSS 变量，不动结构）。
import { useState, useEffect } from 'react'

const 字体表 = {
  system: '-apple-system, "Segoe UI", "Microsoft YaHei UI", system-ui, sans-serif',
  黑体: '"Microsoft YaHei", "PingFang SC", sans-serif',
  宋体: '"SimSun", "Songti SC", serif',
  楷体: '"KaiTi", "Kaiti SC", serif',
  等宽: 'ui-monospace, Consolas, "Cascadia Mono", monospace',
}

export function use外观() {
  // 侧边栏宽度：可拖，记在浏览器里
  // 2026-12-12：默认从 268 收到 232（紧凑档）。老用户浏览器里存着旧的 268，
  // 用版本标记盖掉——不然样式表改了宽度，他那边看着没变。
  const [侧宽, 设侧宽] = useState(() => {
    const 旧的 = Number(localStorage.getItem('侧宽')) || 268
    if (localStorage.getItem('侧宽档') !== 'v2') {
      localStorage.setItem('侧宽档', 'v2')
      localStorage.setItem('侧宽', '232')   // 要写回新值：删了不写，下次加载又弹回 268
      return 232
    }
    return 旧的
  })

  const 拖侧栏 = (e) => {
    e.preventDefault()
    const 起 = e.clientX
    const 初 = 侧宽
    const 动 = (ev) => {
      const 新 = Math.min(460, Math.max(180, 初 + ev.clientX - 起))
      设侧宽(新)
      document.documentElement.style.setProperty('--side', 新 + 'px')
    }
    const 停 = () => {
      document.removeEventListener('mousemove', 动)
      document.removeEventListener('mouseup', 停)
      localStorage.setItem('侧宽', String(Number(document.documentElement.style.getPropertyValue('--side').replace('px', '')) || 268))
    }
    document.addEventListener('mousemove', 动)
    document.addEventListener('mouseup', 停)
  }

  // 字号、字体
  // 2026-12-12：默认从 15 收到 14（老大定的「紧凑」档）。
  // 老用户浏览器里存着旧的 15，这里用一个版本标记把它盖掉——不然改了他那边看着没变。
  const [字号, 设字号] = useState(() => {
    const 旧的 = Number(localStorage.getItem('字号')) || 15
    if (localStorage.getItem('字号档') !== 'v2') {
      localStorage.setItem('字号档', 'v2')
      localStorage.setItem('字号', '14')     // 同样：要写回新值
      return 14
    }
    return 旧的
  })
  const [字体, 设字体] = useState(() => localStorage.getItem('字体') || 'system')

  useEffect(() => {
    document.documentElement.style.setProperty('--fs-chat', 字号 + 'px')
    localStorage.setItem('字号', String(字号))
  }, [字号])

  useEffect(() => {
    document.documentElement.style.setProperty('--font-chat', 字体表[字体] ?? 字体表.system)
    localStorage.setItem('字体', 字体)
  }, [字体])

  useEffect(() => {
    document.documentElement.style.setProperty('--side', 侧宽 + 'px')
  }, [侧宽])

  return { 侧宽, 设侧宽, 拖侧栏, 字号, 设字号, 字体, 设字体 }
}
