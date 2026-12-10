// 完整性自检（2026-12-10）
// 程序目录里的启动器如果被贴了 Low 完整性标签，spawn 出来的进程自己就是低等级，
// 再去建 AppContainer 进程会被系统一律拒绝（错误 5）。这个坑 12-10 查了大半天，加个自检别再犯。
// 只查真正要紧的几个 exe，不扫整棵树，快。
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const 这里 = dirname(fileURLToPath(import.meta.url))
const 插件目录 = join(这里, '..', '插件')

/** 查出被贴了 Low 完整性标签的启动器。返回坏掉的路径数组（空 = 没问题）。 */
export function 查低完整性() {
  const 候选 = ['启动器-容器.exe', '启动器-沙箱.exe', '启动器-受限令牌.exe'].map((名) => join(插件目录, 名))
  const 坏的 = []
  for (const p of 候选) {
    if (!existsSync(p)) continue
    let 文 = ''
    try { 文 = execFileSync('icacls', [p], { encoding: 'utf8' }) } catch { continue }
    if (/Low Mandatory Level/i.test(文)) 坏的.push(p)
  }
  return 坏的
}
