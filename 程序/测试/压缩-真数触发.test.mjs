// 自动压缩只认接口真数（2026-12-25）
//
// 病根：压一轮 的触发水位是 `真数 > 0 ? 真数 : 估算 × 系数`。
// 重启后 真数 是 0（上次提示还没回来），系数又可能是压缩前的旧账（24.551），
// 于是 16 万估算被撑成 414 万 → 白压一次、缓存全打掉（用户：钱在爆炸）。
// 现在：自动压缩没拿到接口真数就等一轮；手动收（你亲手点的）照旧走估算。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 原生会话 } from '../核心/会话.js'
import { 压一轮 } from '../核心/压缩.js'

test('自动压缩没拿到接口真数：等一轮，不拿估算 × 系数去撞线', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '压缩真数-'))
  try {
    const 会 = new 原生会话('真数')
    会.append('user/message', { message: { content: [{ type: 'text', text: '记'.repeat(200000) }] } })
    会.append('assistant/message', { message: { content: [{ type: 'text', text: '好。' }] } })
    const 行们 = []
    const 选项 = {
      archiveRoot: join(根, '茅房'), thresholdTokens: 20000, retainTokens: 100,
      summaryBlock: true, snapshotEnabled: false, 天摘要: false,
    }
    const 果 = await 压一轮(会, 选项, (lv, m) => 行们.push(String(m)), async () => '摘要', null)
    assert.equal(果, null, '没接口真数就不许自动压')
    assert.ok(行们.some((m) => m.includes('没拿到接口真数')), '日志里要说清在等真数：' + JSON.stringify(行们))
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})
