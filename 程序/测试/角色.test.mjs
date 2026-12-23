// 测试 · 施工记录 + 角色管理器（2026-12-23）
// 施工记录是纯函数可测；角色管理器测建/列/删（派角色走端到端验收——它要真模型）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 追加施工记录, 列施工记录, 读施工尾部 } from '../核心/施工记录.js'
import { ToolService } from '../核心/工具服务.js'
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

test('工具白名单：白名单外不可见 + 调用被拒 + 撤销恢复', async () => {
  const s = new ToolService()
  s.注册({ name: 'read_file', description: '读', parameters: {} }, () => '读到了')
  s.注册({ name: 'write_file', description: '写', parameters: {} }, () => '写好了')
  assert.equal(s.声明().length, 2) // 没设白名单全可见

  s.设白名单(['read_file'])
  assert.equal(s.声明().length, 1)
  assert.equal(s.声明()[0].function.name, 'read_file')
  assert.deepEqual(s.名字表(), ['read_file'])
  // 白名单外调用被拒
  const 拒 = await s.执行('write_file', {})
  assert.ok(拒.includes('不在白名单'))
  // 白名单内照常
  assert.equal(await s.执行('read_file', {}), '读到了')
  // 撤销白名单恢复全放行
  s.设白名单(null)
  assert.equal(s.声明().length, 2)
})

test('角色管理器：冻结 / 复活 / 授权改白名单', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '长命-角色3-'))
  try {
    重置角色管理器()
    const 管理器 = 取角色管理器()
    管理器.设家当({ 角色根: join(根, '角色型') })
    await 管理器.建角色({ 名: '前端', 工具白名单: ['read_file'] })
    // 建好就是冻结态，冻结返回「本来就是冻结的」
    const 冻 = await 管理器.冻结({ 名: '前端' })
    assert.ok(冻.includes('本来就是冻结的'))
    const 活 = await 管理器.复活({ 名: '前端' })
    assert.ok(活.includes('复活'))
    const 授 = await 管理器.授权({ 名: '前端', 工具白名单: ['read_file', 'list_dir'], 允许根: ['E:/长命/工作篮'] })
    assert.ok(授.includes('改了'))
  } finally {
    rmSync(根, { recursive: true, force: true })
    重置角色管理器()
  }
})

test('角色管理器：删角色问用户（拒 / 准）', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '长命-角色4-'))
  try {
    重置角色管理器()
    const 管理器 = 取角色管理器()
    const 答们 = ['不删', '删']
    let i = 0
    管理器.设家当({ 角色根: join(根, '角色型'), 问批准: async () => 答们[i++] })
    await 管理器.建角色({ 名: '前端' })
    const 拒 = await 管理器.删角色({ 名: '前端' })
    assert.ok(拒.includes('没删'))
    const 准 = await 管理器.删角色({ 名: '前端' })
    assert.ok(准.includes('删掉'))
  } finally {
    rmSync(根, { recursive: true, force: true })
    重置角色管理器()
  }
})
