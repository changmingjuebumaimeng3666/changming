// 右栏「最近说过」的数据源（2026-12-13）
// 以前那块读记忆时间线，停在 2026-12-07 不动——那是「记忆」，不是「刚才说过的话」。
// 这里测的是：从会话表面事件里挑最后几句人话，带时间戳，跳过系统注入。
import test from 'node:test'
import assert from 'node:assert'
import { 最近说的 } from '../../小宿主/宿主/最近说的.js'

function 假会话(事件们, 时表 = {}) {
  return {
    surfaceEvents: () => 事件们,
    eventAt: (seq) => ({ time: Number(时表[seq] ?? 0) }),
  }
}

function 用户(seq, 文, 来源 = '') {
  return { type: 'user/message', seq, data: { content: [{ type: 'text', text: 文 }], 来源 } }
}

function 助手(seq, 文) {
  return { type: 'assistant/message', seq, data: { message: { content: [{ type: 'text', text: 文 }] } } }
}

test('取最后三句，最新的在后', () => {
  const 会话 = 假会话([
    用户(1, '第一条'),
    助手(2, '第二条'),
    用户(3, '第三条'),
    助手(4, '第四条'),
  ])
  const 条 = 最近说的(会话, 3)
  assert.equal(条.length, 3)
  assert.equal(条[0].文, '第二条')
  assert.equal(条[2].文, '第四条')
  assert.equal(条[0].谁, '长命')
  assert.equal(条[1].谁, '老大')
})
test('系统注入不算说过的话', () => {
  const 会话 = 假会话([
    助手(1, '正经回复'),
    用户(2, '这是系统塞进来的', 'compact-checkpoint'),
  ])
  const 条 = 最近说的(会话, 3)
  assert.equal(条.length, 1)
  assert.equal(条[0].文, '正经回复')
})

test('空正文跳过', () => {
  const 会话 = 假会话([
    助手(1, '   '),
    助手(2, '有话'),
  ])
  const 条 = 最近说的(会话, 3)
  assert.equal(条.length, 1)
  assert.equal(条[0].文, '有话')
})

test('时间从 eventAt 取', () => {
  const 会话 = 假会话([助手(7, '七点说的')], { 7: 1797165059693 })
  const 条 = 最近说的(会话, 3)
  assert.equal(条[0].时间, 1797165059693)
  assert.equal(条[0].seq, 7)
})

test('会话取不到事件就返回空，不炸', () => {
  const 条 = 最近说的({}, 3)
  assert.deepEqual(条, [])
})
