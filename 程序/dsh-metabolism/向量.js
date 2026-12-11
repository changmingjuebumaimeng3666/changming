/**
 * 向量层：把每条原话算成一串数，查询时按「意思近」找，补词面检索的短板。
 *
 * 为什么要它：词面检索只认字。「问虫子」找不到「蜈蚣」那条，「问缓存」找不到「KV cache」那条，
 * 30 道自测题里漏掉的那 5 道全是这个病。向量不认字，只认意思。
 *
 * 设计要点：
 *   1. 本地跑（transformers.js + onnxruntime，WASM/node 都行），不联网、不花钱；
 *   2. 模型第一次用会从镜像下到 记忆\代谢日志\模型，之后离线可用；
 *   3. 向量存成二进制（一条 512 个 float32），库里自带一份头信息，索引重建时跟着重算；
 *   4. 模型或依赖不在，全部函数返回空，上层自动退回词面检索——不能因为向量挂了就查不了。
 *
 * @module dsh-metabolism/向量
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { 静默 } from '../核心/日志.js'

/** 用的模型：小、中文、512 维，量化后三十来兆。 */
const MODEL = 'Xenova/bge-small-zh-v1.5'
const DIM = 512
const HEADER = '向量头.json'
const BODY = '向量.bin'

/** 一条原话最多取多少字去算向量（模型最多 512 token，多算没用）。 */
const MAX_CHARS = 600

/** BGE 系列给查询加一句检索指令，效果更稳；文档不加。 */
const QUERY_PREFIX = '为这个句子生成表示以用于检索相关文章：'

let loaded = null

function pathsOf(indexDir) {
  return { dir: indexDir, header: join(indexDir, HEADER), body: join(indexDir, BODY) }
}

/** 模型缓存和依赖位置：都放在工作区里，不碰系统目录。 */
function setupEnv(env, workspace) {
  const cacheDir = join(workspace, '记忆', '代谢日志', '模型')
  env.cacheDir = cacheDir
  env.useBrowserCache = false
  env.remoteHost = 'https://hf-mirror.com'
  env.remotePathTemplate = '{model}/resolve/{revision}/'
  // 2026-11-29 改：本地有模型就只读本地。原来一律先去网上拉，
  // 网一断就卡死（实测挂了五分钟没动静）。
  const localDir = join(cacheDir, 'Xenova', MODEL.split('/')[1])
  if (existsSync(localDir)) {
    env.allowLocalModels = true
    env.localModelPath = join(cacheDir, 'Xenova')
    env.allowRemoteModels = false
  } else {
    env.allowLocalModels = false
    env.allowRemoteModels = true
  }
}

/** 懒加载模型：第一次调用要几秒，之后常驻。 */
export async function loadModel(workspace, log = () => {}) {
  if (loaded !== null) return loaded
  const url = new URL('./node_modules/@huggingface/transformers/dist/transformers.node.mjs', import.meta.url)
  const mod = await import(url.href)
  setupEnv(mod.env, workspace)
  const started = Date.now()
  const modelId = mod.env.allowLocalModels === true ? MODEL.split('/')[1] : MODEL
  const extract = await mod.pipeline('feature-extraction', modelId, { dtype: 'q8' })
  log(`向量模型已加载（${Math.round((Date.now() - started) / 1000)}s）`)
  loaded = extract
  return extract
}

/** 一批文字算成向量（一条一个 Float32Array）。 */
export async function embedTexts(texts, workspace, options = {}) {
  const extract = await loadModel(workspace, options.log ?? (() => {}))
  const out = []
  const batch = Number(options.batch) || 8
  const prefix = options.query === true ? QUERY_PREFIX : ''
  for (let start = 0; start < texts.length; start += batch) {
    const slice = texts.slice(start, start + batch).map((text) => prefix + String(text).slice(0, MAX_CHARS))
    const result = await extract(slice, { pooling: options.pooling ?? 'mean', normalize: true })
    const flat = result.data
    const dims = result.dims
    for (let row = 0; row < slice.length; row += 1) {
      out.push(Float32Array.from(flat.subarray(row * dims[dims.length - 1], (row + 1) * dims[dims.length - 1])))
    }
  }
  return out
}

