// 折叠签名（2026-12-15）
// 锁：折叠合成要按判模型的 (system, user, 额度) 调；以前传了消息数组和 null，实际全走兜底。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { 折叠一轮 } from '../核心/折叠.js'

test('折叠合成把 system 和 user 当字符串传给判模型', async () => {
  const dir = mkdtempSync(join(tmpdir(), '长命-折叠-'))
  try {
    const now = Date.now()
    const rows = [
      { compactionId: 'c1', seqFrom: 101, seqTo: 102, at: now - 8 * 86400000, dateFrom: '2026-12-01', dateTo: '2026-12-01', tokens: 70000, layer: 1, body: '第一段'.repeat(30), mode: 'passive' },
      { compactionId: 'c2', seqFrom: 103, seqTo: 104, at: now - 8 * 86400000 + 1, dateFrom: '2026-12-02', dateTo: '2026-12-02', tokens: 70000, layer: 1, body: '第二段'.repeat(30), mode: 'passive' },
    ]
    const registry = join(dir, '摘要块注册.json')
    writeFileSync(registry, JSON.stringify(rows))
    const events = new Map([
      [101, { source: { kind: 'compact-checkpoint', compactionId: 'c1' } }],
      [102, { source: { kind: 'compact-checkpoint', compactionId: 'c1' } }],
      [103, { source: { kind: 'compact-checkpoint', compactionId: 'c2' } }],
      [104, { source: { kind: 'compact-checkpoint', compactionId: 'c2' } }],
    ])
    const session = {
      surface: { nodes: [101, 102, 103, 104] },
      eventAt: (seq) => events.get(seq),
      append: () => ({}),
    }
    const calls = []
    const 返回 = '字'.repeat(450)
    const result = await 折叠一轮(session, { summaryRegistryFile: registry }, () => {}, async (...args) => {
      calls.push(args)
      return 返回
    })
    assert.equal(result?.折了, true, '应该真折一轮，而不是走别的分支')
    assert.equal(result?.兜底, false, '返回的字数合格，不该走兜底')
    assert.equal(calls.length, 1, '字数合格时不该重试')
    assert.equal(typeof calls[0][0], 'string', '第一参应是 system 字符串')
    assert.equal(typeof calls[0][1], 'string', '第二参应是 user 字符串')
    // 2026-12-25：开思考的模型 1200 额度会被思考吃光，给 6000 留出正文余量
    assert.equal(calls[0][2], 6000)
    assert.match(calls[0][0], /目标长度/)
    assert.match(calls[0][1], /第 1 段/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
