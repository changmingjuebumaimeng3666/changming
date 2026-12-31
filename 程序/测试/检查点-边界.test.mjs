// 检查点 · 边界补测（2026-12-31）
// 补的是《长命·检查点优化方案-2026-12-31》里 P2-8 点名的测试缺口：
//   令牌过期与复用、/cleanup、符号链接/父目录不安全、总量上限、收尾轮、
//   并发两轮、清旧内「最早自动点/最新安全点永不删」、HTTP 路由其余分支。
// 全在系统临时目录里跑，不碰真家。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造检查点 } from '../核心/检查点.js'
import { 注册检查点 } from '../../小宿主/宿主/路由/检查点.js'

function 造场(配置) {
  const 根 = mkdtempSync(join(tmpdir(), '检查点边-'))
  const 篮 = join(根, '工作篮')
  mkdirSync(篮, { recursive: true })
  const 检 = 造检查点({ 工作篮: 篮, 允许根: 篮, ...(配置 ? { 配置 } : {}) })
  return { 根, 篮, 检 }
}

function 假表() {
  const 存 = {}
  return { 存, 登记(路径, 处理) { 存[路径] = 处理 } }
}
function 假响应() {
  const r = { code: 0, body: null, writeHead(c) { r.code = c }, end(s) { r.body = JSON.parse(s) } }
  return r
}

