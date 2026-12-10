/**
 * 把 app.asar 解到指定目录，供离线跑宿主自己的校验代码。
 * 用法：node 解asar.mjs <app.asar> <输出目录>
 */
import { closeSync, mkdirSync, openSync, readSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const [archive, outDir] = process.argv.slice(2)
const fd = openSync(archive, 'r')
const head = Buffer.alloc(16)
readSync(fd, head, 0, 16, 0)
const headerSize = head.readUInt32LE(12)
const headerBuf = Buffer.alloc(headerSize)
readSync(fd, headerBuf, 0, headerSize, 16)
const tree = JSON.parse(headerBuf.toString('utf8'))
// asar 在 header JSON 后补到 4 字节对齐
const dataBase = 16 + headerSize + ((4 - (headerSize % 4)) % 4)

let count = 0
let bytes = 0
let skipped = 0
const queued = []

function walk(node, path) {
  if (!node.files) return
  for (const [name, entry] of Object.entries(node.files)) {
    const next = path === '' ? name : `${path}/${name}`
    if (entry.files) {
      walk(entry, next)
      continue
    }
    queued.push({
      path: next,
      size: Number(entry.size),
      offset: Number(entry.offset),
      unpacked: entry.unpacked === true,
    })
  }
}

walk(tree, '')
console.log(`文件 ${queued.length} 个`)

for (const file of queued) {
  if (file.unpacked === true || !Number.isFinite(file.offset)) {
    skipped += 1
    continue
  }
  const target = join(outDir, file.path)
  mkdirSync(dirname(target), { recursive: true })
  const buf = Buffer.alloc(file.size)
  if (file.size > 0) readSync(fd, buf, 0, file.size, dataBase + file.offset)
  writeFileSync(target, buf)
  count += 1
  bytes += file.size
  if (count % 2000 === 0) console.log(`  ${count}/${queued.length}`)
}

closeSync(fd)
console.log(`完成：${count} 个文件，${(bytes / 1024 / 1024).toFixed(1)} MB → ${outDir}；跳过 unpacked ${skipped} 个`)
