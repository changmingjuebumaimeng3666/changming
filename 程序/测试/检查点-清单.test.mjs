// 检查点 · 关键文件清单（2026-12-31）
// 测三件事：
//   一、试算：一条图样到底认到几个文件，当场能数出来（写错不保护是白名单最大的坑）；
//   二、改清单：写配置、回试算，改完下一条命令的前像就按新清单来；
//   三、模型那条路：模型能提，但**必须用户点头**才生效——没点头就一条不改。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造检查点 } from '../核心/检查点.js'
import 插件 from '../插件/检查点/index.js'

function 造场(配置 = {}) {
  const 根 = mkdtempSync(join(tmpdir(), '检查点单-'))
  const 篮 = join(根, '工作篮')
  const 关键 = join(篮, '关键')
  mkdirSync(关键, { recursive: true })
  const 环 = { 允许根: 篮, 允许根们: [篮], 可写根们: [篮], 额外根们: [], 地盘根: 篮 }
  let 设 = { 关键文件: ['关键/*.md'], 保留份数: 100, 保留天数: 30, ...配置 }
  const 检 = 造检查点({
    工作篮: 篮, 允许根: 篮, 可写根们: [篮],
    配置: () => 设,
    // 宿主那边写配置.json 的那条路；这儿换成写内存里的设。
    改配置: (补丁) => { 设 = { ...设, ...补丁 }; return 设 },
  })
  return { 根, 篮, 关键, 环, 检, 看设: () => 设 }
}

function 装插件(审批方) {
  const 工具们 = {}
  const 问过 = []
  插件.apply({
    tools: { 注册: (定义, 执行) => { 工具们[定义.name] = 执行 } },
    approval: 审批方 === null ? undefined : { 审批: { 问: async (请求) => { 问过.push(请求); return 审批方 } } },
  }, { 记: () => {} })
  return { 工具们, 问过 }
}

