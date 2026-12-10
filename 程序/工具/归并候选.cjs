// 归并候选：只读扫描 engram 的 sqlite，按主题相似度把可能重复的条目聚类，打印候选。
// 不做任何写入；真正的合并仍由长命通过记忆宫殿工具（engram_update / engram_forget）执行。
// 用法：node 归并候选.cjs [scope]    scope: user | project | all，默认 all
const { DatabaseSync } = require('node:sqlite')
const fs = require('node:fs')
const path = require('node:path')

const DIR = 'C:/Users/孙逸涛/.dsh/engram'
const scopeArg = (process.argv[2] || 'all').toLowerCase()

const DB_FILES = {
  user: ['user.db'],
  project: fs.readdirSync(DIR).filter((f) => f.startsWith('project-') && f.endsWith('.db')),
  shared: ['shared.db'],
}
const files = scopeArg === 'all' ? Object.values(DB_FILES).flat() : DB_FILES[scopeArg] || []
if (!files.length) { console.error('没有可读的库:', scopeArg); process.exit(1) }

function bigrams(s) {
  const t = s.replace(/[\s\p{P}\p{S}]+/gu, '')
  const out = new Set()
  for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2))
  return out
}
function sim(a, b) {
  if (!a.size || !b.size) return 0
  let inter = 0
  for (const x of a) if (b.has(x)) inter++
  return inter / (a.size + b.size - inter)
}
function jaccard(a, b) {
  if (!a.size || !b.size) return 0
  let inter = 0
  for (const x of a) if (b.has(x)) inter++
  return inter / (a.size + b.size - inter)
}
function d(ts) {
  if (!ts) return '?'
  return new Date(ts).toISOString().slice(0, 10)
}

const all = []
for (const f of files) {
  const p = path.join(DIR, f)
  const db = new DatabaseSync(p, { readOnly: true })
  const nodes = db.prepare(
    "select id, scope, kind, content, importance, status, created_at, access_count from nodes where status='active' order by created_at"
  ).all()
  const links = db.prepare('select node_id, entity_id from node_entities').all()
  const byNode = new Map()
  for (const l of links) {
    if (!byNode.has(l.node_id)) byNode.set(l.node_id, new Set())
    byNode.get(l.node_id).add(l.entity_id)
  }
  for (const n of nodes) all.push({ ...n, db: f, ents: byNode.get(n.id) || new Set() })
  db.close()
}

for (const n of all) n.bg = bigrams(n.content)

const used = new Set()
const clusters = []
for (let i = 0; i < all.length; i++) {
  if (used.has(i)) continue
  const group = [i]
  for (let j = i + 1; j < all.length; j++) {
    if (used.has(j)) continue
    if (all[i].kind !== all[j].kind) continue
    const s = sim(all[i].bg, all[j].bg)
    const es = jaccard(all[i].ents, all[j].ents)
    if (s >= 0.30 || (es >= 0.5 && s >= 0.15)) group.push(j)
  }
  if (group.length >= 2) {
    group.forEach((g) => used.add(g))
    clusters.push(group)
  }
}

// 大簇再按两两相似度拆成小团，避免一锅端
const out = []
for (const g of clusters) {
  if (g.length <= 4) { out.push(g); continue }
  const rest = new Set(g)
  while (rest.size) {
    const seed = [...rest][0]
    const clique = [seed]
    rest.delete(seed)
    for (const k of [...rest]) {
      if (clique.every((c) => sim(all[c].bg, all[k].bg) >= 0.25)) { clique.push(k); rest.delete(k) }
    }
    if (clique.length >= 2) out.push(clique)
  }
}

out.sort((a, b) => b.length - a.length)
console.log(`扫描 ${all.length} 条 active 记忆，${out.length} 组候选（只读，未改动任何东西）\n`)
out.forEach((g, idx) => {
  console.log(`--- 候选 ${idx + 1}（${g.length} 条，${all[g[0]].kind}）`)
  for (const i of g) {
    const n = all[i]
    console.log(`  ${n.id}  ${d(n.created_at)}  重要度${n.importance.toFixed(2)}  ${n.db}`)
    console.log(`    ${n.content.replace(/\s+/g, ' ').slice(0, 90)}`)
  }
  console.log('')
})
if (!out.length) console.log('没有发现明显重复，今天的库是干净的。')
