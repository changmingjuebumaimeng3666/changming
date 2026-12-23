// 测试 · 施工记录 + 角色管理器（2026-12-23）
// 施工记录是纯函数可测；角色管理器测建/列/删（派角色走端到端验收——它要真模型）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 追加施工记录, 列施工记录, 读施工尾部 } from '../核心/施工记录.js'
import { 取角色管理器, 重置角色管理器 } from '../../小宿主/宿主/角色.js'

test('施工记录：追加 + 列（最新在前）+ 读尾部', () => {
  const 根 = mkdtempSync(join(tmpdir(), '长命-施工-'))
  try {
    const 库根 = join(根, '前端')
    const a = 追加施工记录(库根, { 任务: '装个按钮', 结果: '装好了', 教训: '注意样式' })
    assert.ok(existsSync(a.文件))
    const b = 追加施工记录(库根, { 任务: '修个 bug', 结果: '修好了' })
    const 列 = 列施工记录(库根)
    assert.equal(列.length, 2)
    assert.equal(列[0].名, b.文件.split(/[\\/]/).pop()) // 最新在前
    const 尾 = 读施工尾部(库根, 2, 800)
    assert.ok(尾.includes('修个 bug'))
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('角色管理器：建角色（落角色卡）+ 列 + 删（目录留档）', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '长命-角色-'))
  try {
    重置角色管理器()
    const 管理器 = 取角色管理器()
    管理器.设家当({ 角色根: join(根, '角色型') })
    const 建 = await 管理器.建角色({ 名: '前端', 角色卡: '# 前端\n职责：写界面\n默认模型：minimax' })
    assert.ok(建.includes('建好角色'))
    assert.ok(existsSync(join(根, '角色型', '前端', '角色卡.md')))
    const 列1 = await 管理器.列角色()
    assert.ok(列1.includes('前端（冻结'))
    const 删 = await 管理器.删角色({ 名: '前端' })
    assert.ok(删.includes('删掉角色'))
    // 目录留档：删的是注册表，不是目录
    assert.ok(existsSync(join(根, '角色型', '前端', '角色卡.md')))
    const 列2 = await 管理器.列角色()
    assert.ok(列2.includes('还没有角色'))
  } finally {
    rmSync(根, { recursive: true, force: true })
    重置角色管理器()
  }
})

test('角色管理器：删不存在的角色 / 建重名的角色', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '长命-角色2-'))
  try {
    重置角色管理器()
    const 管理器 = 取角色管理器()
    管理器.设家当({ 角色根: join(根, '角色型') })
    const 删 = await 管理器.删角色({ 名: '没有的' })
    assert.ok(删.includes('没有这个角色'))
    await 管理器.建角色({ 名: '测试' })
    const 重 = await 管理器.建角色({ 名: '测试' })
    assert.ok(重.includes('已经有这个角色'))
  } finally {
    rmSync(根, { recursive: true, force: true })
    重置角色管理器()
  }
})
