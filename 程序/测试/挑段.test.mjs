// 挑段的回归测试（2026-12-10）
// 压缩最怕两件事：切在半截工具调用上、把刚发生的事压掉。这里测安全切点。
import test from 'node:test'
import assert from 'node:assert/strict'
import { pickRange, applyManualLock } from '../dsh-metabolism/挑段.js'

const 天 = 86400000

function 造会话(事件们) {
  const bySeq = new Map(事件们.map((e) => [e.seq, e]))
  return {
    surface: { nodes: 事件们.map((e) => e.seq) },
    eventAt: (seq) => bySeq.get(seq),
  }
}

function 造测量(事件们, 每条Token = 100) {
  return { nodes: 事件们.map((e) => ({ seq: e.seq, type: e.type, tokens: 每条Token, heuristicTokens: 每条Token })) }
}

test('pickRange：正常挑最老的一段', () => {
  const 事件们 = []
  for (let i = 0; i < 5; i += 1) {
    事件们.push({ seq: i + 1, type: i % 2 === 0 ? 'user/message' : 'assistant/message', data: {}, time: Date.now() - 10 * 天 })
  }
  const 会话 = 造会话(事件们)
  const 测量 = 造测量(事件们)
  // 总 500，留 200，该切 300 = 最老的 3 条
  const 果 = pickRange(会话, 测量, 200, 500, { minKeepTokens: 100, maxSingleCutTokens: 120000, keepRecentHours: 24, minKeepRecentHours: 3 })
  assert.notEqual(果, null)
  assert.equal(果.start, 1)
  assert.equal(果.end, 3)
  assert.equal(果.tokens, 300)
})

test('pickRange：时间闸内（刚发生的）不切', () => {
  const 事件们 = []
  for (let i = 0; i < 5; i += 1) {
    事件们.push({ seq: i + 1, type: i % 2 === 0 ? 'user/message' : 'assistant/message', data: {}, time: Date.now() - 60 * 1000 })
  }
  const 会话 = 造会话(事件们)
  const 测量 = 造测量(事件们)
  const 果 = pickRange(会话, 测量, 100, 500, { minKeepTokens: 100, maxSingleCutTokens: 120000, keepRecentHours: 24, minKeepRecentHours: 3 })
  assert.equal(果, null) // 全在时间闸内，挑不出
})

test('pickRange：有悬空工具调用时不切（安全切点）', () => {
  const 事件们 = [
    { seq: 1, type: 'user/message', data: {}, time: Date.now() - 10 * 天 },
    { seq: 2, type: 'assistant/message', data: { message: { tool_calls: [{ id: 'a' }] } }, time: Date.now() - 10 * 天 },
    { seq: 3, type: 'user/message', data: {}, time: Date.now() - 10 * 天 },
  ]
  const 会话 = 造会话(事件们)
  const 测量 = 造测量(事件们)
  const 果 = pickRange(会话, 测量, 100, 300, { minKeepTokens: 50, maxSingleCutTokens: 120000, keepRecentHours: 24, minKeepRecentHours: 3 })
  // seq2 的调用悬空，找不到安全切点，宁可返回 null
  assert.equal(果, null)
})

test('applyManualLock：单次上限截断区间', () => {
  const 事件们 = []
  for (let i = 0; i < 10; i += 1) {
    事件们.push({ seq: i + 1, type: 'user/message', data: {}, time: Date.now() - 10 * 天 })
  }
  const 会话 = 造会话(事件们)
  const 测量 = 造测量(事件们, 20000) // 每条 20000 token，10 条 = 200000
  const 果 = applyManualLock(会话, 0, 9, 测量, { keepRecentHours: 24, maxSingleCutTokens: 80000, minKeepTokens: 80000 }, () => {})
  assert.notEqual(果, null)
  // 上限 80000，每条 20000，最多切 4 条（0..3）
  assert.equal(果.startIdx, 0)
  assert.equal(果.endIdx, 3)
})

test('applyManualLock：压完低于保底就拒', () => {
  const 事件们 = []
  for (let i = 0; i < 10; i += 1) {
    事件们.push({ seq: i + 1, type: 'user/message', data: {}, time: Date.now() - 10 * 天 })
  }
  const 会话 = 造会话(事件们)
  const 测量 = 造测量(事件们, 10000) // 每条 10000，10 条 = 100000
  // 保底 95000，最多能切 5000，低于下限，拒
  const 果 = applyManualLock(会话, 0, 9, 测量, { keepRecentHours: 24, maxSingleCutTokens: 120000, minKeepTokens: 95000 }, () => {})
  assert.equal(果, null)
})
