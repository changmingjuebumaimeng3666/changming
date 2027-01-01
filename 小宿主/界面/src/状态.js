// 状态层（2026-12-12）：React 那边的口子。
// 核心逻辑在 状态仓.js（不依赖 React，能单测）；这里只做三件事：
//   · 把「键 + 地址」变成一个 hook；
//   · 默认用 fetch 取 JSON；
//   · 出错走 静默，不让一个取数失败把整块界面带走。

import { useSyncExternalStore, useEffect, useCallback } from 'react'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'
import { 订阅, 读, 写, 作废, 载入, 起轮询 } from './状态仓.js'

/** 默认取数器：取 JSON；不 ok 就抛，让仓记下错。 */
async function 取JSON(地址) {
  const r = await fetch(接口(地址))
  if (!r.ok) throw new Error(地址 + ' 回了 ' + r.status)
  return r.json()
}

/** 取一次（不订阅）：给「我要马上拿到」的地方用，比如启动时、点刷新。 */
export function 取一次(键, 地址, 选项) {
  return 载入(键, () => 取JSON(地址), 选项).catch((e) => {
    静默(e, '状态层-' + 键)
    return null
  })
}

/**
 * 用数据：同一个键全界面只取一次；谁改了作废一下，看着它的人自动跟着变。
 *
 * @param {string} 键 仓里的键，比如 '模型表'
 * @param {string} 地址 相对接口地址，比如 '/models'
 * @param {{保鲜?: number, 依赖?: any, 轮询?: number}} 选项 保鲜：多少毫秒内不重取；依赖：变了就重取；轮询：多少毫秒自己取一次（0 = 不轮询）
 * @returns {{数据:any, 错:Error|null, 加载中:boolean, 时刻:number, 重取:() => Promise<any>}}
 */
export function 用数据(键, 地址, 选项 = {}) {
  const 快照 = useSyncExternalStore(订阅, () => 读(键))
  const 保鲜 = Number(选项.保鲜 ?? 0)
  const 依赖 = 选项.依赖 ?? ''
  const 轮询 = Number(选项.轮询 ?? 0)

  useEffect(() => {
    取一次(键, 地址, { 保鲜 })
  }, [键, 地址, 保鲜, 依赖])

  // 轮询（2027-01-01）：有些数得自己会动。侧栏的「对话/记忆」数的是当前会话——
  // 换会话、聊完一轮都会变。以前只在挂载时取一次，那个数就一直停在那儿（曾经停在 0）。
  // 别的页面（右栏、顶栏）早就会动了，侧栏这条是漏网的。
  useEffect(() => {
    if (typeof globalThis.fetch !== 'function') return undefined
    return 起轮询(轮询, () => { 取一次(键, 地址, { 保鲜 }) })
  }, [键, 地址, 保鲜, 轮询])

  const 重取 = useCallback(() => 取一次(键, 地址, { 强制: true }), [键, 地址])

  return { ...快照, 重取 }
}

/** 写数据：已经知道结果了（比如刚改完），直接放进仓里，别人立刻跟着变。 */
export function 写数据(键, 数据) {
  return 写(键, { 数据, 错: null, 时刻: Date.now() })
}

/** 作废数据：下次有人要就重取。 */
export function 作废数据(键) {
  作废(键)
}
