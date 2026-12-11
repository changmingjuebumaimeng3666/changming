// 挂点表（2026-12-01）：界面上的具名位置。插件往名字上挂组件，壳只管把挂的东西画出来。
// 这是「以后加功能不改主程序」的第一步。
import { useEffect, useState } from 'react'
import { 静默 } from './静默.js'

const 表 = new Map() // 槽位名 → [组件]
// 服务表（2026-12-03）：插件可以注册「能力」，壳按名字取，不认识具体实现。
const 服务表 = new Map()

/** 注册一个服务（能力）。返回卸下来的函数。 */
export function 注册服务(名, 东西) {
  服务表.set(名, 东西)
  return () => 服务表.delete(名)
}

/** 卸掉一个服务。 */
export function 卸服务(名) {
  服务表.delete(名)
}

/** 取一个服务；没有就返回 null（插件没装/装挂了）。 */
export function 取服务(名) {
  return 服务表.get(名) ?? null
}
const 听众 = new Set()

/** 往一个槽位挂组件。返回一个「卸下来」的函数。 */
export function 挂(槽位, 组件) {
  const 列 = 表.get(槽位) ?? []
  列.push(组件)
  表.set(槽位, 列)
  通知()
  return () => {
    const 现 = (表.get(槽位) ?? []).filter((x) => x !== 组件)
    表.set(槽位, 现)
    通知()
  }
}

/** 列出某个槽位挂了什么（给壳用）。 */
export function 挂了什么(槽位) {
  return 表.get(槽位) ?? []
}

function 通知() {
  for (const f of 听众) {
    try { f() } catch (e) { 静默(e, '挂点') }
  }
}

/** 壳里的槽位：把挂在这个名字上的组件都画出来。 */
export function 槽位({ 名, 外class = '', 传 = {} }) {
  const [, 设版] = useState(0)
  useEffect(() => {
    const f = () => 设版((n) => n + 1)
    听众.add(f)
    return () => 听众.delete(f)
  }, [])
  const 们 = 挂了什么(名)
  if (们.length === 0) return null
  return (
    <div className={'slot ' + 外class} data-slot={名}>
      {们.map((C, i) => <C key={i} {...传} />)}
    </div>
  )
}
