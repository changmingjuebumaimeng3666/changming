// 原生会话的回归测试（2026-12-10）
// 核心承诺：账本事件全留，表层只是视图。删、压都只动表层，账本一条不少。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 原生会话 } from '../核心/会话.js'

test('append：事件全进账本，seq 递增', () => {
  const 会 = new 原生会话('t1')
  会.append('user/message', { text: '你好' })
  会.append('assistant/message', { text: '在呢' })
  assert.equal(会.seq, 2)
  assert.equal(会.allEvents().length, 2)
  assert.equal(会.surfaceEvents().length, 2)
})

test('drop：只从表层拿掉，账本一条不少', () => {
  const 会 = new 原生会话('t2')
  会.append('user/message', { text: 'A' })
  会.append('user/message', { text: 'B' })
  会.append('user/message', { text: 'C' })
  会.append('drop/记录', {}, { surfaceOp: { op: 'drop', seqs: [2] } })
  // 账本 4 条：A、B、C 加一条 drop 记录
  assert.equal(会.allEvents().length, 4)
  // 表层剩 A、C
  assert.equal(会.surfaceEvents().length, 2)
  // 被删的 B 还在账本里
  assert.ok(会.allEvents().some((e) => e.seq === 2 && e.type === 'user/message'))
  assert.ok(!会.surfaceEvents().some((e) => e.seq === 2))
})

test('replace：替换表层区间，账本不删', () => {
  const 会 = new 原生会话('t3')
  会.append('user/message', { text: '1' })
  会.append('user/message', { text: '2' })
  会.append('user/message', { text: '3' })
  会.append('user/message', { text: '摘要' }, { surfaceOp: { op: 'replace', startSeq: 1, endSeq: 2 } })
  // 账本 4 条：1、2、3、摘要
  assert.equal(会.allEvents().length, 4)
  // 表层：摘要 + 3 = 2 条
  assert.equal(会.surfaceEvents().length, 2)
  // 被压的 1、2 还在账本里
  assert.ok(会.allEvents().some((e) => e.seq === 1))
  assert.ok(会.allEvents().some((e) => e.seq === 2))
})

test('replace：区间不在表层就抛错，不留半截', () => {
  const 会 = new 原生会话('t4')
  会.append('user/message', { text: '1' })
  assert.throws(() => {
    会.append('x', {}, { surfaceOp: { op: 'replace', startSeq: 5, endSeq: 6 } })
  })
  // 抛错后 seq 没变、账本没多东西
  assert.equal(会.seq, 1)
  assert.equal(会.allEvents().length, 1)
})

test('drop：删不存在的 seq 抛错', () => {
  const 会 = new 原生会话('t5')
  会.append('user/message', { text: '1' })
  assert.throws(() => {
    会.append('x', {}, { surfaceOp: { op: 'drop', seqs: [99] } })
  })
  assert.equal(会.seq, 1)
})

test('eventAt：按 seq 能取回事件', () => {
  const 会 = new 原生会话('t6')
  会.append('user/message', { text: '甲' })
  assert.equal(会.eventAt(1).data.text, '甲')
  assert.equal(会.eventAt(99), undefined)
})
