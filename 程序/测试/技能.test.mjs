// 技能蒸馏召回测试（2026-12-23 阶段三）
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 写技能, 找相关技能, 召回技能, 读技能 } from '../核心/技能.js'

function 造家() {
  const 家 = mkdtempSync(join(tmpdir(), '长命-技能-'))
  return { 家, 茅房: join(家, '茅房') }
}

test('写技能：落 md + 补「最后核对」日期', () => {
  const { 家, 茅房 } = 造家()
  const r = 写技能(茅房, '打包', '# 打包\n把 E 盘项目打成 zip。')
  assert.equal(r.ok, true)
  const 读 = 读技能(茅房, '打包')
  assert.equal(读.ok, true)
  assert.match(读.文本, /最后核对：\d{4}-\d{2}-\d{2}/)
  rmSync(家, { recursive: true, force: true })
})

test('写技能：正文已有「最后核对」不重复补', () => {
  const { 家, 茅房 } = 造家()
  写技能(茅房, '打包', '# 打包\n步骤。\n最后核对：2026-12-01')
  const 读 = 读技能(茅房, '打包')
  const 次 = (读.文本.match(/最后核对/g) ?? []).length
  assert.equal(次, 1)
  rmSync(家, { recursive: true, force: true })
})

test('写技能：空正文/空名报错', () => {
  const { 家, 茅房 } = 造家()
  assert.equal(写技能(茅房, 'x', '').ok, false)
  assert.equal(写技能(茅房, '', '正文').ok, false)
  rmSync(家, { recursive: true, force: true })
})

test('找相关技能：技能名直接命中优先于说明关键词', () => {
  const { 家, 茅房 } = 造家()
  写技能(茅房, '打包', '# 打包\n打包步骤。')
  写技能(茅房, '发版', '# 发版\n发布版本。')
  // 任务里直接出现「打包」→ 命中打包；「发布」撞发版说明 → 也命中但权重低
  const 名们 = 找相关技能(茅房, '帮我把这个项目打包发布一下', 3)
  assert.equal(名们[0], '打包')
  assert.ok(名们.includes('发版'))
  rmSync(家, { recursive: true, force: true })
})

test('召回技能：拼相关技能全文，没相关返回空串', () => {
  const { 家, 茅房 } = 造家()
  写技能(茅房, '打包', '# 打包\n打包的正文。')
  const 段 = 召回技能(茅房, '帮我打包', 2)
  assert.match(段, /【技能·打包】/)
  assert.match(段, /打包的正文/)
  // 无相关的任务 → 空串
  assert.equal(召回技能(茅房, '帮我写首情诗', 2), '')
  rmSync(家, { recursive: true, force: true })
})
