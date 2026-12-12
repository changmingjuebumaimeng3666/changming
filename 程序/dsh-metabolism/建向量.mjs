/**
 * 给茅房索引算向量（增量）：只算新出现的块，旧块按内容哈希复用。
 *
 * 为什么按哈希：索引重建会换行号，按行号存向量一重建就全错位（2026-11-18 就是这么废掉的）。
 * 这里每条向量都配一个内容哈希，重建时对得上的直接搬过来。
 *
 * 用法：node 建向量.mjs [索引目录] [工作区]（不传就按项目位置算）
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { embedTexts, readVectors, writeVectors, DIM } from './向量.js'

// 允许传参（2026-12-05）：node 建向量.mjs <索引目录> <工作区>
// 2026-12-12：不传就按本文件位置推项目根，不再写死旧的 D 盘工作区。
const 项目根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const INDEX_DIR = process.argv[2] ?? join(项目根, '家', '记忆', '茅房索引')
const WORKSPACE = process.argv[3] ?? 项目根
const HASHES = join(INDEX_DIR, '向量哈希.json')
/** 池化方式：bge 官方推荐 cls；mean 是之前用的，实测融合没收益。 */
const POOLING = process.env.METAB_POOLING ?? 'cls'

/** FNV-1a 32 位：只看字面，用来判断这块是不是算过。 */
function hashOf(text) {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h
}

const lines = readFileSync(join(INDEX_DIR, '单元.jsonl'), 'utf8').split('\n').filter((l) => l.trim() !== '')
const units = lines.map((line) => JSON.parse(line))
console.log(`索引 ${units.length} 条`)

let old = null
let oldHashes = []
if (existsSync(HASHES)) {
  try {
    oldHashes = JSON.parse(readFileSync(HASHES, 'utf8'))
    // 索引加过长块（茅房又落了新文件）不该让复用全废：只要旧哈希和旧向量条数对得上就照用。
    if (oldHashes.length > 0) old = readVectors(INDEX_DIR)
    // 池化方式变了就不能复用：mean 和 cls 算出来是两套空间，混着用等于没算。
    if (old !== null && (old.header.pooling ?? 'mean') !== POOLING) {
      console.log(`池化从 ${old.header.pooling ?? 'mean'} 换成 ${POOLING}，全部重算`)
      old = null
    }
    if (old !== null) console.log(`旧向量 ${old.count} 条，哈希 ${oldHashes.length} 个`)
  } catch (error) {
    console.log(`旧向量读不了，全部重算：${error.message}`)
    old = null
  }
}

const hashes = units.map((unit) => hashOf(unit.x))
const reuse = new Map()
if (old !== null && oldHashes.length === old.count) {
  for (let row = 0; row < oldHashes.length; row += 1) reuse.set(oldHashes[row], row)
}

const vectors = []
const todo = []
for (let row = 0; row < units.length; row += 1) {
  const at = reuse.get(hashes[row])
  if (at !== undefined) {
    vectors.push(old.matrix.subarray(at * DIM, (at + 1) * DIM))
  } else {
    vectors.push(null)
    todo.push(row)
  }
}
console.log(`能复用 ${units.length - todo.length} 条，要新算 ${todo.length} 条`)

const started = Date.now()
const BATCH = 32
for (let at = 0; at < todo.length; at += BATCH) {
  const rows = todo.slice(at, at + BATCH)
  const got = await embedTexts(rows.map((row) => units[row].x), WORKSPACE, { batch: BATCH, pooling: POOLING, query: false })
  got.forEach((vec, k) => { vectors[rows[k]] = vec })
  if ((at / BATCH) % 20 === 0) {
    const done = at + rows.length
    const rate = (Date.now() - started) / done
    console.log(`  ${done}/${todo.length}，预计还要 ${Math.round((rate * (todo.length - done)) / 1000)} 秒`)
  }
}

const filled = vectors.map((vec) => vec ?? new Float32Array(DIM))
writeVectors(INDEX_DIR, filled, { chunked: true, pooling: POOLING })
try {
  const { writeShards } = await import('./向量.js')
  const 果 = writeShards(INDEX_DIR, units, filled)
  console.log(`分片也切好了：${果.分片数} 片`)
} catch (error) {
  console.log('分片没切成：' + error.message)
}
writeFileSync(HASHES, JSON.stringify(hashes), 'utf8')
console.log(`完成：${filled.length} 条，用时 ${Math.round((Date.now() - started) / 1000)} 秒`)