/** 向量索引在不在、是不是跟当前单元索引对得上（条数一致就算对得上）。 */
export function vectorsReady(indexDir, expectedCount) {
  const paths = pathsOf(indexDir)
  if (!existsSync(paths.header) || !existsSync(paths.body)) return false
  try {
    const header = JSON.parse(readFileSync(paths.header, 'utf8'))
    if (header.dim !== DIM) return false
    if (expectedCount !== undefined && header.count !== expectedCount) return false
    const size = statSync(paths.body).size
    return size === header.count * DIM * 4
  } catch {
    return false
  }
}

/** 把一批向量写成二进制文件。 */
export function writeVectors(indexDir, vectors, meta = {}) {
  const paths = pathsOf(indexDir)
  if (!existsSync(paths.dir)) mkdirSync(paths.dir, { recursive: true })
  const buffer = Buffer.allocUnsafe(vectors.length * DIM * 4)
  vectors.forEach((vec, row) => {
    for (let k = 0; k < DIM; k += 1) buffer.writeFloatLE(vec[k] ?? 0, (row * DIM + k) * 4)
  })
  writeFileSync(paths.body, buffer)
  writeFileSync(paths.header, JSON.stringify({ model: MODEL, dim: DIM, count: vectors.length, builtAt: Date.now(), ...meta }, null, 2), 'utf8')
  loaded = null
  return { count: vectors.length, bytes: buffer.length }
}

/** 读向量索引进内存（40 兆左右，一次）。 */
export function readVectors(indexDir) {
  const paths = pathsOf(indexDir)
  const header = JSON.parse(readFileSync(paths.header, 'utf8'))
  const buffer = readFileSync(paths.body)
  const count = header.count
  const matrix = new Float32Array(count * DIM)
  for (let row = 0; row < count; row += 1) {
    for (let k = 0; k < DIM; k += 1) matrix[row * DIM + k] = buffer.readFloatLE((row * DIM + k) * 4)
  }
  return { header, count, dim: DIM, matrix }
}

/**
 * 余弦排序：给一个查询向量，返回 [{ index, score }]，score 是余弦（向量已归一化，点积就是余弦）。
 * filter(index) 返回 false 的行直接跳过（时间范围过滤用）。
 */
export function cosineTop(queryVec, matrix, count, options = {}) {
  const filter = options.filter ?? (() => true)
  const k = Math.max(1, Number(options.k) || 200)
  const dim = DIM
  const best = []
  for (let row = 0; row < count; row += 1) {
    if (!filter(row)) continue
    let sum = 0
    const base = row * dim
    for (let j = 0; j < dim; j += 1) sum += matrix[base + j] * queryVec[j]
    if (best.length < k) {
      best.push({ index: row, score: sum })
      if (best.length === k) best.sort((a, b) => a.score - b.score)
    } else if (sum > best[0].score) {
      best[0] = { index: row, score: sum }
      let pos = 0
      while (pos * 2 + 1 < best.length) {
        let child = pos * 2 + 1
        if (child + 1 < best.length && best[child + 1].score < best[child].score) child += 1
        if (best[pos].score <= best[child].score) break
        const tmp = best[pos]
        best[pos] = best[child]
        best[child] = tmp
        pos = child
      }
    }
  }
  return best.sort((a, b) => b.score - a.score)
}

export { MODEL, DIM, QUERY_PREFIX }

// ---------- 按月分片（2026-12-05） ----------
// 整库一个矩阵，查一次扫全库；分片之后只扫最近几个月，问旧事才往老月走。
export const SHARD_DIR = '向量分片'

/** 一条单元属于哪个月：取它的日期前七位；没日期就归「未知」。 */
export function shardMonthOf(unit) {
  const d = String(unit?.d ?? '')
  return /^\d{4}-\d{2}/.test(d) ? d.slice(0, 7) : '未知'
}

