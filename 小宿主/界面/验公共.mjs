// 界面的验证脚本共用两件东西（2026-12-11）
// 1. 产物新不新鲜：源码改了没重新打包，测的就是旧东西，结论不算数。
// 2. 收尾：把失败项列出来，给非零退出码——以前只打印，回归失败不会让检查失败。

import { statSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

/** 源码目录里最新的那个文件的修改时间。 */
function 源里最新(目录) {
  let 最新 = 0
  for (const 名 of readdirSync(目录, { withFileTypes: true })) {
    const 全 = join(目录, 名.name)
    if (名.isDirectory()) { 最新 = Math.max(最新, 源里最新(全)); continue }
    try { 最新 = Math.max(最新, statSync(全).mtimeMs) } catch { /* 读不到就跳过 */ }
  }
  return 最新
}

/**
 * 产物是不是比源码新。
 * @param {string} 源码目录 界面/src
 * @param {string} 产物路 public/bundle.js
 * @returns {{新鲜:boolean, 说明:string}}
 */
export function 查新鲜(源码目录, 产物路) {
  try {
    const 产 = statSync(产物路).mtimeMs
    const 源 = 源里最新(源码目录)
    if (源 > 产) return { 新鲜: false, 说明: '源码比产物新，先 node 打包.mjs 再验' }
    return { 新鲜: true, 说明: '产物比源码新' }
  } catch (e) {
    return { 新鲜: false, 说明: '查不了时间：' + (e?.message ?? e) }
  }
}

/** 收尾：打一张清单，给退出码。0 全过，1 有失败。 */
export function 收尾(失败们) {
  const 数 = Array.isArray(失败们) ? 失败们.length : 0
  if (数 === 0) {
    console.log('\n全过。')
    process.exit(0)
  }
  console.log('\n没过的 ' + 数 + ' 项：')
  for (const 项 of 失败们) console.log('  · ' + 项)
  process.exit(1)
}

/** 一条检查：打印结果，失败就记下来。 */
export function 查(失败们, 条件, 说明) {
  const 好 = 条件 === true
  console.log((好 ? '✓ ' : '✗ ') + 说明)
  if (!好) 失败们.push(说明)
  return 好
}
