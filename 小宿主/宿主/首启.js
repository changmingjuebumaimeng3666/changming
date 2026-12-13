// 首启自举（2026-12-13）
//
// 为什么有它：别人拿到手第一次跑，目录是空的。家、茅房、人格、工作篮、日志、临时，
// 都得自己建出来，不然第一眼就劝退（「端到端：首启自举」那条测试原来是红的，标着 todo）。
//
// 规矩三条：
//   1. 只建不删——家只增不改（房本）。
//   2. 配置里的根还在，就用它，一个字都不改配置。
//   3. 配置里的根没了（搬了盘或换了机器），按程序所在目录算一套新的，写回配置；
//      旧值存进 _旧位置，留着能翻回去。
//
// 有一条例外：**环境变量指定的根永远不改**（DSH_MEM_ROOT 等）。
// 那是测试和演练用的，指向哪儿就是哪儿——自动重设会把演练写进真家。
import { existsSync, mkdirSync } from 'node:fs'
import { join, dirname, resolve, relative, isAbsolute } from 'node:path'

/** 按程序所在目录算一套根。程序根 = 长命根（家上一层）。 */
export function 按程序算根(程序根) {
  const 根 = resolve(String(程序根 ?? ''))
  return {
    记忆根: join(根, '家', '记忆'),
    搬家根: join(根, '程序'),
    地盘: join(根, '工作篮'),
    允许根: 根,
    可写根: [join(根, '工作篮'), join(根, '家', '记忆'), join(根, '家', '自留地'), join(根, '家', '记忆', '人格')],
    沙箱额外根: [join(根, '家'), join(根, 'logs'), join(根, '临时'), join(根, '小宿主')],
  }
}

/** 这个路径在不在根底下（同一个盘才算，跨盘的相对路径是绝对路径）。 */
export function 在底下(根, 目标) {
  const r = resolve(String(根 ?? ''))
  const t = resolve(String(目标 ?? ''))
  const 相对 = relative(r, t)
  return 相对 !== '' && !相对.startsWith('..') && !isAbsolute(相对)
}

/**
 * 首启自举：把该有的目录建出来；必要时按当前目录重设路径。
 * @param {object} 选
 * @param {object} 选.位置        读到的位置（配置 + 环境覆盖）
 * @param {string} 选.程序根      长命根（程序所在那一层）
 * @param {string} 选.会话目录    账本目录
 * @param {string[]} 选.环境覆盖  被环境变量管着的键（这些键不重设）
 * @returns {{报告:object, 位置:object}}
 */
export function 首启整家({ 位置 = {}, 程序根 = '', 会话目录 = '', 环境覆盖 = [] } = {}) {
  const 报告 = { 建了: [], 保持: [], 失败: [], 搬家: false, 提示: '', 新位置: null }
  let 新位置 = { ...位置 }
  const 记忆根 = String(位置.记忆根 ?? '')
  const 环境管的 = Array.isArray(环境覆盖) && 环境覆盖.includes('记忆根')
  const 根还在 = 记忆根 !== '' && existsSync(记忆根)
  if (!根还在 && !环境管的) {
    // 判定改成「在不在程序这一层底下」（2026-12-13）：
    // 以前看的是「父目录还在不在」。别人把仓库 clone 到 D:\changming，
    // D:\changming\家 还没建，而那台机器上碰巧有 E:\长命\家 ——
    // 老逻辑会以为「只是子目录没建」，继续用 E 盘那个路径，界面指着一个不存在的地方。
    // 现在只认「在程序根底下」这一种：在底下 → 只建目录，不动配置；
    // 不在底下 → 按当前目录重设（clone 到新机器就是这一路）。
    const 算的 = 按程序算根(程序根)
    // 记忆根压根没写（配置.json 缺了/被人删了）→ 按当前目录算一套。
    const 该重设 = 记忆根 === ''
      || (!在底下(程序根, 记忆根) && String(算的.记忆根 ?? '') !== 记忆根)
    if (该重设) {
      新位置 = { ...位置, ...算的 }
      报告.搬家 = true
      报告.新位置 = 算的
      报告.提示 = 记忆根 === ''
        ? '配置里没写记忆根，已按当前目录算了一套'
        : '已按当前目录重设路径（原来指向 ' + 记忆根 + '，那儿已经没了）'
    }
  }
  const 记忆 = String(新位置.记忆根 ?? '')
  const 家根 = 记忆 !== '' ? dirname(记忆) : ''
  const 地盘 = String(新位置.地盘 ?? '')
  const 目录们 = []
  if (记忆 !== '') 目录们.push(记忆, join(记忆, '茅房'), join(记忆, '人格'))
  if (家根 !== '') 目录们.push(join(家根, '自留地'), join(家根, '自留地', '日志'))
  if (地盘 !== '') 目录们.push(地盘)
  if (String(程序根 ?? '') !== '') 目录们.push(join(程序根, '临时'))
  if (String(会话目录 ?? '') !== '') 目录们.push(会话目录)
  for (const 目 of 目录们) {
    if (existsSync(目)) { 报告.保持.push(目); continue }
    try { mkdirSync(目, { recursive: true }); 报告.建了.push(目) } catch (e) {
      报告.失败.push(目 + '：' + String(e?.message ?? e))
    }
  }
  return { 报告, 位置: 新位置 }
}