/** 按月份把向量切开写盘；rows 记的是全局单元下标，读的时候要还原。 */
export function writeShards(indexDir, units, vectors) {
  const 组 = new Map()
  units.forEach((unit, row) => {
    const 月 = shardMonthOf(unit)
    if (!组.has(月)) 组.set(月, [])
    组.get(月).push(row)
  })
  const 清单 = []
  for (const [月, rows] of 组) {
    const dir = join(indexDir, SHARD_DIR, 月)
    mkdirSync(dir, { recursive: true })
    const buffer = Buffer.allocUnsafe(rows.length * DIM * 4)
    rows.forEach((row, at) => {
      const vec = vectors[row] ?? new Float32Array(DIM)
      for (let k = 0; k < DIM; k += 1) buffer.writeFloatLE(vec[k] ?? 0, (at * DIM + k) * 4)
    })
    writeFileSync(join(dir, 'body.f32'), buffer)
    writeFileSync(join(dir, 'header.json'), JSON.stringify({ model: MODEL, dim: DIM, count: rows.length, month: 月, rows }, null, 2), 'utf8')
    清单.push({ 月, 条数: rows.length })
  }
  清单.sort((a, b) => (a.月 < b.月 ? 1 : -1))
  writeFileSync(join(indexDir, SHARD_DIR, '清单.json'), JSON.stringify({ 版本: 1, model: MODEL, dim: DIM, 分片: 清单 }, null, 2), 'utf8')
  loaded = null
  return { 分片数: 清单.length, 条数: units.length }
}

/** 读全部月份的分片（从新到旧）。没有分片就返回空数组，调用方退回整库。 */
export function readShards(indexDir) {
  const 根 = join(indexDir, SHARD_DIR)
  if (!existsSync(join(根, '清单.json'))) return []
  let 清单 = []
  try { 清单 = JSON.parse(readFileSync(join(根, '清单.json'), 'utf8')).分片 ?? [] } catch { return [] }
  const 出 = []
  for (const 片 of 清单) {
    const dir = join(根, 片.月)
    try {
      const header = JSON.parse(readFileSync(join(dir, 'header.json'), 'utf8'))
      const buffer = readFileSync(join(dir, 'body.f32'))
      if (buffer.length !== header.count * DIM * 4) continue
      const matrix = new Float32Array(header.count * DIM)
      for (let row = 0; row < header.count; row += 1) {
        for (let k = 0; k < DIM; k += 1) matrix[row * DIM + k] = buffer.readFloatLE((row * DIM + k) * 4)
      }
      出.push({ 月: 片.月, count: header.count, rows: header.rows ?? [], matrix })
    } catch (e) { 静默(e, '向量') }
  }
  return 出
}

/**
 * 分片检索：从新到旧扫，凑够 k 条就停。返回 [{ index: 全局行号, score }]。
 * filter 拿全局行号判断，跟整库那套一致。
 */
export function searchShards(queryVec, shards, options = {}) {
  const filter = options.filter ?? (() => true)
  const k = Math.max(1, Number(options.k) || 120)
  // 刹车（2026-12-07）：从新往老扫，凑够就停；凑不够也最多扫三片，
  // 不然一句没时间词的老问题会把所有月份全扫一遍。要全扫就给 maxShards: 0。
  const 上限 = options.maxShards === 0 ? shards.length : Math.max(1, Number(options.maxShards) || 3)
  const 出 = []
  let 扫过 = 0
  for (const 片 of shards) {
    const 本片 = cosineTop(queryVec, 片.matrix, 片.count, { k, filter: (row) => filter(片.rows[row] ?? -1) })
    for (const hit of 本片) 出.push({ index: 片.rows[hit.index] ?? -1, score: hit.score, 月: 片.月 })
    扫过 += 1
    if (出.length >= k * 2) break
    if (扫过 >= 上限) break
  }
  const 结果 = 出.sort((a, b) => b.score - a.score).slice(0, k)
  结果.扫过片数 = 扫过
  结果.总片数 = shards.length
  return 结果
}
