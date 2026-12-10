// 摘要折叠纯函数的回归测试（2026-12-10）
// 测取正文、认注入、日期键、取首句这些不碰会话的小函数。
import test from 'node:test'
import assert from 'node:assert/strict'
import { contentTextOf, isInjectedText, dayKeyOf, summaryShortLine, deterministicSummary } from '../dsh-metabolism/摘要折叠.js'

test('contentTextOf：从事件里抠出正文', () => {
  const 事件 = { data: { content: [{ type: 'text', text: '你好' }, { type: 'text', text: '世界' }] } }
  assert.equal(contentTextOf(事件), '你好\n世界')
})

test('contentTextOf：没有文本块返回 null', () => {
  assert.equal(contentTextOf({ data: { content: [{ type: 'image', path: 'x.png' }] } }), null)
  assert.equal(contentTextOf(undefined), null)
})

test('isInjectedText：认得出系统注入的开头', () => {
  assert.equal(isInjectedText('【历史背景】这是摘要'), true)
  assert.equal(isInjectedText('Time sampled while preparing turn 1'), true)
  assert.equal(isInjectedText('<engram_profile>xx'), true)
})

test('isInjectedText：正常对话不是注入', () => {
  assert.equal(isInjectedText('今天我们把测试补上了'), false)
})

test('isInjectedText：空串算注入（跳过）', () => {
  assert.equal(isInjectedText(''), true)
})

test('dayKeyOf：日期转成 YYYY-MM-DD 键', () => {
  assert.equal(dayKeyOf(new Date(2026, 11, 10).getTime()), '2026-12-10')
})

test('summaryShortLine：取第一句，太长就截断', () => {
  assert.equal(summaryShortLine('今天聊了补测试。然后继续。'), '今天聊了补测试')
  const 长 = '这是一句特别长的话' + '啊'.repeat(80)
  const 短 = summaryShortLine(长)
  assert.ok(短.length < 长.length) // 确实被截短了
  assert.ok(短.endsWith('…')) // 结尾带省略号
})

test('summaryShortLine：空串返回空', () => {
  assert.equal(summaryShortLine(''), '')
})

test('deterministicSummary：没模型也能从原文抽一句', () => {
  const bySeq = new Map([
    [1, { seq: 1, type: 'user/message', data: { content: [{ type: 'text', text: '我们今天开始补后端测试' }] } }],
    [2, { seq: 2, type: 'assistant/message', data: { content: [{ type: 'text', text: '好，那我们开始补后端测试' }] } }],
  ])
  const 会话 = { surface: { nodes: [1, 2] }, eventAt: (seq) => bySeq.get(seq) }
  const 果 = deterministicSummary(会话, { startIdx: 0, endIdx: 1 })
  assert.ok(果.includes('我们今天开始补后端测试'))
  assert.ok(果.includes('好，那我们开始补后端测试'))
  assert.ok(果.includes('【这段做了什么】'))
  assert.ok(果.includes('【我们之间】'))
})
