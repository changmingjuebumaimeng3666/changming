// 路径真实化 · 守门这一层（2027-01-03）
// 锁三件事：
//   1. junction 指向根外时，守门要认成越界——以前按字面判，等于放过；
//   2. 写闸也一样：可写根里的 junction 指到根外，写要点头；
//   3. 8.3 短名跟长名是同一个文件，判的时候得当成同一个。
//
// 全在系统临时目录里造夹具，不碰真家、不碰真工作篮。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname, basename } from 'node:path'
import { execFileSync } from 'node:child_process'
import { 挑外部路径, 做守门, 清放行 } from '../核心/守门.js'
import { 真实路径, 在真根内 } from '../核心/真实路径.js'
import { 同路径 } from '../核心/路径范围.js'
import { 结果 } from '../核心/审批.js'
import { 环境 } from '../核心/环境.js'
import { 设可写根 } from '../核心/可写根.js'

function 造夹具(前缀) {
  const 根 = mkdtempSync(join(tmpdir(), 前缀))
  const 里 = join(根, '里')
  const 外 = join(根, '外')
  mkdirSync(里, { recursive: true })
  mkdirSync(外, { recursive: true })
  writeFileSync(join(外, 'a.txt'), 'x', 'utf8')
  symlinkSync(外, join(里, 'link'), 'junction')
  return { 根, 里, 外 }
}

test('真实路径：junction 指向别处时能解开', () => {
  const 场 = 造夹具('长命-真-')
  try {
    const 真 = 真实路径(join(场.里, 'link', 'a.txt'))
    assert.ok(!真.includes('\\里\\'), '真实路径不该还指着 junction：' + 真)
    assert.ok(真.includes('外'), '真实路径要落到外面那个去：' + 真)
  } finally { rmSync(场.根, { recursive: true, force: true }) }
})

test('真实路径：还没建的文件，尾巴拼在真实父目录后头', () => {
  const 场 = 造夹具('长命-新-')
  try {
    const 真 = 真实路径(join(场.里, 'link', '还没建.txt'))
    assert.ok(!真.includes('\\里\\link\\'), '不存在的尾巴也不能还指着 junction：' + 真)
    assert.ok(真.includes('外'), '要落到外面那个去：' + 真)
  } finally { rmSync(场.根, { recursive: true, force: true }) }
})

test('守门：junction 指向允许根外，要认成越界（以前按字面判放过了）', async () => {
  const 场 = 造夹具('长命-真门-')
  try {
    const 出 = 挑外部路径({ path: join(场.里, 'link', 'a.txt') }, { 地盘: 场.里, 允许根: 场.里 })
    assert.equal(出.length, 1, 'junction 指向根外，必须算越界')
    清放行()
    const 守 = 做守门({ 地盘: 场.里, 允许根: 场.里, 审批: { 问: async () => 结果.拒绝 } })
    const 判 = await 守('write_file', { path: join(场.里, 'link', 'a.txt') })
    assert.equal(typeof 判, 'string')
    assert.ok(判.includes('被拦住'), '得真拦下来')
  } finally { rmSync(场.根, { recursive: true, force: true }) }
})

test('写闸：可写根里的 junction 指到根外，写要点头', async () => {
  const 场 = 造夹具('长命-写闸-')
  const 环 = new 环境()
  设可写根([场.里], 环)
  try {
    const 守 = 做守门({ 地盘: 场.里, 允许根: 场.里, 审批: { 问: async () => 结果.拒绝 }, 环境: 环 })
    const 判 = await 守('edit_file', { path: join(场.里, 'link', 'a.txt'), old_string: 'x', new_string: 'y' })
    assert.equal(typeof 判, 'string', '写要问人：' + String(判))
    assert.ok(判.includes('被拦住'), '得真拦下来')
  } finally { rmSync(场.根, { recursive: true, force: true }) }
})

/** 8.3 短名：问 dir /x 要一份（这台机器没开 8.3 名字就返回 null）。 */
function 短名(全) {
  if (process.platform !== 'win32') return null
  try {
    const 出 = execFileSync('cmd', ['/c', 'dir', '/x', dirname(全)], { encoding: 'utf8' })
    for (const 行 of 出.split(/\r?\n/)) {
      const 格 = 行.trim().split(/\s+/)
      if (格.length < 5) continue
      if (格[4].toUpperCase() !== basename(全).toUpperCase()) continue
      const 短 = 格[3]
      if (!/^[A-Z0-9_~]+\./i.test(短)) continue      // 不是短名（跟长名一样）
      return join(dirname(全), 短)
    }
  } catch (e) { /* 问不到就跳过 */ }
  return null
}

test('8.3 短名：短名跟长名是同一个文件，判的时候得当成同一个', () => {
  const 根 = mkdtempSync(join(tmpdir(), '长命-短名-'))
  try {
    const 长 = join(根, 'a-very-long-file-name-for-the-short-name-test.md')
    writeFileSync(长, 'x', 'utf8')
    const 短 = 短名(长)
    if (!短) return   // 这台机器没开 8.3 名字，跳过
    assert.ok(同路径(真实路径(短), 真实路径(长)), '短名要解到同一个文件：' + 短)
    // 普通 realpathSync 解不开短名，只有 native 能——真实路径必须走 native
    assert.ok(同路径(真实路径(短), 真实路径(长)), '两次解出来的得是同一条')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('在真根内：字面在根里、真实在根外，要判成不在', () => {
  const 场 = 造夹具('长命-真根-')
  try {
    assert.equal(在真根内(join(场.里, 'link', 'a.txt'), [场.里]), false)
    assert.equal(在真根内(join(场.里, 'a.txt'), [场.里]), true)
  } finally { rmSync(场.根, { recursive: true, force: true }) }
})