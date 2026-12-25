// 完全权限 ⇔ 不问、只留痕（2026-12-25 · 审批收口第 4 步）
//
// 用户把文件沙箱切到「完全权限」（沙箱开=false）以后，守门不该再弹卡；
// 但放行要留痕（跟通行证一个理：放行不等于没记录）。
// 两个分寸要钉住：
//   · 默认环境里那份 沙箱{开:false} 是「没设过的底」，不算完全权限——照旧要问；
//   · 审批策略「从不」压过完全权限——那是用户明说一律拒。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 做守门, 清放行 } from '../核心/守门.js'
import { 结果 } from '../核心/审批.js'
import { 环境 } from '../核心/环境.js'
import { 设沙箱 } from '../核心/工作台.js'
import { 求审计路 } from '../核心/审计.js'

const 地盘 = 'E:\\长命\\工作篮'
const 允许根 = 'E:\\长命'

function 记数审批(答 = 结果.允许一次) {
  const 记 = { 问了几次: 0 }
  return { 记, 问: async () => { 记.问了几次 += 1; return 答 } }
}

test('完全权限：越界不再问人，直接放行并留痕', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '完全权限-'))
  try {
    const 环 = new 环境()
    环.审计路 = 求审计路(根, '沙箱审计.jsonl')
    设沙箱({ 开: false, 模式: 'workspace-write' }, 环)
    清放行(环)
    const 审 = 记数审批()
    const 守 = 做守门({ 地盘, 允许根, 审批: 审, 环境: 环 })
    const 判 = await 守('write_file', { path: 'C:\\x.txt' })
    assert.equal(审.记.问了几次, 0, '完全权限下不该再弹卡')
    assert.equal(判?.放行, true, '要放行')
    assert.ok(Array.isArray(判?.已批准) && 判.已批准.includes('C:\\x.txt'), '凭据也要交下去')
    assert.ok(readFileSync(环.审计路, 'utf8').includes('完全权限放行'), '放行要留痕')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('沙箱在工作区档：越界照旧要问', async () => {
  const 环 = new 环境()
  设沙箱({ 开: true, 模式: 'workspace-write' }, 环)
  清放行(环)
  const 审 = 记数审批(结果.拒绝)
  const 守 = 做守门({ 地盘, 允许根, 审批: 审, 环境: 环 })
  const 判 = await 守('write_file', { path: 'C:\\x.txt' })
  assert.equal(审.记.问了几次, 1, '工作区档要问')
  assert.equal(typeof 判, 'string')
})

test('沙箱没设过（默认那个底）：不算完全权限，照旧要问', async () => {
  const 环 = new 环境() // 没调 设沙箱
  清放行(环)
  const 审 = 记数审批(结果.拒绝)
  const 守 = 做守门({ 地盘, 允许根, 审批: 审, 环境: 环 })
  const 判 = await 守('write_file', { path: 'C:\\x.txt' })
  assert.equal(审.记.问了几次, 1, '没设过沙箱不等于完全权限')
  assert.equal(typeof 判, 'string')
})

test('审批策略「从不」压过完全权限：照旧拒', async () => {
  const 环 = new 环境()
  设沙箱({ 开: false, 模式: 'workspace-write' }, 环)
  清放行(环)
  const 审 = { 问: async () => 结果.拒绝, 看策略: () => '从不' }
  const 守 = 做守门({ 地盘, 允许根, 审批: 审, 环境: 环 })
  const 判 = await 守('write_file', { path: 'C:\\x.txt' })
  assert.equal(typeof 判, 'string', '策略「从不」时要拒')
  assert.ok(判.includes('被拦住'))
})
