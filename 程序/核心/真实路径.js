// 真实路径（2027-01-03）
// 一个口径：判「路径在不在根里」之前，先把路径真实化。
//
// 为什么（2027-01-03 实测）：
//   · junction：E:\长命\工作篮\link → E:\长命\logs。字面在工作篮里，真实目标在根外。
//     以前守门按字面判，这种路径算「在根内」，不点头就放过去了。
//   · 8.3 短名：E:\长命\CHANGE~1.MD 就是 E:\长命\CHANGELOG.md。
//     实测只有 realpathSync.native 能把短名展开，普通的 realpathSync 不展开——
//     所以这里优先用 native；拿不到 native 才退回普通版。
//
// 口径（跟 核心/工具.js 的 安全检查 同一套，别分家）：
//   · 存在的路径：realpath 解开。
//   · 不存在的路径（新建的文件）：realpath 走到最近存在的父目录，再把尾巴拼回去。
//   · 实在解不开（连盘符根都不在）：按字面 resolve 回去——宁可判严，也不放行。
//
// 这是安全闸的地基之一。改它要跑回归测试
// （程序/测试/真实路径-守门.test.mjs、路径真实化.test.mjs、路径范围.test.mjs）。

import { realpathSync } from 'node:fs'
import { resolve, dirname, basename, join } from 'node:path'
import { 在任一根内 } from './路径范围.js'

/**
 * 跟到真实路径：存在的部分用 realpath 解开；还不存在的尾巴拼到最近存在的父目录真实路径上。
 * 这样 junction / 符号链接 / 8.3 短名不能把路径判断骗到根外，新建文件也能在创建前判出来。
 */
export function 真实路径(路径) {
  let 当前 = resolve(String(路径 ?? ''))
  const 尾巴 = []
  for (;;) {
    try {
      const 真 = realpathSync.native ? realpathSync.native(当前) : realpathSync(当前)
      return 尾巴.length === 0 ? 真 : join(真, ...尾巴.reverse())
    } catch {
      const 上一级 = dirname(当前)
      if (上一级 === 当前) return resolve(String(路径 ?? ''))
      尾巴.push(basename(当前))
      当前 = 上一级
    }
  }
}

/**
 * 这个路径在不在这些根里——按真实路径判（2027-01-03）。
 * 根也一起真实化：根自己是个 junction 的话，字面在它里面的东西其实落在别处。
 */
export function 在真根内(路径, 根们) {
  const 列表 = (Array.isArray(根们) ? 根们 : [根们]).filter((r) => typeof r === 'string' && r.trim() !== '')
  if (列表.length === 0) return false
  return 在任一根内(真实路径(路径), 列表.map((r) => 真实路径(r)))
}