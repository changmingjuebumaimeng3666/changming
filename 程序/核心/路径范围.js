// 路径范围（2026-12-10）
// 五套「路径在不在允许的根里」收口到这一个函数。
// 统一口径：
//   1. 大小写不敏感——Windows 文件系统本就不分大小写，分大小写反而会把同一路径误拦。
//   2. 边界齐全——根本身、根的子目录、末尾斜杠都算。
//   3. 分隔符统一用系统的 sep。
// 符号链接不在这里管：那是执行器层的防逃逸（realpath），调用方各自保留。
//
// 这是安全闸的地基，改它要跑回归测试（程序/测试/路径范围.test.mjs）。

import { resolve, sep } from 'node:path'

/** 规范化：resolve 成绝对路径 + 去掉末尾分隔符 + 转小写。空串返回空。 */
export function 规范化(p) {
  const 文 = String(p ?? '').trim()
  if (文 === '') return ''
  const 全 = resolve(文)
  const 去尾 = 全.replace(/[\\/]+$/, '')
  return 去尾.toLowerCase()
}

/** 路径在根里面吗（含根本身）。根为空返回 false——没设根就不放行。 */
export function 在根内(路径, 根) {
  const r = 规范化(根)
  if (r === '') return false
  const p = 规范化(路径)
  if (p === '') return false
  return p === r || p.startsWith(r + sep)
}

/** 路径在任意一个根里面吗。根列表为空返回 false。 */
export function 在任一根内(路径, 根们) {
  if (!Array.isArray(根们)) return false
  return 根们.some((根) => 在根内(路径, 根))
}