test('令牌：用过一次就作废；过期的一律拒', async () => {
  const { 根, 篮, 检 } = 造场()
  const 文件 = join(篮, '令牌.txt')
  try {
    writeFileSync(文件, '原文', 'utf8')
    const 凭 = await 检.自动前像({ 会话号: 's-tok', 锚seq: 1, 路径: 文件, 操作: 'write_file' })
    writeFileSync(文件, '改后', 'utf8')
    const 点 = await 检.自动记后(凭, { 成功: true })
    const 预 = await 检.预览退(点.id)
    assert.ok(预.token)

    // 用一次：成
    const 退 = await 检.确认退(预.token, { 同意: true })
    assert.equal(退.restored, 1)
    // 再用同一个令牌：拒（不能拿一个旧令牌再退一次）
    await assert.rejects(() => 检.确认退(预.token, { 同意: true }), /令牌无效|已过期|已经用过/)

    // 无效令牌：拒
    await assert.rejects(() => 检.确认退('压根没有这个令牌', { 同意: true }), /令牌无效|已过期|已经用过/)
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('令牌过期：过期后确认要拒，不能照着旧预览动文件', async () => {
  const { 根, 篮, 检 } = 造场()
  const 文件 = join(篮, '过期.txt')
  try {
    writeFileSync(文件, '原文', 'utf8')
    const 凭 = await 检.自动前像({ 会话号: 's-exp', 锚seq: 1, 路径: 文件, 操作: 'write_file' })
    writeFileSync(文件, '改后', 'utf8')
    const 点 = await 检.自动记后(凭, { 成功: true })
    const 预 = await 检.预览退(点.id)
    assert.ok(预.token)
    // 令牌有效期 5 分钟：这里把时间往前拨 6 分钟（只拨这一个进程里的 Date.now）。
    const 真 = Date.now
    try {
      Date.now = () => 真() + 6 * 60 * 1000
      await assert.rejects(() => 检.确认退(预.token, { 同意: true }), /令牌/)
    } finally { Date.now = 真 }
    // 文件一点没动
    assert.equal(readFileSync(文件, 'utf8'), '改后')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('符号链接与父目录不安全：都不进点，也不写回', async () => {
  const { 根, 篮, 检 } = 造场()
  const 外 = join(根, '外')
  mkdirSync(外, { recursive: true })
  const 外文件 = join(外, '外头.txt')
  writeFileSync(外文件, '外面的内容', 'utf8')
  try {
    // junction（目录符号链接）：Windows 上不需要管理员
    const 链 = join(篮, '链')
    try { symlinkSync(外, 链, 'junction') } catch (e) { return }  // 建不了就跳过这台机器
    const 链文件 = join(链, '外头.txt')

    // 手动打点：符号链接本身不进点（没内容可存就明说，不静默建一个空点）
    await assert.rejects(
      () => 检.手动打点({ 名称: '含符号链接', 路径们: [链], 来源: 'ui' }),
      /符号链接不存/,
    )

    // 父目录是符号链接：内容能存下来，但退回时不许写回去
    const 点 = await 检.手动打点({ 名称: '父目录是链', 路径们: [链文件], 来源: 'ui' })
    assert.equal((点.entries ?? []).length, 1, '文件本身是普通文件，内容该存下来')
    const 预 = await 检.预览退(点.id)
    assert.ok(预.skipped.some((x) => x.reason === '父目录不可安全写入'), '父目录不可安全写入要拦：' + JSON.stringify(预.skipped))
    assert.equal(预.actions.length, 0, '父目录不安全就不该有动作')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('总量上限：超过总上限时明确拒绝写入，不静默丢内容', async () => {
  // 总上限 1MB，单文件上限 50MB：造一个 2MB 的文件，存储总上限先到。
  const { 根, 篮 } = 造场({ 总上限MB: 1, 单文件上限MB: 50 })
  const 文件 = join(篮, '大文件.bin')
  try {
    writeFileSync(文件, Buffer.alloc(2 * 1024 * 1024, 7))
    const 检 = 造检查点({ 工作篮: 篮, 允许根: 篮, 配置: { 总上限MB: 1, 单文件上限MB: 50 } })
    await assert.rejects(
      () => 检.自动前像({ 会话号: 's-cap', 锚seq: 1, 路径: 文件, 操作: 'write_file' }),
      /总上限/,
    )
    // 原文件没被动过
    assert.equal(existsSync(文件), true)
    assert.equal(readFileSync(文件).length, 2 * 1024 * 1024)
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('收尾轮：这一轮的状态要清干净，下一轮同一个文件能重新记前像', async () => {
  const { 根, 篮, 检 } = 造场()
  const 文件 = join(篮, '收尾.txt')
  try {
    writeFileSync(文件, '第一轮前', 'utf8')
    const 凭 = await 检.自动前像({ 会话号: 's-round', 锚seq: 1, 路径: 文件, 操作: 'write_file' })
    writeFileSync(文件, '第一轮后', 'utf8')
    const 点1 = await 检.自动记后(凭, { 成功: true })
    assert.ok(点1?.id)

    await 检.收尾轮({ 会话号: 's-round', 锚seq: 1 })

    // 下一轮同一会话、同一锚点：应当重新记一份前像（旧的挂账不能带过来）
    const 凭2 = await 检.自动前像({ 会话号: 's-round', 锚seq: 1, 路径: 文件, 操作: 'write_file' })
    assert.ok(凭2, '收尾轮之后要能重新记前像')
    assert.notEqual(凭2?.已记, true, '上一轮的前像不能被当成这一轮的')
    writeFileSync(文件, '第二轮后', 'utf8')
    const 点2 = await 检.自动记后(凭2, { 成功: true })
    assert.ok(点2?.id)
    assert.notEqual(点2.id, 点1.id)
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('并发两轮：两个会话各记各的，不互相串', async () => {
  const { 根, 篮, 检 } = 造场()
  const 甲 = join(篮, '并发甲.txt')
  const 乙 = join(篮, '并发乙.txt')
  try {
    writeFileSync(甲, '甲原', 'utf8')
    writeFileSync(乙, '乙原', 'utf8')
    const [甲凭, 乙凭] = await Promise.all([
      检.自动前像({ 会话号: 'c-甲', 锚seq: 1, 路径: 甲, 操作: 'write_file' }),
      检.自动前像({ 会话号: 'c-乙', 锚seq: 1, 路径: 乙, 操作: 'write_file' }),
    ])
    writeFileSync(甲, '甲改', 'utf8')
    writeFileSync(乙, '乙改', 'utf8')
    await Promise.all([
      检.自动记后(甲凭, { 成功: true }),
      检.自动记后(乙凭, { 成功: true }),
    ])
    const 列 = await 检.列点()
    const 甲点 = 列.find((p) => p.entries?.some((e) => e.path === 甲))
    const 乙点 = 列.find((p) => p.entries?.some((e) => e.path === 乙))
    assert.ok(甲点, '甲要有自己的点')
    assert.ok(乙点, '乙要有自己的点')
    assert.notEqual(甲点.id, 乙点.id)
    assert.equal(甲点.entries.length, 1)
    assert.equal(乙点.entries.length, 1)
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('清旧：最早的自动点与最新的安全点永远不删', async () => {
  const { 根, 篮 } = 造场({ 保留份数: 2, 保留天数: 30 })
  try {
    const 检 = 造检查点({ 工作篮: 篮, 允许根: 篮, 配置: { 保留份数: 2, 保留天数: 30 } })
    const 甲 = join(篮, '保留甲.txt')
    const 乙 = join(篮, '保留乙.txt')
    writeFileSync(甲, '甲', 'utf8')
    writeFileSync(乙, '乙', 'utf8')

    // 最早的自动点
    const 凭 = await 检.自动前像({ 会话号: 's-keep', 锚seq: 1, 路径: 甲, 操作: 'write_file' })
    writeFileSync(甲, '甲改', 'utf8')
    const 自动点 = await 检.自动记后(凭, { 成功: true })

    // 最新��安全点（退前自保）
    const 预 = await 检.预览退(自动点.id)
    const 退 = await 检.确认退(预.token, { 同意: true })
    const 安全点 = await 检.取点(退.safetyId)

    // 再造几个手动点，把份数顶掉
    for (const 名 of ['m1', 'm2', 'm3', 'm4']) {
      writeFileSync(join(篮, 名 + '.txt'), 名, 'utf8')
      await 检.手动打点({ 名称: 名, 路径们: [join(篮, 名 + '.txt')], 来源: 'ui' })
    }

    await 检.清旧()
    const 剩下的 = await 检.列点()
    const 剩的号们 = 剩下的.map((p) => p.id)
    assert.ok(剩的号们.includes(自动点.id), '最早的自动点不能删')
    assert.ok(剩的号们.includes(安全点.id), '最新的安全点不能删')
    // 份数 2：留最新的两个手动点 + 两个受保护的（最早的自动点、最新��安全点）。
    assert.equal(剩下的.length, 4, '剩下的点数：' + 剩的号们.join(','))
    assert.equal(剩下的.filter((p) => p.kind === 'manual').length, 2, '手动点按份数裁')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('路由：/cleanup、/list、/item、/status、/create、/preview、/decide 各自能走通', async () => {
  const { 根, 篮, 检 } = 造场()
  const 文件 = join(篮, '路由边.txt')
  try {
    writeFileSync(文件, '原文', 'utf8')
    const 凭 = await 检.自动前像({ 会话号: 's-rt', 锚seq: 1, 路径: 文件, 操作: 'write_file' })
    writeFileSync(文件, '改后', 'utf8')
    const 点 = await 检.自动记后(凭, { 成功: true })

    const 表 = 假表()
    // 请求体按需给：/create 要路径，别的路由用不上
    let 体 = {}
    注册检查点(表, {
      readBody: async () => 体,
      取轮状态: () => ({ 有轮在跑: false }),
      检查点: 检,
    })

    // /list
    const res1 = 假响应()
    await 表.存['/checkpoints/list']({ method: 'GET' }, res1, new URL('http://127.0.0.1/checkpoints/list'))
    assert.equal(res1.code, 200)
    assert.equal(res1.body.ok, true)
    assert.ok(res1.body.points.some((p) => p.id === 点.id))

    // /item
    const res2 = 假响应()
    await 表.存['/checkpoints/item']({ method: 'GET' }, res2, new URL('http://127.0.0.1/checkpoints/item?id=' + 点.id))
    assert.equal(res2.code, 200)
    assert.equal(res2.body.point.id, 点.id)

    // /item 找不到：404（核心层给的 notfound）
    const res2b = 假响应()
    await 表.存['/checkpoints/item']({ method: 'GET' }, res2b, new URL('http://127.0.0.1/checkpoints/item?id=cp-20260101-0000-9999'))
    assert.equal(res2b.code, 404, '找不到的检查点要 404，不是 400 也不是 409')

    // /item 编号不合法：400（跟「找不到」要分得开）
    const res2c = 假响应()
    await 表.存['/checkpoints/item']({ method: 'GET' }, res2c, new URL('http://127.0.0.1/checkpoints/item?id=' + encodeURIComponent('坏编号/../x')))
    assert.equal(res2c.code, 400, '编号不合法是 400，不是 404')

    // /status
    const res3 = 假响应()
    await 表.存['/checkpoints/status']({ method: 'GET' }, res3)
    assert.equal(res3.code, 200)
    assert.equal(res3.body.开, true)

    // /create
    体 = { name: '路由边', paths: [文件] }
    const res4 = 假响应()
    await 表.存['/checkpoints/create']({ method: 'POST' }, res4)
    assert.equal(res4.code, 200, JSON.stringify(res4.body))
    assert.equal(res4.body.ok, true)
    体 = {}

    // /preview
    体 = { id: 点.id }
    const res5 = 假响应()
    await 表.存['/checkpoints/preview']({ method: 'POST' }, res5, new URL('http://127.0.0.1/checkpoints/preview'))
    assert.equal(res5.code, 200, JSON.stringify(res5.body))
    assert.equal(res5.body.ok, true)
    assert.ok(res5.body.token)
    体 = {}

    // /decide：令牌不认识时 404
    const res6 = 假响应()
    await 表.存['/checkpoints/decide']({ method: 'POST' }, res6)
    assert.equal(res6.code, 404)

    // /cleanup
    const res7 = 假响应()
    await 表.存['/checkpoints/cleanup']({ method: 'POST' }, res7)
    assert.equal(res7.code, 200)
    assert.equal(res7.body.ok, true)

    // 方法不对要 405
    const res8 = 假响应()
    await 表.存['/checkpoints/create']({ method: 'GET' }, res8)
    assert.equal(res8.code, 405)
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('路由：一轮在跑时，退回与打点都该 409', async () => {
  const { 根, 篮, 检 } = 造场()
  try {
    const 表 = 假表()
    注册检查点(表, {
      readBody: async () => ({}),
      取轮状态: () => ({ 有轮在跑: true }),
      检查点: 检,
    })
    const res1 = 假响应()
    await 表.存['/checkpoints/restore']({ method: 'POST' }, res1)
    assert.equal(res1.code, 409)
    const res2 = 假响应()
    await 表.存['/checkpoints/create']({ method: 'POST' }, res2)
    assert.equal(res2.code, 409)
    const res3 = 假响应()
    await 表.存['/checkpoints/preview']({ method: 'POST' }, res3)
    assert.equal(res3.code, 409)
  } finally { rmSync(根, { recursive: true, force: true }) }
})
