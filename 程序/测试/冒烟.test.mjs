// 冒烟测试（2026-12-11 第二版）
// 为什么要它：12-10 两次错（拆分配平漏了跨模块状态、拆配置后 MODELS 没定义）都出在装配层，
// 82 个纯函数测试一个都没抓到。这一版直接用服务入口同一段接线（小宿主/装配.js），不是手写副本：
//   · 缺一个依赖键 → 造依赖当场抛；
//   · 注册全部 → 数得出路由条数；
//   · 拿假请求点几个处理函数 → 抓函数内部的错。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造配置, 看模型们, 看默认模型, 设默认模型 } from '../核心/配置.js'
import { 查低完整性 } from '../核心/完整性.js'
import { 在根内, 在任一根内 } from '../核心/路径范围.js'
import { 注册全部, 造依赖, 必需名 } from '../../小宿主/装配.js'
import { 注册设置 } from '../../小宿主/宿主/路由/设置.js'

function 桩表() {
  const 登记表 = []
  return {
    登记表,
    登记: (路, 处理) => 登记表.push([路, 处理]),
    找: (路) => (登记表.find(([p]) => p === 路) ?? [])[1] ?? null,
  }
}

function 桩响应() {
  const r = { 码: 0, 体: '', writeHead: (码) => { r.码 = 码 }, end: (b) => { r.体 = String(b ?? '') }, write: () => {} }
  return r
}

/** 桩状态：按 必需名 自动补空函数，再覆盖几个需要有形状的。根目录一律用临时目录（可移植）。 */
function 桩状态(盖 = {}) {
  const 空 = () => ({})
  const s = {}
  for (const k of 必需名) s[k] = 空
  const 根 = mkdtempSync(join(tmpdir(), '冒烟-桩-'))
  s.dayStr = '2026-12-11'
  s.位置 = { 允许根: 根, 记忆根: join(根, '记忆') }
  s.ROOT = 根
  s.工作篮 = join(根, '工作篮')
  s.archiveRoot = join(根, '家')
  s.取假家根 = () => join(根, '家')
  s.插件目录 = join(根, '插件界面')
  s.UI错误日志 = join(根, 'ui-error.log')
  s.SESSIONS = []
  s.取会话 = () => ({ surfaceEvents: () => [], append: () => {}, allEvents: () => [] })
  s.取根 = () => ({})
  s.看体检 = () => []
  s.看能力们 = () => []
  s.读日志最近 = () => []
  s.取轮状态 = () => ({ 有轮在跑: false, 本轮中断: false, 叫停了: false })
  return { ...s, ...盖 }
}

test('冒烟：装配缺依赖键会当场抛（不许悄悄少传）', () => {
  assert.throws(() => 造依赖({}), /装配缺依赖/)
})

test('冒烟：全部路由能登记（走的是服务入口同一段接线）', () => {
  const 表 = 桩表()
  注册全部(表, 桩状态())
  assert.ok(表.登记表.length >= 20, '至少 20 条路由，实际 ' + 表.登记表.length)
  for (const [路] of 表.登记表) assert.ok(路.startsWith('/'), '路由要以 / 开头：' + 路)
})

test('冒烟：点一次 /models，处理函数真能回', async () => {
  const 表 = 桩表()
  注册全部(表, 桩状态({ 看模型们: () => 看模型们(), 看默认模型: () => 看默认模型() }))
  const 处理 = 表.找('/models')
  assert.ok(处理 !== null, '要有 /models')
  const 应 = 桩响应()
  await 处理({ method: 'GET' }, 应)
  const 体 = JSON.parse(应.体)
  assert.ok(Array.isArray(体.models) && 体.models.length >= 1)
})

test('冒烟：点一次 /list，越界路径要被拦', async () => {
  const 表 = 桩表()
  注册全部(表, 桩状态())
  const 处理 = 表.找('/list')
  assert.ok(处理 !== null, '要有 /list')
  const 应 = 桩响应()
  await 处理({ method: 'GET' }, 应, { searchParams: new URLSearchParams('path=C:\\Windows') })
  const 体 = JSON.parse(应.体)
  assert.equal(体.ok, false)
})

test('冒烟：设置路由单独登记也能过（历史路径不许退）', () => {
  const 根 = mkdtempSync(join(tmpdir(), '冒烟-设置-'))
  try {
    const { readConfig, writeConfig } = 造配置(根)
    const 表 = 桩表()
    注册设置(表, {
      readConfig, writeConfig, readBody: async () => ({}), ROOT: 根,
      读模型配置: () => ({}), 写模型配置: () => {},
      取模型们: () => 看模型们(), 取默认模型: () => 看默认模型(), 设默认模型: (v) => 设默认模型(v),
      取根: () => 根,
    })
    assert.ok(表.登记表.some(([路]) => 路 === '/config'))
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('冒烟：模型清单形状（设置页要靠它渲染）', () => {
  const 们 = 看模型们()
  assert.ok(Array.isArray(们) && 们.length >= 1)
  assert.equal(typeof 看默认模型(), 'string')
  assert.ok(们.includes(看默认模型()), '默认模型必须在清单里')
})

test('冒烟：完整性自检能跑', () => {
  assert.ok(Array.isArray(查低完整性()))
})

test('冒烟：路径范围的最小口径', () => {
  assert.equal(在根内('E:\\长命\\a.txt', ''), false)
  assert.equal(在根内('E:\\长命', 'E:\\长命'), true)
  assert.equal(在根内('E:\\长命\\a.txt', 'E:\\长命'), true)
  assert.equal(在根内('E:\\长命二号\\a.txt', 'E:\\长命'), false)
  assert.equal(在任一根内('E:\\x\\a.txt', ['E:\\a', 'E:\\x']), true)
})

test('冒烟：配置写进去能原样读回来', () => {
  const 根 = mkdtempSync(join(tmpdir(), '冒烟-配置-'))
  try {
    const { readConfig, writeConfig } = 造配置(根)
    const 目标 = 看模型们()[0]
    writeConfig({ model: 目标, 思考: false })
    const 读 = readConfig()
    assert.equal(读.model, 目标)
    assert.equal(读.思考, false)
  } finally { rmSync(根, { recursive: true, force: true }) }
})
