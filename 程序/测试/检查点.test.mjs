// 检查点（2026-12-27）：自动前像、手动圈定、预览确认、退回前自保。
// 全在系统临时目录里跑，不碰真家。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造检查点, 设检查点依赖 } from '../核心/检查点.js'
import { 环境 } from '../核心/环境.js'
import { 设地盘, 干活 } from '../核心/工作台.js'
import { 设可写根 } from '../核心/可写根.js'
import { 设允许根 } from '../核心/工具.js'
import { 注册 as 注册文件工具 } from '../核心/工具定义/工具-文件.js'

function 造场() {
  const 根 = mkdtempSync(join(tmpdir(), '检查点-'))
  const 篮 = join(根, '工作篮')
  mkdirSync(篮, { recursive: true })
  const 检 = 造检查点({ 工作篮: 篮, 允许根: 篮 })
  return { 根, 篮, 检 }
}

test('自动前像：edit/write 之后能退回原文，退前自保能再拿回来', async () => {
  const { 根, 篮, 检 } = 造场()
  const 文件 = join(篮, '笔记.txt')
  writeFileSync(文件, '原文', 'utf8')
  try {
    const 凭 = await 检.自动前像({ 会话号: 's1', 锚seq: 1, 路径: 文件, 操作: 'write_file' })
    writeFileSync(文件, '改后', 'utf8')
    const 点 = await 检.自动记后(凭, { 成功: true, 操作: 'write_file' })
    assert.ok(点?.id)
    const 全 = await 检.列点()
    assert.equal(全.length, 1)
    assert.equal(全[0].kind, 'auto')
    assert.equal(全[0].entries[0].before.present, true)
    assert.equal(全[0].entries[0].after.present, true)

    const 预 = await 检.预览退(点.id)
    assert.equal(预.counts.restore, 1)
    assert.ok(预.token)
    const 退 = await 检.确认退(预.token, { 同意: true, 会话号: 's1' })
    assert.equal(退.restored, 1)
    assert.equal(readFileSync(文件, 'utf8'), '原文')

    const 安全 = await 检.取点(退.safetyId)
    assert.equal(安全.kind, 'safety')
    assert.equal(安全.entries[0].before.present, true)
    const 再预 = await 检.预览退(安全.id)
    assert.equal(再预.counts.restore, 1)
    const 再退 = await 检.确认退(再预.token, { 同意: true })
    assert.equal(再退.restored, 1)
    assert.equal(readFileSync(文件, 'utf8'), '改后')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('自动前像：新文件退回要删掉；退前自保先存内容，之后能恢复', async () => {
  const { 根, 篮, 检 } = 造场()
  const 文件 = join(篮, '新文件.txt')
  try {
    const 凭 = await 检.自动前像({ 会话号: 's1', 锚seq: 2, 路径: 文件, 操作: 'write_file' })
    assert.equal(凭.新文件, true)
    writeFileSync(文件, '刚写的', 'utf8')
    const 点 = await 检.自动记后(凭, { 成功: true, 操作: 'write_file' })
    const 项 = (await 检.取点(点.id)).entries[0]
    assert.equal(项.before.present, false)
    assert.equal(项.after.present, true)

    const 预 = await 检.预览退(点.id)
    assert.equal(预.counts.delete, 1)
    assert.equal(预.actions[0].action, 'delete')
    const 退 = await 检.确认退(预.token, { 同意: true })
    assert.equal(退.deleted, 1)
    assert.equal(existsSync(文件), false)

    const 安全 = await 检.取点(退.safetyId)
    assert.equal(安全.entries[0].before.present, true)
    const 再预 = await 检.预览退(安全.id)
    assert.equal(再预.actions[0].action, 'restore')
    const 再退 = await 检.确认退(再预.token, { 同意: true })
    assert.equal(再退.restored, 1)
    assert.equal(readFileSync(文件, 'utf8'), '刚写的')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('手动目录打点：恢复改动、删掉后来新建的，退前自保能整个还回来', async () => {
  const { 根, 篮, 检 } = 造场()
  const 目录 = join(篮, '稿子')
  mkdirSync(目录, { recursive: true })
  const 甲 = join(目录, '甲.txt')
  writeFileSync(甲, 'A-旧', 'utf8')
  try {
    const 点 = await 检.手动打点({ 名称: '原稿', 路径们: [目录], 来源: 'ui' })
    assert.equal(点.complete, true)
    assert.equal(点.summary.fileCount, 1)
    writeFileSync(甲, 'A-改', 'utf8')
    const 乙 = join(目录, '乙.txt')
    writeFileSync(乙, 'B-新', 'utf8')

    const 预 = await 检.预览退(点.id)
    const 按 = Object.fromEntries(预.actions.map((x) => [x.path, x.action]))
    assert.equal(按[甲], 'restore')
    assert.equal(按[乙], 'delete')
    const 退 = await 检.确认退(预.token, { 同意: true, 会话号: 's1' })
    assert.equal(退.restored, 1)
    assert.equal(退.deleted, 1)
    assert.equal(readFileSync(甲, 'utf8'), 'A-旧')
    assert.equal(existsSync(乙), false)

    // 乙是新文件、甲被用户改过，两者在打扰点之前都未必有现成对象；自保点必须自己先存。
    const 安全 = await 检.取点(退.safetyId)
    const 安 = Object.fromEntries(安全.entries.map((x) => [x.path, x.before]))
    assert.equal(安[甲].present, true)
    assert.equal(安[乙].present, true)
    const 再预 = await 检.预览退(安全.id)
    const 再按 = Object.fromEntries(再预.actions.map((x) => [x.path, x.action]))
    assert.equal(再按[甲], 'restore')
    assert.equal(再按[乙], 'restore')
    const 再退 = await 检.确认退(再预.token, { 同意: true })
    assert.equal(再退.restored, 2)
    assert.equal(readFileSync(甲, 'utf8'), 'A-改')
    assert.equal(readFileSync(乙, 'utf8'), 'B-新')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('外部改过：默认跳过不覆盖，明确强制才退', async () => {
  const { 根, 篮, 检 } = 造场()
  const 文件 = join(篮, '外改.txt')
  writeFileSync(文件, '原', 'utf8')
  try {
    const 凭 = await 检.自动前像({ 会话号: 's1', 锚seq: 3, 路径: 文件, 操作: 'write_file' })
    writeFileSync(文件, '代理写', 'utf8')
    const 点 = await 检.自动记后(凭, { 成功: true })
    writeFileSync(文件, '用户手改', 'utf8')
    const 预 = await 检.预览退(点.id)
    assert.equal(预.token, null)
    assert.equal(预.actions.length, 0)
    assert.ok(预.skipped.some((x) => x.reason === 'external_changed'))

    const 强预 = await 检.预览退(点.id, { 强制外部覆盖: true })
    assert.ok(强预.token)
    assert.equal(强预.counts.restore, 1)
    await assert.rejects(() => 检.确认退(强预.token, { 同意: true }), /强制/)
    // 令牌在上面的异常里没被消费，明确带强制仍可继续。
    const 退 = await 检.确认退(强预.token, { 同意: true, 强制: true })
    assert.equal(退.restored, 1)
    assert.equal(readFileSync(文件, 'utf8'), '原')
    const 安全 = await 检.取点(退.safetyId)
    assert.equal(安全.entries[0].before.present, true)
    const 预安 = await 检.预览退(安全.id)
    assert.equal(预安.counts.restore, 1)
    const 退安 = await 检.确认退(预安.token, { 同意: true })
    assert.equal(退安.restored, 1)
    assert.equal(readFileSync(文件, 'utf8'), '用户手改')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('同一轮多次改同一文件：自动点只记一次，退到最早还原回本轮前', async () => {
  const { 根, 篮, 检 } = 造场()
  const 文件 = join(篮, '多次.txt')
  writeFileSync(文件, '0', 'utf8')
  try {
    let 凭 = await 检.自动前像({ 会话号: 's2', 锚seq: 7, 路径: 文件, 操作: 'edit_file' })
    writeFileSync(文件, '1', 'utf8')
    const 点 = await 检.自动记后(凭, { 成功: true })
    凭 = await 检.自动前像({ 会话号: 's2', 锚seq: 7, 路径: 文件, 操作: 'edit_file' })
    assert.equal(凭.已记, true)
    writeFileSync(文件, '2', 'utf8')
    await 检.自动记后(凭, { 成功: true })
    const 列 = await 检.列点()
    assert.equal(列.length, 1)
    assert.equal(列[0].entries[0].ops, 2)
    const 预 = await 检.预览退(点.id)
    const 退 = await 检.确认退(预.token, { 同意: true })
    assert.equal(退.restored, 1)
    assert.equal(readFileSync(文件, 'utf8'), '0')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('一次写失败不建档；敏感文件跳过；关闭只停自动、仍可手动', async () => {
  const { 根, 篮 } = 造场()
  const 文件 = join(篮, '失败.txt')
  writeFileSync(文件, '旧', 'utf8')
  try {
    const 检 = 造检查点({ 工作篮: 篮, 允许根: 篮 })
    const 凭 = await 检.自动前像({ 会话号: 's3', 锚seq: 1, 路径: 文件, 操作: 'write_file' })
    await 检.自动记后(凭, { 成功: false })
    assert.equal((await 检.列点()).length, 0)
    // 失败释放挂账后同址还能再正常记
    const 凭2 = await 检.自动前像({ 会话号: 's3', 锚seq: 1, 路径: 文件, 操作: 'write_file' })
    writeFileSync(文件, '新', 'utf8')
    await 检.自动记后(凭2, { 成功: true })
    assert.equal((await 检.列点()).length, 1)

    const 密文件 = join(篮, '.env')
    writeFileSync(密文件, 'SECRET=1', 'utf8')
    let 密凭 = await 检.自动前像({ 会话号: 's3', 锚seq: 2, 路径: 密文件, 操作: 'write_file' })
    assert.equal(密凭.跳过, true)
    await 检.自动记后(密凭, { 成功: true })
    assert.equal((await 检.列点()).length, 1)

    const 关检 = 造检查点({ 工作篮: 篮, 允许根: 篮, 配置: { 开: false } })
    assert.equal(await 关检.自动前像({ 会话号: 's3', 锚seq: 3, 路径: 文件, 操作: 'write_file' }), null)
    const 手点 = await 关检.手动打点({ 路径们: [文件], 名称: '关了自动仍可手动' })
    assert.ok(手点?.id, '配置关闭只停自动前像，手动打点仍应可用')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('write_file 真走工作台：保存的是写前原文，能退回并再拿回新文', async () => {
  const { 根, 篮 } = 造场()
  const 文件 = join(篮, '工作台.txt')
  writeFileSync(文件, '写前', 'utf8')
  const 环 = new 环境()
  try {
    设地盘(篮, 环)
    设可写根([篮], 环)
    const 检 = 设检查点依赖({ 工作篮: 篮, 允许根: 篮 })
    const 回 = await 干活({ 做: 'write', 路径: 文件, 内容: '写后' }, { 环境: 环, 会话号: 'sw', 检查点轮: 5 })
    assert.equal(回?.错误, undefined, JSON.stringify(回))
    assert.equal(readFileSync(文件, 'utf8'), '写后')
    const 列 = await 检.列点()
    assert.equal(列.length, 1)
    const 预 = await 检.预览退(列[0].id)
    assert.equal(预.actions[0].action, 'restore', '前像必须是写前磁盘内容，不是刚传进去的新内容')
    const 退 = await 检.确认退(预.token, { 同意: true, 会话号: 'sw' })
    assert.equal(退.restored, 1)
    assert.equal(readFileSync(文件, 'utf8'), '写前')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('edit_file 真走文件工具：改前自动存原像，确认后退得回', async () => {
  const { 根, 篮 } = 造场()
  const 文件 = join(篮, '编辑.txt')
  writeFileSync(文件, '旧文字', 'utf8')
  const 环 = new 环境()
  try {
    设允许根(篮, 环)
    设地盘(篮, 环)
    const 检 = 设检查点依赖({ 工作篮: 篮, 允许根: 篮 })
    let 编辑 = null
    注册文件工具({ 注册(定义, 执行) { if (定义.name === 'edit_file') 编辑 = 执行 } })
    assert.equal(typeof 编辑, 'function')
    const 回 = await 编辑({ path: 文件, old_string: '旧', new_string: '新' }, { 环境: 环, 会话号: 'se', 检查点轮: 6 })
    assert.match(回, /改好了/)
    assert.equal(readFileSync(文件, 'utf8'), '新文字')
    const 列 = await 检.列点()
    assert.equal(列.length, 1)
    assert.equal(列[0].entries[0].ops, 1)
    const 预 = await 检.预览退(列[0].id)
    assert.equal(预.counts.restore, 1)
    const 退 = await 检.确认退(预.token, { 同意: true, 会话号: 'se' })
    assert.equal(退.restored, 1)
    assert.equal(readFileSync(文件, 'utf8'), '旧文字')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('主脑工具退：问 UI 的事件不被点类型盖掉，并带工具来源', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '检查点-'))
  const 篮 = join(根, '工作篮')
  mkdirSync(篮, { recursive: true })
  const 文件 = join(篮, '确认.txt')
  const 事件们 = []
  try {
    writeFileSync(文件, '原文', 'utf8')
    const 检 = 造检查点({ 工作篮: 篮, 允许根: 篮, 有听众: () => true, 发事件: (e) => 事件们.push(e) })
    const 凭 = await 检.自动前像({ 会话号: 's-ui', 锚seq: 1, 路径: 文件, 操作: 'write_file' })
    writeFileSync(文件, '改后', 'utf8')
    const 点 = await 检.自动记后(凭, { 成功: true, 操作: 'write_file' })
    const 待 = 检.检查点工具退({ id: 点.id }, { 会话号: 's-ui' })
    for (let i = 0; i < 50 && !事件们.some((e) => e.kind === 'checkpoint询问'); i += 1) await new Promise((r) => setTimeout(r, 5))
    const 问 = 事件们.find((e) => e.kind === 'checkpoint询问')
    assert.ok(问, '应发出 checkpoint询问 事件：' + JSON.stringify(事件们))
    assert.equal(问.来源, 'tool')
    assert.equal(问.点类, 'auto')
    assert.equal(问.会话号, 's-ui')
    assert.equal(问.counts.restore, 1)
    assert.equal(问.kind, 'checkpoint询问')
    assert.equal(检.答检查点询问(问.令牌, true), true)
    const 回 = await 待
    assert.match(回, /已退回/)
    assert.equal(readFileSync(文件, 'utf8'), '原文')
  } finally { rmSync(根, { recursive: true, force: true }) }
})
