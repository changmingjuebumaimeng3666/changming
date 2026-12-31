// 检查点（2026-12-27）：页面、对话条、确认框共用的小工具。
// 检查点是宿主级文件安全网：自动前像、手动打点、确认后往回退；不是 Git，也不替用户做决定。
import { 接口 } from './接口.js'

const 订户们 = new Set()

/** 宿主通过当前 SSE 推来的检查点事件（建档/更新/退回/工具要确认）。 */
export function 发检查点事件(事件) {
  for (const 订 of [...订户们]) {
    try { 订(事件) } catch { /* 一个组件挂不能影响别的 */ }
  }
}

/** 订阅检查点事件；返回退订函数。 */
export function 订检查点(回) {
  订户们.add(回)
  return () => { 订户们.delete(回) }
}

/** 调检查点接口：非 2xx 或 ok:false 都抛成带人话的 Error。
 *  选项.允许失败=true：只认 HTTP 状态，顶层 ok:false 不抛——退回是逐项的，
 *  部分失败也要把 result 明细带回来逐条列，不能只给一句「接口失败」丢掉明细。 */
export async function 调检查点(路径, 体, 选项 = {}) {
  let r
  try {
    r = await fetch(接口(路径), 体 === undefined ? undefined : {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(体),
    })
  } catch (e) {
    throw new Error('连不上宿主的检查点接口：' + String(e?.message ?? e))
  }
  let d
  try { d = await r.json() } catch { throw new Error('宿主的检查点接口回了一份看不懂的东西') }
  if (!r?.ok || (d?.ok === false && 选项?.允许失败 !== true)) throw new Error(String(d?.error ?? d?.错误 ?? ('检查点接口失败（' + (r?.status ?? '?') + '）')))
  return d
}

export const 类名表 = { auto: '自动', manual: '手动', safety: '退前保护', cmd: '命令' }
export const 动作表 = { restore: '恢复', delete: '删除', noop: '不变' }

export function 时字(t) {
  const d = new Date(t)
  if (Number.isNaN(d.getTime())) return ''
  const 两 = (n) => String(n).padStart(2, '0')
  return `${d.getMonth() + 1}-${两(d.getDate())} ${两(d.getHours())}:${两(d.getMinutes())}`
}

export function 近字(t) {
  const n = new Date(t).getTime()
  if (!Number.isFinite(n)) return ''
  const 秒 = Math.max(0, Math.floor((Date.now() - n) / 1000))
  if (秒 < 60) return '刚刚'
  if (秒 < 3600) return Math.floor(秒 / 60) + ' 分钟前'
  if (秒 < 86400) return Math.floor(秒 / 3600) + ' 小时前'
  return 时字(t)
}

export function 字节字(n) {
  const v = Number(n) || 0
  if (v < 1024) return v + ' B'
  if (v < 1024 * 1024) return (v / 1024).toFixed(1) + ' KB'
  if (v < 1024 * 1024 * 1024) return (v / 1024 / 1024).toFixed(1) + ' MB'
  return (v / 1024 / 1024 / 1024).toFixed(2) + ' GB'
}

export function 文件名(p) {
  const s = String(p ?? '')
  return s.split(/[\\/]/).filter(Boolean).pop() || s
}

export function 跳因(r) {
  const s = String(r ?? '')
  if (s === 'external_changed') return '预览后又被外部改动'
  if (s === '敏感文件') return '敏感文件不保存'
  if (s.includes('太大')) return s
  if (s.includes('太多')) return s
  if (s.includes('排除')) return '按规则排除'
  return s || '跳过'
}

export function 动作类(a) {
  if (a === 'restore') return '恢复'
  if (a === 'delete') return '删除'
  return '不变'
}
