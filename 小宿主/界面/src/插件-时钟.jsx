// 第一个界面插件（2026-12-01）：挂在侧栏底部的时钟。
// 它不碰主程序，只调一次「挂」——这就是以后加面板的样子。
import { useEffect, useState } from 'react'
import { 挂 } from './挂点.jsx'

function 时钟() {
  const [现在, 设现在] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => 设现在(new Date()), 1000 * 20)
    return () => clearInterval(t)
  }, [])
  const 时 = 现在.toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit' })
  return <div className="clockplug">现在 {时}</div>
}

/** 装/卸：壳启动时调一次。 */
export function 装时钟() {
  return 挂('侧栏底部', 时钟)
}
