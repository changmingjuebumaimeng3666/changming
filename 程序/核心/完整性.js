// 完整性自检（2026-12-10；2026-12-22 升级为双向漂移检查）
//
// 为什么升级：低完整性状态一直是「隐式、分散」的，两个方向都栽过——
//   栽一：该 Medium 的代码目录（小宿主/nodejs/程序）被标成 Low，node 继承 Low，
//        写不进 Medium 的临时目录（mkdtemp EPERM），测试和容器探针整套瘫掉；
//   栽二：该 Low+带能力 SID 的工作篮被 icacls /reset 洗掉 SID，启动器回读核验失败，
//        fail-closed 码 127。
// 所以这里把「完整性预期清单」落成唯一真值，双向查漂移，返回漂移项而不是布尔。
// 纯函数 判完整性() 单独拆出来，测试不用碰真磁盘。
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const 这里 = dirname(fileURLToPath(import.meta.url))
const 程序根 = join(这里, '..')
const 插件目录 = join(程序根, '插件')
const 根 = join(这里, '..', '..')   // 长命根（E:\长命）

/** 启动器 exe 们（必须 Medium）。 */
const 启动器们 = ['启动器-容器.exe', '启动器-沙箱.exe', '启动器-受限令牌.exe'].map((名) => join(插件目录, 名))

/**
 * 代码目录（2026-12-22）：这些目录必须 Medium、且永不进沙箱额外根。
 * 单独列一份，给「代码根硬拒」和「完整性漂移」共用，别两处各写一套。
 */
export function 代码目录们() {
  return [程序根, 插件目录, join(根, '小宿主'), join(根, 'nodejs')]
}

/**
 * 完整性预期清单（2026-12-22）：唯一真值。
 *  该Medium = 代码目录 + 启动器；该Low = 沙箱工作区/额外根（被授目录标 Low 是正常态）。
 *  例外Low = 故意 Low 的（受限令牌档专用 node，防火墙只挡它），不算漂移。
 */
export function 预期清单() {
  return {
    该Medium: [...代码目录们(), ...启动器们],
    该Low: [
      join(根, '工作篮'),
      join(根, '家', '自留地'),
      join(根, 'logs'),
      join(根, '临时'),
    ],
    例外Low: [
      join(根, '工作篮', '插件运行时', '插件node.exe'),
    ],
  }
}

/**
 * 判一段 icacls 文本对「该是」档的漂移（纯函数，测试也用它）。
 * @param {'Medium'|'Low'} 该是
 * @param {string} 文 icacls 输出
 * @returns {string|null} 漂移描述；null = 没漂移
 */
export function 判完整性(该是, 文 = '') {
  const 是Low = /Low Mandatory Level/i.test(文)
  const 有SID = /S-1-4-[0-9-]+/.test(文)
  if (该是 === 'Medium') {
    return 是Low ? '被标了低完整性（该是 Medium）' : null
  }
  // 该是 Low：既要 Low，也要带能力 SID（栽二就是 SID 被洗掉、Low 却还在）。
  if (!是Low) return '不是低完整性（该是 Low）'
  if (!有SID) return '没有能力 SID（被洗掉了）'
  return null
}

/** 读一个路径的 icacls 全文；读不到返回空串。 */
function 读acls(路径) {
  try { return execFileSync('icacls', [路径], { encoding: 'utf8' }) } catch { return '' }
}

/**
 * 查完整性漂移（2026-12-22）：按预期清单逐项核对，返回漂移项数组（空 = 全对）。
 * @returns {{路径:string, 该是:string, 漂移:string}[]}
 */
export function 查完整性漂移() {
  const { 该Medium, 该Low, 例外Low } = 预期清单()
  const 例外 = new Set(例外Low.map((x) => x.toLowerCase()))
  const 漂移 = []
  for (const 路径 of [...该Medium, ...该Low]) {
    if (例外.has(路径.toLowerCase())) continue
    if (!existsSync(路径)) continue
    const 该是 = 该Medium.includes(路径) ? 'Medium' : 'Low'
    const 判 = 判完整性(该是, 读acls(路径))
    if (判 !== null) 漂移.push({ 路径, 该是, 漂移: 判 })
  }
  return 漂移
}

/** 旧名（2026-12-10）：只回「该 Medium 却被标 Low」的路径，给旧调用者用。 */
export function 查低完整性() {
  return 查完整性漂移().filter((x) => x.该是 === 'Medium').map((x) => x.路径)
}
