// 新版本提示条（2026-12-13，M5-f 配套）
// 为什么要有：壳里的窗口不会自己刷新。老大手动起宿主、自己开窗口，
// 我这边把包换掉之后，他看到的还是旧界面——上一回就误判成「界面没变化」。
// 这条自己盯：宿主那边的 bundle.js 换了新的，就提示一句「有新界面了，点这里换」。
// 换的动作就是 location.reload()——壳里 F5 不管用，但页面自己 reload 管用
// （侧栏那个刷新按钮就是同一个动作）。
import { useEffect, useState } from 'react'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'

/** 本页载入时那个 bundle 的版本号（宿主给 bundle.js 加的 ?v= 时间戳）。 */
function 本页版本() {
  try {
    const 脚本 = Array.from(document.querySelectorAll('script[src]')).find((x) => x.src.includes('bundle.js'))
    if (!脚本) return 0
    const 问 = 脚本.src.split('?')[1]
    if (!问) return 0
    const 戳 = 问.split('&').find((x) => x.startsWith('v='))
    return 戳 ? Number(戳.slice(2)) || 0 : 0
  } catch (e) { 静默(e, '新版本') ; return 0 }
}

export function 新版本条() {
  const [有新, 设有新] = useState(false)

  useEffect(() => {
    const 本页 = 本页版本()
    let 停了 = false
    const 看 = async () => {
      try {
        const r = await fetch(接口('/build'), { cache: 'no-store' })
        if (!r.ok) return
        const d = await r.json()
        if (d.ok !== true) return
        const 服务器 = Number(d.版本) || 0
        // 服务器那边没版本号（读不到包），就当没有新版本，不乱提示。
        if (服务器 === 0) return
        // 本页版本是 0（没读到戳）也不提示——宁可漏报，不要误报。
        if (本页 !== 0 && 服务器 !== 本页 && !停了) 设有新(true)
      } catch (e) { 静默(e, '新版本') }
    }
    看()
    const 钟 = setInterval(看, 20000)
    return () => { 停了 = true; clearInterval(钟) }
  }, [])

  if (!有新) return null
  return (
    <div className="newver">
      <span>有新界面了</span>
      <button className="newverb" onClick={() => { try { location.reload() } catch (e) { 静默(e, '新版本') } }}>
        点这里换
      </button>
      <button className="newverb ghost" onClick={() => 设有新(false)} title="先不换">稍后</button>
    </div>
  )
}
