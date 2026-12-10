/**
 * 用宿主自己的读盘代码验一份会话文件：
 * 解 zstd 帧 → 拼回明文 JSONL → 调 scanLog（启动时读会话走的就是这条路）。
 *
 * 用法：node 验会话.mjs <session.v4.jsonl.zstd>
 */
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { zstdDecompressSync } from 'node:zlib'

const ROOT = 'D:/deepseek工作区/记忆/备份/_asar-解包/dsh/node_modules/@deepseek-ai'
const MAGIC = Buffer.from([0x28, 0xB5, 0x2F, 0xFD])

const file = process.argv[2]
if (file === undefined) {
  console.error('用法：node 验会话.mjs <session.v4.jsonl.zstd>')
  process.exit(2)
}

const buffer = readFileSync(file)
const starts = []
let at = 0
while ((at = buffer.indexOf(MAGIC, at)) !== -1) {
  starts.push(at)
  at += 4
}
const frames = []
for (let i = 0; i < starts.length; i += 1) {
  const from = starts[i]
  const to = i + 1 < starts.length ? starts[i + 1] : buffer.length
  try {
    frames.push(zstdDecompressSync(buffer.subarray(from, to)))
  } catch (error) {
    console.error(`✗ 第 ${i + 1} 帧解不开：${error?.message ?? error}`)
    process.exit(1)
  }
}
const text = Buffer.concat(frames)
if (text.at(-1) !== 0x0a) {
  console.error('✗ 拼出来的明文不以换行结尾')
  process.exit(1)
}
console.log(`帧 ${frames.length}，明文 ${(text.length / 1024 / 1024).toFixed(1)} MB`)

const { scanLog } = await import(pathToFileURL(`${ROOT}/dsh-session-persistence-jsonl/lib/index.js`).href)

const lines = text.toString('utf8').slice(0, -1).split('\n')
const { header, ..._rest } = (() => {
  const parsed = JSON.parse(lines[0])
  const meta = { ...parsed }
  delete meta.type // 文件头带 type:"session"，校验前要剥掉
  return { header: meta }
})()
const events = lines.slice(1).map((line) => JSON.parse(line))
console.log(`事件 ${events.length} 条`)

const sessionModule = await import(pathToFileURL(`${ROOT}/dsh-session/lib/index.js`).href)
const formatModule = await import(pathToFileURL(`${ROOT}/dsh-session-format-v3-to-v4/lib/index.js`).href)
const { KNOWN_SESSION_EVENT_TYPES } = sessionModule
console.log(`已知类型 ${KNOWN_SESSION_EVENT_TYPES.size} 种`)

try {
  formatModule.restoreReleasedV4Artifact({ header, events, inheritedEventCount: 0 }, KNOWN_SESSION_EVENT_TYPES)
  console.log('✓ 通过宿主校验（header + 事件行 + 关系）')
} catch (error) {
  console.error(`✗ 校验失败：${error?.message ?? error}`)
  process.exit(1)
}
