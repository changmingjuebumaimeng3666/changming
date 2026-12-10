/**
 * 茅房插件自检：一晚上改了不少，真跑压缩之前先把能离线验的都验一遍。
 *
 * 分五组：
 *   A 加载：七个模块能不能 import（语法过了不等于加载得起来，循环依赖、导出名写错都在这关露）
 *   B 导出：每个模块该有的东西在不在
 *   C 骨架：index.json 条数对得上、L1 卡的 id 与目录一致、seq 区间都在
 *   D 守卫：三个场景（全对 / 一个编的 / 全编）
 *   E 贴条 + 降级：命中判定、rollup 空跑
 *
 * 用法：D:\nodejs\node.exe D:\deepseek工作区\工具\插件自检.mjs
 */
import { pathToFileURL } from 'node:url'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const PLUGIN = 'D:\\deepseek工作区\\插件\\dsh-metabolism'
const SKELETON = 'D:\\deepseek工作区\\记忆\\骨架'
const ARCHIVE = 'D:\\deepseek工作区\\记忆\\茅房'

let pass = 0
let fail = 0
const problems = []

function ok(name, detail = '') {
  pass += 1
  console.log(`  ✓ ${name}${detail.length > 0 ? ` — ${detail}` : ''}`)
}
function bad(name, detail = '') {
  fail += 1
  problems.push(`${name}${detail.length > 0 ? `：${detail}` : ''}`)
  console.log(`  ✗ ${name}${detail.length > 0 ? ` — ${detail}` : ''}`)
}

async function load(name) {
  const url = pathToFileURL(join(PLUGIN, name)).href
  try {
    return await import(url)
  } catch (error) {
    bad(`加载 ${name}`, error?.message ?? String(error))
    return null
  }
}

console.log('=== A 模块加载 ===')
const mods = {}
for (const file of ['骨架.js', '守卫.js', '贴条.js', '浮现.js', 'recall.js', 'engine.js', 'index.js']) {
  const mod = await load(file)
  if (mod !== null) {
    mods[file] = mod
    ok(file)
  }
}

console.log('\n=== B 导出齐全 ===')
const expect = {
  '骨架.js': ['skeletonRoot', 'readIndex', 'writeL1', 'rollup'],
  '守卫.js': ['extractSignals', 'guardCard'],
  '贴条.js': ['gramsOf', 'pickOne', 'blockOf', 'apply'],
  '浮现.js': ['apply'],
  'recall.js': ['termsOf', 'searchArchive', 'expandSegment', 'apply'],
  'engine.js': ['apply'],
  'index.js': ['apply'],
}
for (const [file, names] of Object.entries(expect)) {
  const mod = mods[file]
  if (mod === undefined) {
    bad(`${file} 没加载，跳过导出检查`)
    continue
  }
  const missing = names.filter((name) => mod[name] === undefined)
  if (missing.length === 0) ok(`${file} 导出 ${names.length} 个都在`)
  else bad(`${file} 缺导出`, missing.join(', '))
}

console.log('\n=== C 骨架一致性 ===')
let index = { entries: [] }
try {
  index = JSON.parse(readFileSync(join(SKELETON, 'index.json'), 'utf8').replace(/^\uFEFF/, ''))
} catch (error) {
  bad('index.json 读不了', error?.message ?? String(error))
}
const entries = Array.isArray(index?.entries) ? index.entries : []
if (entries.length > 0) ok('index.json 有内容', `${entries.length} 条`)
else bad('index.json 是空的')

let noSeq = 0
let missingFile = 0
for (const entry of entries) {
  if (entry?.layer === 1) {
    if (entry.seqFrom === undefined || entry.seqTo === undefined) noSeq += 1
    if (!existsSync(join(SKELETON, 'L1', `${entry.id}.md`))) missingFile += 1
  }
  if (entry?.layer === 2) {
    const day = String(entry.day ?? '')
    if (day.length > 0 && !existsSync(join(SKELETON, 'L2', `${day}.md`))) missingFile += 1
  }
}
if (noSeq === 0) ok('L1 条目的 seq 区间都在')
else bad('有 L1 条目缺 seq 区间', `${noSeq} 条`)
if (missingFile === 0) ok('索引里的条目都能找到对应文件')
else bad('索引指向的文件不存在', `${missingFile} 条`)

