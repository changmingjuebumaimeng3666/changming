// 表层配平的回归测试（2026-12-10）
// 测工具调用和结果配不配平、尾巴闭不闭合——压缩安全切点的地基。
import test from 'node:test'
import assert from 'node:assert/strict'
import { isToolResultEvent, surfaceBalance, tailBalanced } from '../dsh-metabolism/表层.js'

/** 用事件列表造一个最小会话 mock。 */
function 造会话(事件们) {
  const bySeq = new Map(事件们.map((e) => [e.seq, e]))
  return {
    surface: { nodes: 事件们.map((e) => e.seq) },
    eventAt: (seq) => bySeq.get(seq),
  }
}

test('isToolResultEvent：认得出工具结果', () => {
  const 会话 = 造会话([{ seq: 1, type: 'tool/result' }, { seq: 2, type: 'user/message' }])
  assert.equal(isToolResultEvent(会话, 1), true)
  assert.equal(isToolResultEvent(会话, 2), false)
  assert.equal(isToolResultEvent(会话, 99), false)
})

test('surfaceBalance：调用加一、结果减一，配平为 0', () => {
  const 会话 = 造会话([
    { seq: 1, type: 'user/message' },
    { seq: 2, type: 'assistant/message', data: { message: { tool_calls: [{ id: 'a' }] } } },
    { seq: 3, type: 'tool/result', data: { callId: 'a' } },
  ])
  const b = surfaceBalance(会话)
  // before[2] = 1（那条调用之前有 1 个未闭合），after[3] = 0（结果之后闭合）
  assert.equal(b.before[2], 1)
  assert.equal(b.after[2], 0)
})

test('surfaceBalance：调用没回结果，计数为正', () => {
  const 会话 = 造会话([
    { seq: 1, type: 'assistant/message', data: { message: { tool_calls: [{ id: 'a' }] } } },
  ])
  const b = surfaceBalance(会话)
  assert.equal(b.after[0], 1)
})

test('tailBalanced：调用和结果配平，尾巴闭合', () => {
  const 会话 = 造会话([
    { seq: 1, type: 'assistant/message', data: { message: { tool_calls: [{ id: 'a' }] } } },
    { seq: 2, type: 'tool/result', data: { callId: 'a' } },
  ])
  assert.equal(tailBalanced(会话), true)
})

test('tailBalanced：有调用没结果，尾巴不闭合', () => {
  const 会话 = 造会话([
    { seq: 1, type: 'assistant/message', data: { message: { tool_calls: [{ id: 'a' }] } } },
  ])
  assert.equal(tailBalanced(会话), false)
})

test('tailBalanced：空表层算闭合', () => {
  assert.equal(tailBalanced(造会话([])), true)
})
