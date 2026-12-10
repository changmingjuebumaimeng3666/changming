/**
 * 修 ffb05775 会话：把那次压缩的起点往前挪一条。
 *
 * 现场的真相（按表面顺序，不是事件顺序）：
 *   表面 137: 111907 assistant，带调用 call_00_ET_B4Few16X...
 *   表面 138: 111909 tool/result，正是那条调用的结果
 *   压缩区间从 111909 起 —— 结果被压掉、发起调用的那条留了下来
 *   表面上就成了「带调用的 assistant → 下一条不是结果」，DeepSeek 拒收：
 *   tool calls need immediate results
 *
 * 改法：区间起点 111909 → 111907，把那条调用和它的结果一起压掉。
 *   只改两条事件的字段：compaction/summary 的 shadowedRange/shadowedSeqs，
 *   和 checkpoint user/message 的 surfaceOp/sourceEventSeqs。
 *
 * 用法：node 修会话.mjs <原文件> <输出文件> [--write]
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { constants, zstdCompressSync, zstdDecompressSync } from 'node:zlib'

const ZSTD_MAGIC = Buffer.from([0x28, 0xB5, 0x2F, 0xFD])
const CHECKSUM = { params: { [constants.ZSTD_c_checksumFlag]: 1 } }
const SUMMARY_SEQ = 113216
const CHECKPOINT_SEQ = 113217
const OLD_START = 111909
const NEW_START = 111907
const END = 111963

const [src, dst, maybeWrite] = process.argv.slice(2)
if (src === undefined || dst === undefined) {
  console.error('用法：node 修会话.mjs <原文件> <输出文件> [--write]')
  process.exit(2)
}

function splitFrames(buffer) {
  const starts = []
  let at = 0
  while ((at = buffer.indexOf(ZSTD_MAGIC, at)) !== -1) {
    starts.push(at)
    at += 4
  }
  const frames = []
  for (let i = 0; i < starts.length; i += 1) {
    const from = starts[i]
    const to = i + 1 < starts.length ? starts[i + 1] : buffer.length
    frames.push(zstdDecompressSync(buffer.subarray(from, to)))
  }
  return frames
}

const raw = readFileSync(src)
const frames = splitFrames(raw)
const frameLines = frames.map((frame) => {
  const text = frame.toString('utf8')
  if (!text.endsWith('\n')) throw new Error('有帧不以换行结尾，切分会错位')
  return text.slice(0, -1).split('\n')
})
const lines = frameLines.flat()
console.log(`帧 ${frames.length}，行 ${lines.length}`)

const row = (seq) => JSON.parse(lines[seq + 1]) // 第 0 行是 header
const put = (seq, value) => { lines[seq + 1] = JSON.stringify(value) }

const summary = row(SUMMARY_SEQ)
const checkpoint = row(CHECKPOINT_SEQ)
const caller = row(NEW_START)
const result = row(OLD_START)

if (summary.type !== 'compaction/summary' || checkpoint.type !== 'user/message') throw new Error('事件类型对不上，停下')

// 安全断言：111907 是一条带调用的 assistant，111909 是它的结果
const callIds = (caller.data?.message?.content ?? []).filter((b) => b?.type === 'tool-call').map((b) => b.id)
if (caller.type !== 'assistant/message' || callIds.length === 0) throw new Error('111907 不是带工具调用的 assistant，停下')
if (result.type !== 'tool/result' || !callIds.includes(result.data?.message?.toolCallId)) {
  throw new Error(`111909 不是 ${callIds.join(',')} 的结果，停下`)
}
console.log(`起点前挪：${OLD_START} → ${NEW_START}（调用 ${callIds[0]} 与结果一起压）`)

// 1. summary：区间和多出来的那个节点
if (result.seq === undefined) throw new Error('读取异常')
const oldSeqs = summary.data.shadowedSeqs
if (oldSeqs[0] !== OLD_START) throw new Error(`shadowedSeqs 首项是 ${oldSeqs[0]}，不是 ${OLD_START}`)
if (oldSeqs.at(-1) !== END) throw new Error(`shadowedSeqs 末项是 ${oldSeqs.at(-1)}，不是 ${END}`)
const newSeqs = [NEW_START, ...oldSeqs]
console.log(`shadowedSeqs：${oldSeqs.length} 条 → ${newSeqs.length} 条`)

put(SUMMARY_SEQ, {
  ...summary,
  data: {
    ...summary.data,
    shadowedRange: { ...summary.data.shadowedRange, start: NEW_START },
    shadowedSeqs: newSeqs,
  },
})

// 2. checkpoint：替换区间与来源事件（要在 shadowed 前面补上 111907）
if (checkpoint.surfaceOp?.startSeq !== OLD_START) throw new Error('checkpoint 的 surfaceOp.startSeq 对不上，停下')
const oldSources = checkpoint.sourceEventSeqs
const newSources = [...oldSources, NEW_START].sort((a, b) => a - b)
console.log(`sourceEventSeqs：${oldSources.length} 条 → ${newSources.length} 条`)

put(CHECKPOINT_SEQ, {
  ...checkpoint,
  surfaceOp: { ...checkpoint.surfaceOp, startSeq: NEW_START },
  sourceEventSeqs: newSources,
})

// 按原帧的行数重新分组压缩
let cursor = 0
const outFrames = frameLines.map((chunk) => {
  const text = lines.slice(cursor, cursor + chunk.length).join('\n') + '\n'
  cursor += chunk.length
  return zstdCompressSync(Buffer.from(text, 'utf8'), CHECKSUM)
})
if (cursor !== lines.length) throw new Error(`行数对不上：${cursor} != ${lines.length}`)

const merged = Buffer.concat(outFrames)
console.log(`新文件 ${merged.length} 字节（原 ${raw.length}）`)
if (maybeWrite === '--write') {
  writeFileSync(dst, merged)
  console.log(`已写 ${dst}`)
} else {
  console.log('没写，加 --write 才落盘')
}
