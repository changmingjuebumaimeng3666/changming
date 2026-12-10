// 一轮里工具配平的回归测试（2026-12-10）
// 清配对是全项目踩坑最多的地方：孤儿结果、悬空调用、空助手消息，一个都不能漏。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 清配对, 造请求, 补这一圈的悬空 } from '../核心/配平.js'
import { 原生会话 } from '../核心/会话.js'

const 调用 = (id) => ({ id, type: 'function', function: { name: 'f', arguments: '{}' } })

test('正常配对：调用后面紧跟结果，三条都留', () => {
  const 出 = 清配对([
    { role: 'user', content: '帮我' },
    { role: 'assistant', content: null, tool_calls: [调用('a')] },
    { role: 'tool', tool_call_id: 'a', content: '结果' },
  ])
  assert.equal(出.length, 3)
})

test('孤儿结果：前面没有调用，丢', () => {
  const 出 = 清配对([
    { role: 'tool', tool_call_id: 'x', content: '没人要我' },
  ])
  assert.equal(出.length, 0)
})

test('悬空调用：后面没有结果，摘掉后空助手消息也清', () => {
  const 出 = 清配对([
    { role: 'assistant', content: null, tool_calls: [调用('a')] },
  ])
  assert.equal(出.length, 0)
})

test('空助手消息：没正文也没调用，清掉', () => {
  const 出 = 清配对([
    { role: 'assistant', content: null },
  ])
  assert.equal(出.length, 0)
})

test('有正文的助手消息：没调用也留', () => {
  const 出 = 清配对([
    { role: 'assistant', content: '回答在这里' },
  ])
  assert.equal(出.length, 1)
  assert.equal(出[0].content, '回答在这里')
})

test('用户消息插在调用和结果中间：悬空调用被摘，其余保留', () => {
  const 出 = 清配对([
    { role: 'assistant', content: null, tool_calls: [调用('a')] },
    { role: 'user', content: '插一句' },
  ])
  // 悬空调用被摘掉，空助手消息被清，只剩 user
  assert.equal(出.length, 1)
  assert.equal(出[0].role, 'user')
})

test('造请求：把表层事件拼成消息数组', () => {
  const 会 = new 原生会话('t')
  会.append('user/message', { content: [{ type: 'text', text: '你好' }] })
  会.append('assistant/message', { content: [{ type: 'text', text: '在呢' }] })
  const 消息 = 造请求(会, '稳定段', '用法段', '')
  assert.equal(消息.length, 4)
  assert.equal(消息[0].role, 'system')
  assert.equal(消息[0].content, '稳定段')
  assert.equal(消息[1].role, 'user')
  assert.equal(消息[1].content, '你好')
  assert.equal(消息[2].role, 'assistant')
  assert.equal(消息[2].content, '在呢')
  assert.equal(消息[3].role, 'system')
  assert.equal(消息[3].content, '用法段')
})

test('补这一圈的悬空：给没结果的调用补一条中断结果', () => {
  const 会 = new 原生会话('t')
  会.append('assistant/message', { message: { tool_calls: [调用('a')] } })
  const 补 = 补这一圈的悬空(会)
  assert.equal(补, 1)
  const 结果 = 会.surfaceEvents().find((e) => e.type === 'tool/result')
  assert.ok(结果, '补出了 tool/result')
  assert.equal(结果.data.callId, 'a')
})
