// 沙箱自检 · 独立进程（2026-12-13）
//
// 为什么独立：自检要起一次执行器 + pwsh + 四步读写。以前在宿主进程里同步跑，
// 会把事件循环堵死——整个宿主假死，界面什么都点不动。
// 现在这个脚本自己跑、自己写缓存，宿主只读缓存，永远不会被它拖累。
//
// 用法：node 程序\工具\沙箱自检.mjs [执行器路径]
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { createHash } from 'node:crypto'

const 这里 = dirname(fileURLToPath(import.meta.url))
const 程序根 = join(这里, '..', '..')
const 执行器 = process.argv[2] && process.argv[2] !== '' ? process.argv[2] : join(程序根, '程序', '插件', '启动器-沙箱.exe')
const 脚本 = join(这里, '沙箱自检.ps1')
// 2027-01-03：文件名里带执行器的指纹。
// 以前只按天：同一天换一副执行器，两边的结论互相盖——
// 一台机器上跑两套（隔离实例各有各的执行器）时，A 的结论会把 B 的顶掉。
const 指纹 = createHash('sha256').update(String(执行器)).digest('hex').slice(0, 8)
const 缓存 = join(程序根, 'logs', '沙箱自检-' + new Date().toISOString().slice(0, 10) + '-' + 指纹 + '.json')

function 落盘(果) {
  try {
    mkdirSync(dirname(缓存), { recursive: true })
    writeFileSync(缓存, JSON.stringify({ 执行器, ...果 }), 'utf8')
  } catch (e) {
    console.log('[沙箱自检] 缓存写不下去：' + String(e?.message ?? e))
  }
}

if (!existsSync(执行器)) {
  const 果 = { 好: false, 说明: '执行器不在：' + 执行器, 码: -1 }
  落盘(果)
  console.log('[沙箱自检] ' + 果.说明)
  process.exit(0)
}

// 自检用一次性临时目录，不碰真工作区（授权要递归铺一遍，真工作区太大也重要）。
const 临时 = mkdtempSync(join(tmpdir(), '长命-自检-'))
let 果 = { 好: false, 说明: '没跑起来', 码: -1 }
try {
  const 参 = ['--模式', 'workspace-write', '--工作区', 临时, '--', 'pwsh', '-NoProfile', '-NonInteractive', '-File', 脚本, '-工作区', 临时]
  const r = spawnSync(执行器, 参, { encoding: 'utf8', timeout: 60000 })
  果 = {
    好: r.status === 0,
    说明: String((r.stdout || '') + (r.stderr || '')).trim().slice(0, 300),
    码: Number(r.status ?? -1),
  }
} catch (e) {
  果 = { 好: false, 说明: String(e?.message ?? e), 码: -1 }
} finally {
  try { rmSync(临时, { recursive: true, force: true }) } catch { /* 删不掉就留着 */ }
}
落盘(果)
console.log('[沙箱自检] ' + (果.好 ? '通过' : '没过（码 ' + 果.码 + '）：' + 果.说明))
process.exit(0)