test('试算：一条图样认到几个文件，当场数得出来', async () => {
  const { 根, 关键, 环, 检 } = 造场()
  try {
    writeFileSync(join(关键, '一.md'), '甲', 'utf8')
    writeFileSync(join(关键, '二.md'), '乙', 'utf8')
    writeFileSync(join(关键, '三.txt'), '丙', 'utf8')

    const 表 = await 检.试算关键({ 模式们: ['关键/*.md', '关键/*.txt', '关键/没有的/*.md'], 环境: 环 })
    assert.equal(表.length, 3)
    assert.equal(表[0].命中数, 2, '两个 .md')
    assert.equal(表[1].命中数, 1, '一个 .txt')
    assert.equal(表[2].命中数, 0, '图样对不上就是 0——不能默默当作保护着')
    assert.ok(String(表[0].解到 ?? '').includes('关键'), '要说清这条图样解到了哪个目录')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('改清单：写完就生效，下一条命令按新清单来', async () => {
  const { 根, 关键, 环, 检, 看设 } = 造场()
  try {
    writeFileSync(join(关键, '一.md'), '甲', 'utf8')
    writeFileSync(join(关键, '二.txt'), '乙', 'utf8')

    const r = await 检.改清单({ 清单: ['关键/*.txt'], 环境: 环 })
    assert.deepEqual(r.清单, ['关键/*.txt'])
    assert.equal(r.试算[0].命中数, 1, '新清单按新的算')
    assert.deepEqual(看设().关键文件, ['关键/*.txt'], '配置真写了')

    // 改完，前像就按新清单来
    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's', 命令: 'x' })
    assert.equal(前.文件数, 1, '只收新清单里的那个 .txt')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('改清单：脏数据不进去（太长、不是文字、重复）', async () => {
  const { 根, 环, 检, 看设 } = 造场()
  try {
    const r = await 检.改清单({ 清单: ['关键/*.md', '关键/*.md', 123, 'x'.repeat(300), '  '], 环境: 环 })
    assert.deepEqual(r.清单, ['关键/*.md'], '重复的去掉、不是文字和太长的不收')
    assert.ok(r.跳过.length >= 2, '跳过的要说清为什么')
    assert.deepEqual(看设().关键文件, ['关键/*.md'])
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('模型那条路：用户点头才生效', async () => {
  const { 根, 关键, 环, 检, 看设 } = 造场()
  try {
    writeFileSync(join(关键, '一.md'), '甲', 'utf8')
    const { 工具们, 问过 } = 装插件('允许一次')
    const 回 = await 工具们.checkpoint_protect({ 图样: '关键/*.md' }, { 检查点: 检, 环境: 环 })
    assert.equal(问过.length, 1, '改之前必须问一次')
    assert.equal(问过[0].工具, 'checkpoint_protect')
    assert.match(String(问过[0].原因 ?? ''), /关键文件清单/, '审批卡要说清要干什么')
    assert.match(String(回), /认到 1 个文件/, '回话要说清这条图样认到几个文件（实际：' + String(回) + '）')
    assert.deepEqual(看设().关键文件, ['关键/*.md'])
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('模型那条路：用户没点头，白名单一条不改', async () => {
  const { 根, 关键, 环, 检, 看设 } = 造场()
  try {
    writeFileSync(join(关键, '一.md'), '甲', 'utf8')
    const { 工具们, 问过 } = 装插件('拒绝')
    const 回 = await 工具们.checkpoint_protect({ 图样: '别/*.md' }, { 检查点: 检, 环境: 环 })
    assert.equal(问过.length, 1)
    assert.match(String(回), /没改/, '要说清没改（实际：' + String(回) + '）')
    assert.deepEqual(看设().关键文件, ['关键/*.md'], '清单一条没动')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('模型那条路：没有审批服务就失败关闭', async () => {
  const { 根, 关键, 环, 检, 看设 } = 造场()
  try {
    writeFileSync(join(关键, '一.md'), '甲', 'utf8')
    const { 工具们 } = 装插件(null)
    const 回 = await 工具们.checkpoint_protect({ 图样: '别/*.md' }, { 检查点: 检, 环境: 环 })
    assert.match(String(回), /没改/, '没人能批就不改（实际：' + String(回) + '）')
    assert.deepEqual(看设().关键文件, ['关键/*.md'], '清单一条没动')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('路由：/whitelist/check 只试算不写，/whitelist 才写', async () => {
  const { 根, 关键, 环, 检, 看设 } = 造场()
  try {
    writeFileSync(join(关键, '一.md'), '甲', 'utf8')
    const 表 = { 存: {}, 登记(路径, 处理) { this.存[路径] = 处理 } }
    const 响应 = () => {
      const r = { code: 0, body: null, writeHead(c) { r.code = c }, end(s) { r.body = JSON.parse(s) } }
      return r
    }
    let 体 = {}
    const { 注册检查点 } = await import('../../小宿主/宿主/路由/检查点.js')
    注册检查点(表, { readBody: async () => 体, 取轮状态: () => ({ 有轮在跑: false }), 检查点: 检 })

    // 试算：只算不写
    体 = { 关键文件: ['关键/*.md'] }
    const r1 = 响应()
    await 表.存['/checkpoints/whitelist/check']({ method: 'POST' }, r1)
    assert.equal(r1.code, 200)
    assert.equal(r1.body.ok, true)
    assert.equal(r1.body.试算[0].命中数, 1, '试算要报出认到几个文件')
    assert.deepEqual(看设().关键文件, ['关键/*.md'], '试算不许改配置')

    // 写：改了才落配置
    体 = { 关键文件: ['关键/*.txt'] }
    const r2 = 响应()
    await 表.存['/checkpoints/whitelist']({ method: 'POST' }, r2)
    assert.equal(r2.code, 200, JSON.stringify(r2.body))
    assert.deepEqual(r2.body.清单, ['关键/*.txt'])
    assert.deepEqual(看设().关键文件, ['关键/*.txt'], '写路由要真写配置')

    // 方法不对要 405
    const r3 = 响应()
    await 表.存['/checkpoints/whitelist']({ method: 'GET' }, r3)
    assert.equal(r3.code, 405)
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('模型那条路：移出清单也要点头', async () => {
  const { 根, 关键, 环, 检, 看设 } = 造场()
  try {
    writeFileSync(join(关键, '一.md'), '甲', 'utf8')
    const { 工具们, 问过 } = 装插件('允许一次')
    const 回 = await 工具们.checkpoint_protect({ 图样: '关键/*.md', 动作: '去' }, { 检查点: 检, 环境: 环 })
    assert.equal(问过.length, 1)
    assert.match(String(问过[0].原因 ?? ''), /移出/, '移出要说清是移出')
    assert.deepEqual(看设().关键文件, [], '清单里那条没了')
    assert.match(String(回), /认到 0 个文件/, '移出后也要说清现在认到几个（实际：' + String(回) + '）')
  } finally { rmSync(根, { recursive: true, force: true }) }
})