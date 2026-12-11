// 探活的回归测试（2026-12-11）
// 探活只回答一个问题：现在能不能干活。这里用假零件测它判得准不准——
// 家真写、盘真查、模型用假 fetch，不碰网络。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 查家, 查盘, 查模型, 汇总, 记模型结果, 看模型结果 } from '../核心/探活.js'

test('查家：真能写的地方说好', () => {
  const 目录 = mkdtempSync(join(tmpdir(), '探活-'))
  try {
    const 果 = 查家(目录)
    assert.equal(果.名, '家')
    assert.equal(果.好, true, 果.说明)
  } finally {
    rmSync(目录, { recursive: true, force: true })
  }
})

test('查家：写不进的地方说不好，而且带原因', () => {
  const 果 = 查家('Z:\\这个盘根本没有\\也不该有')
  assert.equal(果.好, false)
  assert.ok(果.说明.includes('写不进'), 果.说明)
})

test('查盘：真目录能查到剩余空间', () => {
  const 目录 = mkdtempSync(join(tmpdir(), '探活-盘-'))
  try {
    const 果 = 查盘(目录)
    assert.equal(果.好, true, 果.说明)
    assert.ok(果.说明.includes('MB'), 果.说明)
  } finally {
    rmSync(目录, { recursive: true, force: true })
  }
})

test('查模型：接口回 200 算通', async () => {
  const 果 = await 查模型({ 钥匙: 'sk-x', 取: async () => ({ ok: true, status: 200 }) })
  assert.equal(果.好, true)
})

test('查模型：接口回 401 算不通，说明里带状态码', async () => {
  const 果 = await 查模型({ 钥匙: 'sk-x', 取: async () => ({ ok: false, status: 401 }) })
  assert.equal(果.好, false)
  assert.ok(果.说明.includes('401'), 果.说明)
})

test('查模型：连不上时说明里带底层原因', async () => {
  const 里 = new Error('connect ECONNREFUSED 127.0.0.1:443')
  里.code = 'ECONNREFUSED'
  const 果 = await 查模型({ 钥匙: 'sk-x', 取: async () => { throw new Error('fetch failed', { cause: 里 }) } })
  assert.equal(果.好, false)
  assert.ok(果.说明.includes('ECONNREFUSED'), 果.说明)
})

test('查模型：没钥匙就别去连了', async () => {
  let 连过 = false
  const 果 = await 查模型({ 钥匙: '', 取: async () => { 连过 = true; return { ok: true, status: 200 } } })
  assert.equal(果.好, false)
  assert.equal(连过, false)
  assert.ok(果.说明.includes('没有钥匙'))
})

test('汇总：全好就是能干活，有一条坏就说清楚是哪个', () => {
  const 好 = 汇总([{ 名: '家', 好: true, 说明: '写得进去' }, { 名: '盘', 好: true, 说明: '还剩 9000 MB' }])
  assert.equal(好.好, true)
  assert.equal(好.说明, '能干活')

  const 坏 = 汇总([{ 名: '家', 好: true, 说明: '写得进去' }, { 名: '模型', 好: false, 说明: '接口回了 401' }])
  assert.equal(坏.好, false)
  assert.ok(坏.说明.includes('模型'))
  assert.ok(坏.说明.includes('401'))
})

test('模型结果能缓存着给别处读', () => {
  记模型结果({ 名: '模型', 好: true, 说明: '通' })
  const 读 = 看模型结果()
  assert.equal(读.好, true)
  assert.equal(typeof 读.探过, 'string')
  记模型结果(null)
  assert.equal(看模型结果(), null)
})
