// 项目库（2026-12-23）
// 项目 = 主脑给一个「活」起的名字。状态需要被记住、要跨多次派活（可能多个角色）才建项目。
// 一次性派活不建项目（蜂群用完就丢）。
//
// 项目卡 = 四行单一真值（目标/验收/状态/下一步），主脑写、角色只读——状态只有一个来源，不各写各的。
// 详细进度下沉到施工记录（原材，不进上下文），项目卡永远只有四行，不会无限累积——
// 压缩纪律天然满足：项目卡就是压缩后的形态，历史都在施工记录里。
import { mkdirSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { 追加施工记录, 列施工记录 } from './施工记录.js'

/** 项目根：archiveRoot 是「记忆根/茅房」，项目根 = 「记忆根/项目」，跟角色型平级。 */
export function 项目根(archiveRoot) {
  return resolve(dirname(resolve(archiveRoot)), '项目')
}

/** 项目名归一：去非法文件名字符，留个能当目录名的。 */
function 净名(名) {
  return String(名 ?? '').trim().replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim()
}

/** 项目卡路径。 */
function 卡路(项目根, 名) {
  return join(项目根, 名, '项目卡.md')
}

/** 造项目卡四行。 */
export function 造项目卡(名, 目标 = '', 验收 = '') {
  return `# ${名}\n\n目标：${目标 || '（还没写）'}\n验收：${验收 || '（还没写）'}\n状态：未开始\n下一步：还没派活\n`
}

/** 把「键：旧值」行换成「键：新值」；没这一行就补在末尾。 */
function 替行(卡, 键, 值) {
  const 式 = new RegExp('^' + 键 + '：.*$', 'm')
  if (式.test(卡)) return 卡.replace(式, 键 + '：' + 值)
  return 卡.trimEnd() + '\n' + 键 + '：' + 值 + '\n'
}

export function 建项目(项目根, 参 = {}) {
  const 名 = 净名(参?.名)
  if (名 === '') return { 错: '没给项目名' }
  try { if (statSync(卡路(项目根, 名)).isFile()) return { 错: '已经有项目「' + 名 + '」' } } catch { /* 没有就往下走 */ }
  try {
    mkdirSync(join(项目根, 名), { recursive: true })
    writeFileSync(卡路(项目根, 名), 造项目卡(名, 参?.目标, 参?.验收), 'utf8')
    return { 好: '建好项目「' + 名 + '」。项目卡：' + 卡路(项目根, 名) }
  } catch (e) {
    return { 错: '建项目失败：' + (e?.message ?? e) }
  }
}

/** 列项目：有项目卡.md 的目录才算项目。 */
export function 列项目(项目根) {
  let 项们 = []
  try {
    项们 = readdirSync(项目根, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
  } catch { 项们 = [] }
  const 有卡 = 项们.filter((名) => {
    try { return statSync(卡路(项目根, 名)).isFile() } catch { return false }
  })
  if (有卡.length === 0) return { 好: '（还没有项目。用 建项目 建一个。）' }
  const 行 = 有卡.map((名) => `${名}（施工记录 ${列施工记录(join(项目根, 名)).length} 页）`)
  return { 好: 行.join('\n') }
}

export function 读项目卡(项目根, 名) {
  const 名净 = 净名(名)
  if (名净 === '') return { 错: '没给项目名' }
  try { return { 好: readFileSync(卡路(项目根, 名净), 'utf8').trim() } } catch { return { 错: '没有项目「' + 名净 + '」' } }
}

/**
 * 记进度：更新项目卡的「状态 / 下一步」两行，详细进度下沉到施工记录。
 * 详细是原材（不进上下文），项目卡永远四行。
 */
export function 记进度(项目根, 参 = {}) {
  const 名 = 净名(参?.名)
  if (名 === '') return { 错: '没给项目名' }
  const 路 = 卡路(项目根, 名)
  let 卡 = ''
  try { 卡 = readFileSync(路, 'utf8') } catch { return { 错: '没有项目「' + 名 + '」' } }
  if (参?.状态 !== undefined && String(参.状态).trim() !== '') 卡 = 替行(卡, '状态', String(参.状态).trim())
  if (参?.下一步 !== undefined && String(参.下一步).trim() !== '') 卡 = 替行(卡, '下一步', String(参.下一步).trim())
  try { writeFileSync(路, 卡, 'utf8') } catch (e) { return { 错: '写项目卡失败：' + (e?.message ?? e) } }
  let 记 = ''
  if (参?.详细 !== undefined && String(参.详细).trim() !== '') {
    try { 追加施工记录(join(项目根, 名), { 任务: '进度', 结果: String(参.详细) }) } catch { /* 记不上不堵 */ }
    记 = '，详细已进施工记录'
  }
  return { 好: '记了「' + 名 + '」的进度' + 记 }
}

/**
 * 列项目（结构化，2026-12-24）：给前端项目卡面板用。
 * 为什么另开一个：列项目() 返回给模型看的文本；面板要字段。两种消费者两种形状。
 * 项目卡是四行单一真值（目标/验收/状态/下一步），这里就是照那四行拆出来。
 */
export function 列项目数据(项目根) {
  let 项们 = []
  try {
    项们 = readdirSync(项目根, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
  } catch { 项们 = [] }
  const 项目们 = []
  for (const 名 of 项们) {
    let 卡 = ''
    try {
      if (!statSync(卡路(项目根, 名)).isFile()) continue
      卡 = readFileSync(卡路(项目根, 名), 'utf8')
    } catch { continue }
    const 取 = (键) => {
      const m = 卡.match(new RegExp('^' + 键 + '：([^\\n]*)', 'm'))
      return m ? m[1].trim() : ''
    }
    let 页数 = 0
    try { 页数 = 列施工记录(join(项目根, 名)).length } catch { /* 读不到当没有 */ }
    项目们.push({
      名,
      目标: 取('目标'),
      验收: 取('验收'),
      状态: 取('状态'),
      下一步: 取('下一步'),
      施工记录页数: 页数,
    })
  }
  项目们.sort((a, b) => a.名.localeCompare(b.名))
  return 项目们
}

/** 派活简报：把项目卡抠成一句话，给角色/蜂群当上下文（不塞全文）。 */
export function 读项目简报(项目根, 名) {
  const 名净 = 净名(名)
  if (名净 === '') return ''
  const r = 读项目卡(项目根, 名净)
  if (r.错) return ''
  const 卡 = r.好
  const 取 = (键) => {
    const m = 卡.match(new RegExp('^' + 键 + '：([^\\n]*)', 'm'))
    return m ? m[1].trim() : ''
  }
  const 目标 = 取('目标')
  const 状态 = 取('状态')
  const 下一步 = 取('下一步')
  return ['项目「' + 名净 + '」', 目标 ? '目标：' + 目标 : '', 状态 ? '当前：' + 状态 : '', 下一步 ? '下一步：' + 下一步 : ''].filter(Boolean).join('；')
}
