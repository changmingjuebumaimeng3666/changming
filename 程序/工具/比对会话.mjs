/**
 * 对照检查：新旧会话文件只有那 5 行不同，且「工具调用后面紧跟结果」这条通了。
 * 检查按宿主的口径来：先按 surfaceOp 折叠出当前表面，再在表面上验配对。
 *
 * 用法：node 比对会话.mjs <原文件> <新文件>
 */
import { readFileSync } from 'node:fs'
import { zstdDecompressSync } from 'node:zlib'

const MAGIC = Buffer.from([0x28, 0xB5, 0x2F, 0xFD])
const SURFACE_TYPES = new Set(['system/message', 'user/message', 'developer/message', 'assistant/message', 'tool/result'])

function lines(file) {
  const buffer = readFileSync(file)
  const starts = []
  let at = 0
  while ((at = buffer.indexOf(MAGIC, at)) !== -1) {
    starts.push(at)
    at += 4
  }
  const parts = []
  for (let i = 0; i < starts.length; i += 1) {
    const from = starts[i]
    const to = i + 1 < starts.length ? starts[i + 1] : buffer.length
    parts.push(zstdDecompressSync(buffer.subarray(from, to)))
  }
  return Buffer.concat(parts).toString('utf8').slice(0, -1).split('\n')
}

const [oldFile, newFile] = process.argv.slice(2)
const before = lines(oldFile)
const after = lines(newFile)
console.log(`行数 ${before.length} → ${after.length}`)
if (before.length !== after.length) {
  console.error('✗ 行数变了')
  process.exit(1)
}

const changed = []
for (let i = 0; i < before.length; i += 1) {
  if (before[i] !== after[i]) changed.push(i)
}
const expected = [113216, 113217, 113218, 113219, 113220]
const same = changed.length === expected.length && changed.every((line, index) => line === expected[index])
console.log(`改动行：${changed.join(', ')}`)
console.log(same ? '✓ 只动了那五行' : `✗ 改动的行和预期不符（预期 ${expected.join(',')}）`)

/** 按 surfaceOp 折叠出当前表面（顺序就是发给模型的顺序）。 */
function foldSurface(eventLines) {
  const surface = []
  for (const line of eventLines.slice(1)) {
    const event = JSON.parse(line)
    if (!SURFACE_TYPES.has(event.type)) continue
    if (event.surfaceOp === 'append') {
      surface.push(event.seq)
      continue
    }
    if (event.surfaceOp === undefined) continue
    const { startSeq, endSeq } = event.surfaceOp
    const first = surface.indexOf(startSeq)
    const last = surface.indexOf(endSeq)
    if (first < 0 || last < first) continue
    surface.splice(first, last - first + 1, event.seq)
  }
  return surface
}

/** 在表面上检查：带工具调用的消息后面，必须紧跟它的结果。 */
function pairingCheck(eventLines, label) {
  const bySeq = new Map()
  for (const line of eventLines.slice(1)) {
    const event = JSON.parse(line)
    bySeq.set(event.seq, event)
  }
  const surface = foldSurface(eventLines)
  const pending = new Set()
  const broken = []
  for (const seq of surface) {
    const event = bySeq.get(seq)
    if (event === undefined) continue
    if (event.type === 'assistant/message') {
      const blocks = event.data?.message?.content
      if (Array.isArray(blocks)) {
        for (const block of blocks) if (block?.type === 'tool-call') pending.add(block.id)
      }
      continue
    }
    if (event.type === 'tool/result') {
      pending.delete(event.data?.message?.toolCallId)
      continue
    }
    if (pending.size > 0) {
      broken.push(`seq ${seq} ${event.type} 前面还有没回的调用 ${[...pending].join(',')}`)
      pending.clear()
    }
  }
  console.log(`\n${label}：表面 ${surface.length} 个节点，断链 ${broken.length} 处`)
  for (const item of broken.slice(0, 5)) console.log(`  - ${item}`)
  return broken.length
}

const oldBad = pairingCheck(before, '原文件')
const newBad = pairingCheck(after, '新文件')
console.log(newBad === 0 ? '\n✓ 新文件表面上的工具调用全部紧邻结果' : '\n✗ 新文件还有断链')
console.log(oldBad > 0 && newBad === 0 ? '✓ 原文件有断链，新文件修掉了' : '')