const l1Dir = join(SKELETON, 'L1')
if (existsSync(l1Dir)) {
  const files = readdirSync(l1Dir).filter((name) => name.endsWith('.md'))
  const ids = new Set(entries.filter((entry) => entry?.layer === 1).map((entry) => entry.id))
  const stray = files.filter((name) => !ids.has(name.slice(0, -3)))
  if (stray.length === 0) ok('L1 目录里没有孤儿卡', `${files.length} 个文件`)
  else bad('L1 目录里有索引没记的卡', `${stray.length} 个`)
}

console.log('\n=== D 守卫三场景 ===')
const guard = mods['守卫.js']
if (guard !== undefined) {
  const sample = '老大让改 D:\\deepseek工作区\\记忆\\代谢日志\\开关.json 里的阈值。报错 EPERM_ACCESS_DENIED，端口 58024 连不上。'
  const g1 = guard.guardCard({ doing: '改 D:\\deepseek工作区\\记忆\\代谢日志\\开关.json 的阈值', requirements: [], done: [], next: '', quotes: [], keywords: [] }, sample)
  if (g1.dropped === false && g1.card !== null) ok('全对 → 放行')
  else bad('全对却没过')

  // 只有一条高信号时，错一条就是 100%，会直接整条退回（这是设计用意）。
  // 所以这里给两条：一条编的路径 + 一条对的端口，比例 1/2，刚好不过线，走清洗那条路。
  const g2 = guard.guardCard({ doing: '改了 D:\\deepseek工作区\\设置\\配置.yaml，端口 58024 没问题', requirements: [], done: [], next: '等重启', quotes: [], keywords: [] }, sample)
  if (g2.dropped === false && String(g2.card.doing).includes('留白')) ok('一个编的 → 清那一行')
  else bad('一个编的没清干净', JSON.stringify(g2.card?.doing ?? null))

  const g3 = guard.guardCard({ doing: '在聊 E:\\别的项目\\a.py', requirements: [], done: ['删了 XX_YY_ZZ'], next: '看 12345 行', quotes: [], keywords: [] }, sample)
  if (g3.dropped === true) ok('全编 → 整条退回')
  else bad('全编却没退回')

  const g4 = guard.guardCard({ doing: '随便聊聊', requirements: [], done: [], next: '', quotes: [], keywords: [] }, sample)
  if (g4.dropped === false) ok('卡里没有高信号 → 不硬判')
  else bad('卡里没高信号却退回了')
}

console.log('\n=== E 贴条与降级 ===')
const attach = mods['贴条.js']
if (attach !== undefined && entries.length > 0) {
  const hit = attach.pickOne(entries, '壳更新到哪个版本了', new Set())
  if (hit !== null) ok('相关问句命中', `${Math.round(hit.coverage * 100)}% ${hit.entry.id}`)
  else bad('相关问句没命中')

  const miss = attach.pickOne(entries, '今天天气不错', new Set())
  if (miss === null) ok('无关问句不贴')
  else bad('无关问句也命中', miss.entry.id)

  const cooledHit = attach.pickOne(entries, '壳更新到哪个版本了', new Set([hit?.entry?.id]))
  if (hit === null || cooledHit === null || cooledHit.entry.id !== hit.entry.id) ok('冷却中的条目会被跳过')
  else bad('冷却没生效')
}

const skeleton = mods['骨架.js']
if (skeleton !== undefined) {
  const report = skeleton.rollup({ archiveRoot: ARCHIVE, dryRun: true })
  if (report.ok === true) ok('rollup 空跑', `${report.report?.length ?? 0} 天`)
  else bad('rollup 空跑失败', report.error ?? '')
}

console.log(`\n=== 结果：${pass} 过，${fail} 不过 ===`)
if (problems.length > 0) {
  console.log('要处理的：')
  for (const problem of problems) console.log(`- ${problem}`)
  process.exitCode = 1
}
