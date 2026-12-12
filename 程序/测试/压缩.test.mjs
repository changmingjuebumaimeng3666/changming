// 压缩纯逻辑的回归测试（2026-12-10）
// 只测不落盘的部分：掐中段。头尾必须还在，中间换成标记。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { 原生会话 } from '../核心/会话.js'
import { 掐中段, writeCompaction, 写归档 } from '../核心/压缩.js'

test('掐中段：不超阈值返回 null，不掐', () => {
  assert.equal(掐中段([{ type: 'text', text: '这是一段短文本' }], { thresholdChars: 100 }), null)
})

test('掐中段：超阈值掐中间，头和尾保留', () => {
  const 头 = '头'.repeat(30)
  const 中 = '中'.repeat(100)
  const 尾 = '尾'.repeat(20)
  const 果 = 掐中段([{ type: 'text', text: 头 + 中 + 尾 }], { thresholdChars: 50, headChars: 10, tailChars: 5 })
  assert.notEqual(果, null)
  const 文本 = 果[0].text
  assert.ok(文本.startsWith('头'.repeat(10)), '头 10 字保留')
  assert.ok(文本.endsWith('尾'.repeat(5)), '尾 5 字保留')
  assert.ok(文本.includes('掐掉了'), '中间有掐断标记')
  assert.ok(!文本.includes('中中中'), '中间长串被换掉')
})

