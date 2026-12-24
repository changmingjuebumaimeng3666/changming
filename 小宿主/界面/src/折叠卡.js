// 折叠卡的开合（2026-12-24）
//
// 为什么不能写 <details open={开} onToggle={回写}>：
// 浏览器在 open 被改的时候也会发 toggle，回写回来的值就成了「用户手动值」，
// 而手动值优先级最高——于是点过一次「全展开」，每张卡的手动值都成了 true，
// 再点「全收起」就再也收不回去了（全局开关被手动值压死）。
//
// 规矩只有一条：全局开关（全展开 / 全收起）一变，就以它为准，手动值作废。
// 平时没人动过全局开关，才用卡片自己的默认（失败的卡默认展开）。
//
// 点击也不交给浏览器：summary 上 preventDefault，自己改状态。
// 不然浏览器先改了 open 再发 toggle，又回到「手动值锁死」那条老路上。
import { useState } from 'react'

/**
 * @param {boolean} 默认开 没人动过时这张卡该不该开（失败的卡传 true）
 * @param {boolean} 全量 这条消息的「全展开 / 全收起」总开关
 * @returns {{开: boolean, 切换: (事件?: { preventDefault?: () => void }) => void}}
 */
export function use折叠卡(默认开, 全量) {
  const [手开, 设手开] = useState(null)
  const [上次全量, 设上次全量] = useState(全量)
  // 全局开关变了：以它为准。写在渲染期（不是 useEffect），React 会当场重画一遍，不闪。
  if (上次全量 !== 全量) {
    设上次全量(全量)
    设手开(全量)
  }
  const 开 = 手开 === null ? 默认开 : 手开
  const 切换 = (事件) => {
    事件?.preventDefault?.()
    设手开(!开)
  }
  return { 开, 切换 }
}