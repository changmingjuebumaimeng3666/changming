// 内嵌浏览器规则与桥（2026-12-25 · M2）：地址规整、协议白名单、下载名、桥握手。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync, existsSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'

const 要 = createRequire(import.meta.url)
const { 规整地址, 允许地址, 安全下载名 } = 要('../../桌面壳/浏览器规则.cjs')
const { 起内嵌桥 } = 要('../../桌面壳/内嵌桥.cjs')

test('规整地址：缺协议补全（本地补 http，其余补 https），空的/坏协议要拦', () => {
  assert.deepEqual(规整地址('example.com'), { ok: true, 地址: 'https://example.com/' })
  assert.deepEqual(规整地址('127.0.0.1:8123/a?b=1'), { ok: true, 地址: 'http://127.0.0.1:8123/a?b=1' })
  assert.deepEqual(规整地址('localhost:3000'), { ok: true, 地址: 'http://localhost:3000/' })
  assert.deepEqual(规整地址('about:blank'), { ok: true, 地址: 'about:blank' })
  assert.equal(规整地址('').ok, false)
  assert.equal(规整地址('javascript:alert(1)').ok, false)
  assert.equal(规整地址('file:///C:/Windows/win.ini').ok, false)
  assert.equal(规整地址('chrome://settings').ok, false)
  assert.equal(规整地址('http://[坏').ok, false)
})

test('允许地址：只放 http/https/about:blank', () => {
  assert.equal(允许地址('http://127.0.0.1:8123/'), true)
  assert.equal(允许地址('https://example.com/x'), true)
  assert.equal(允许地址('about:blank'), true)
  assert.equal(允许地址('file:///etc/passwd'), false)
  assert.equal(允许地址('javascript:void(0)'), false)
  assert.equal(允许地址(''), false)
})

test('安全下载名：非法字符换成下划线，开头的点去掉', () => {
  assert.equal(安全下载名('a/b\\c:d*.pdf'), 'a_b_c_d_.pdf')
  assert.equal(安全下载名('../.bashrc'), '_.bashrc')
  assert.equal(安全下载名(''), '下载文件')
})

test('内嵌桥：写随机端口与令牌，/ping 要令牌，关掉删文件', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '内嵌桥-'))
  mkdirSync(join(根, '小宿主'), { recursive: true })
  const 桥 = 起内嵌桥({ 根, 取视图们: () => ['t1'] })
  try {
    const 文件 = join(根, '小宿主', 'data', '内嵌桥.json')
    let 等 = 0
    while (!existsSync(文件) && 等 < 100) { await new Promise((r) => setTimeout(r, 20)); 等 += 1 }
    assert.ok(existsSync(文件), '桥文件要写出来')
    const 参 = JSON.parse(readFileSync(文件, 'utf8'))
    assert.ok(Number.isInteger(参.端口) && 参.端口 > 0, '随机端口')
    assert.ok(typeof 参.令牌 === 'string' && 参.令牌.length >= 16, '随机令牌')
    const 无令牌 = await fetch(`http://127.0.0.1:${参.端口}/ping`)
    assert.equal(无令牌.status, 401)
    const 带令牌 = await fetch(`http://127.0.0.1:${参.端口}/ping`, { headers: { 'x-changming-token': 参.令牌 } })
    assert.equal(带令牌.status, 200)
    const 体 = await 带令牌.json()
    assert.equal(体.ok, true)
    assert.deepEqual(体.视图们, ['t1'])
    const 错令牌 = await fetch(`http://127.0.0.1:${参.端口}/ping`, { headers: { 'x-changming-token': 'wrong-token' } })
    assert.equal(错令牌.status, 401)
  } finally {
    桥.关()
    assert.equal(existsSync(join(根, '小宿主', 'data', '内嵌桥.json')), false, '退出要删桥文件')
    rmSync(根, { recursive: true, force: true })
  }
})

test('内嵌桥 M3：/页签/输 把动作和参数交给执行函数；坏 JSON 400；未知接口 404；没令牌 401', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '内嵌桥M3-'))
  mkdirSync(join(根, '小宿主'), { recursive: true })
  const 收到 = []
  const 桥 = 起内嵌桥({
    根,
    取视图们: () => [],
    执行: async (动作, 参) => {
      收到.push({ 动作, 参 })
      return { ok: true, 动作, 回声: 参?.文字 ?? null }
    },
  })
  try {
    const 文件 = join(根, '小宿主', 'data', '内嵌桥.json')
    let 等 = 0
    while (!existsSync(文件) && 等 < 100) { await new Promise((r) => setTimeout(r, 20)); 等 += 1 }
    const 参 = JSON.parse(readFileSync(文件, 'utf8'))
    const 址 = `http://127.0.0.1:${参.端口}`
    const 头 = { 'x-changming-token': 参.令牌, 'content-type': 'application/json' }
    assert.equal((await fetch(址 + '/页签')).status, 401, '没令牌 401')
    const 页 = await fetch(址 + '/页签', { headers: { 'x-changming-token': 参.令牌 } })
    assert.equal(页.status, 200)
    assert.equal(收到.at(-1).动作, '页签')
    const 输 = await fetch(址 + '/输', { method: 'POST', headers: 头, body: JSON.stringify({ 页签: 't1', 序号: 2, 文字: '长命' }) })
    assert.equal(输.status, 200)
    const 体 = await 输.json()
    assert.equal(体.ok, true)
    assert.equal(体.回声, '长命')
    assert.deepEqual(收到.at(-1), { 动作: '输', 参: { 页签: 't1', 序号: 2, 文字: '长命' } })
    const 坏 = await fetch(址 + '/读', { method: 'POST', headers: 头, body: '{坏 json' })
    assert.equal(坏.status, 400)
    assert.equal((await 坏.json()).ok, false)
    const 没 = await fetch(址 + '/没有', { method: 'POST', headers: 头, body: '{}' })
    assert.equal(没.status, 404)
  } finally {
    桥.关()
    rmSync(根, { recursive: true, force: true })
  }
})

test('内嵌桥：老壳没给执行函数时操作接口回 503 并说清', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '内嵌桥旧-'))
  mkdirSync(join(根, '小宿主'), { recursive: true })
  const 桥 = 起内嵌桥({ 根, 取视图们: () => [] })
  try {
    const 文件 = join(根, '小宿主', 'data', '内嵌桥.json')
    let 等 = 0
    while (!existsSync(文件) && 等 < 100) { await new Promise((r) => setTimeout(r, 20)); 等 += 1 }
    const 参 = JSON.parse(readFileSync(文件, 'utf8'))
    const r = await fetch(`http://127.0.0.1:${参.端口}/读`, {
      method: 'POST',
      headers: { 'x-changming-token': 参.令牌, 'content-type': 'application/json' },
      body: '{}',
    })
    assert.equal(r.status, 503)
    assert.ok(String((await r.json()).错误).includes('不支持'))
  } finally {
    桥.关()
    rmSync(根, { recursive: true, force: true })
  }
})