// 指针回归（2026-12-12）：以前写归档自己再随机一次编号，
// 摘要里写的文件名和实际落盘的文件名必然不同，「去翻那个文件」就翻不到。
test('指针和归档是同一个文件名：登记册那一行指得到茅房里的文件', () => {
  const 根 = mkdtempSync(join(tmpdir(), '压缩-指针-'))
  try {
    const 茅房 = join(根, '茅房')
    const 会 = new 原生会话('指针')
    for (let i = 1; i <= 4; i += 1) {
      会.append('user/message', { message: { content: [{ type: 'text', text: `第 ${i} 句` }] } })
    }
    const 节点 = 会.surface.nodes
    const range = { start: 节点[1], end: 节点[2], startIdx: 1, endIdx: 2, tokens: 12 }
    const options = { archiveRoot: 茅房, snapshotEnabled: false }
    const 果 = writeCompaction(会, range, options, { short: '一句', long: '这一段是摘要正文。', mode: 'passive' }, () => {})
    const 归 = 写归档(会, range, 果.shadowedSeqs, options, () => {}, 果.compactionId, 果.day)

    assert.equal(归.file, `${果.compactionId}.jsonl`, '落盘的文件名就是指针里那个编号')
    assert.ok(existsSync(归.path), '指针里写的那个文件真的在茅房')

    const 登记册 = JSON.parse(readFileSync(join(dirname(茅房), '代谢日志', '摘要块注册.json'), 'utf8'))
    const 行 = 登记册[登记册.length - 1]
    assert.equal(行.compactionId, 果.compactionId)
    assert.ok(existsSync(join(茅房, 果.day, `${行.compactionId}.jsonl`)), '登记册那一行指得到文件')

    assert.ok(JSON.stringify(会.surfaceEvents()).includes(`${果.compactionId}.jsonl`), '表层里那块摘要写的也是它')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('写归档：茅房里已经有同名文件，一个字节都不改', () => {
  const 根 = mkdtempSync(join(tmpdir(), '压缩-不覆盖-'))
  try {
    const 茅房 = join(根, '茅房')
    const 会 = new 原生会话('不覆盖')
    会.append('user/message', { message: { content: [{ type: 'text', text: '原文' }] } })
    const range = { start: 1, end: 1, startIdx: 0, endIdx: 0, tokens: 5 }
    const options = { archiveRoot: 茅房 }
    const 编号 = 'metabolism-test-0001'
    const 第一次 = 写归档(会, range, [1], options, () => {}, 编号, '2026-12-12')
    const 原文 = readFileSync(第一次.path, 'utf8')
    const 第二次 = 写归档(会, range, [1], options, () => {}, 编号, '2026-12-12')
    assert.equal(第二次.已存在, true)
    assert.equal(readFileSync(第一次.path, 'utf8'), 原文, '旧原文没被动过')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('写归档：带「不压」记号的展开原文不再写一遍', () => {
  const 根 = mkdtempSync(join(tmpdir(), '压缩-不压-'))
  try {
    const 茅房 = join(根, '茅房')
    const 会 = new 原生会话('不压')
    会.append('user/message', { message: { content: [{ type: 'text', text: '原话' }] } })
    会.append('tool/result', {
      callId: 'x',
      name: 'recall_memory',
      不压: true,
      message: { content: [{ type: 'text', text: '【展开原文】这段是从茅房翻回来的' }] },
    })
    const range = { start: 1, end: 2, startIdx: 0, endIdx: 1, tokens: 9 }
    const 归 = 写归档(会, range, [1, 2], { archiveRoot: 茅房 }, () => {}, 'metabolism-test-0002', '2026-12-12')
    assert.equal(归.count, 1, '只写没带记号的那条')
    const 行们 = readFileSync(归.path, 'utf8').trim().split('\n')
    assert.equal(行们.length, 1)
    assert.equal(JSON.parse(行们[0]).seq, 1)
    // 账本里那条记录照旧在
    assert.equal(会.allEvents().length, 2)
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('掐中段：非文本块原样保留', () => {
  const 长文 = '长'.repeat(200)
  const 果 = 掐中段([
    { type: 'text', text: 长文 },
    { type: 'image', path: 'x.png' },
  ], { thresholdChars: 50, headChars: 10, tailChars: 5 })
  assert.notEqual(果, null)
  assert.equal(果.length, 2)
  assert.equal(果[1].type, 'image') // 图片块不动
  assert.equal(果[1].path, 'x.png')
})

// ---------- 三道闸（2026-12-12 补回归） ----------
// 这三条以前零测试。闸坏了只会表现为「压缩整轮拒绝」，日志里一句话，等踩到才知道。
// 用 digest=null、snapshotEnabled:false：纯内存，不落盘、不碰茅房。

/** 造一条带工具调用的 assistant 消息。 */
function 调(会话, id们) {
  会话.append('assistant/message', {
    message: {
      content: [],
      tool_calls: id们.map((id) => ({ id, type: 'function', function: { name: 'x', arguments: '{}' } })),
    },
  })
}
function 说(会话, 文) {
  会话.append('user/message', { message: { content: [{ type: 'text', text: 文 }] } })
}
function 回(会话, id) {
  会话.append('tool/result', { callId: id, message: { content: [{ type: 'text', text: '结果' }] } })
}
const 不落盘 = { snapshotEnabled: false }

test('闸一：尾巴悬着一条调用，先补一条「被中断」再照常写', () => {
  const 会 = new 原生会话('闸一补')
  说(会, '老大说了一句')
  调(会, ['a'])
  const 节点 = 会.surface.nodes
  const range = { start: 节点[0], end: 节点[0], startIdx: 0, endIdx: 0, tokens: 5 }
  const 果 = writeCompaction(会, range, 不落盘, null, () => {})
  assert.equal(typeof 果.compactionId, 'string')
  const 补的 = 会.allEvents().filter((e) => e.type === 'tool/result')
  assert.equal(补的.length, 1, '悬空的那条被补上了结果')
  assert.ok(JSON.stringify(补的[0].data).includes('被中断'), '补的是「被中断」')
})

test('闸一：悬空超过 400 条补不完，整轮拒绝（不许硬写）', () => {
  const 会 = new 原生会话('闸一拒')
  说(会, '一句')
  const id们 = []
  for (let i = 0; i < 401; i += 1) id们.push('c' + i)
  调(会, id们)
  const 节点 = 会.surface.nodes
  const range = { start: 节点[0], end: 节点[0], startIdx: 0, endIdx: 0, tokens: 5 }
  assert.throws(() => writeCompaction(会, range, 不落盘, null, () => {}), /表层末尾还是悬着工具调用/)
})

test('闸二：起点前面还悬着调用（结果落在区间里），拒', () => {
  const 会 = new 原生会话('闸二起')
  说(会, '一')      // seq1
  调(会, ['a'])     // seq2：发出一条调用
  说(会, '二')      // seq3
  回(会, 'a')       // seq4：结果在区间里
  const 节点 = 会.surface.nodes
  const range = { start: 节点[2], end: 节点[3], startIdx: 2, endIdx: 3, tokens: 9 }
  assert.throws(() => writeCompaction(会, range, 不落盘, null, () => {}), /压缩起点/)
})

test('闸二：终点后面还悬着调用（结果留在区间外），拒', () => {
  const 会 = new 原生会话('闸二止')
  说(会, '一')      // seq1
  调(会, ['a'])     // seq2：调用在区间里
  回(会, 'a')       // seq3：结果在区间外
  const 节点 = 会.surface.nodes
  const range = { start: 节点[0], end: 节点[1], startIdx: 0, endIdx: 1, tokens: 9 }
  assert.throws(() => writeCompaction(会, range, 不落盘, null, () => {}), /压缩终点/)
})

test('闸三：区间中间夹着摘要块，拒（不许把老摘要吞掉）', () => {
  const 会 = new 原生会话('闸三')
  说(会, '一')
  会.append('user/message', {
    message: { content: [{ type: 'text', text: '老摘要' }] },
    source: { kind: 'compact-checkpoint', compactionId: '旧的' },
  })
  说(会, '二')
  const 节点 = 会.surface.nodes
  assert.throws(
    () => writeCompaction(会, { start: 节点[0], end: 节点[2], startIdx: 0, endIdx: 2, tokens: 9 }, 不落盘, null, () => {}),
    /中间夹着摘要块/,
  )
  // 区间不夹它就照常写（闸只拦「夹到」，不拦路）
  const 果 = writeCompaction(会, { start: 节点[2], end: 节点[2], startIdx: 2, endIdx: 2, tokens: 5 }, 不落盘, null, () => {})
  assert.equal(typeof 果.compactionId, 'string')
})

