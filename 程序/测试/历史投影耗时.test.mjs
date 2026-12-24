// 历史投影：每轮跑了多久（2026-12-24）
//
// 用户要的是「跑完它就应该长这个样子」——一行「共执行 46 秒 ›」（照 DSH）。
// 秒数必须准：以前只有「消息开始的时间」，拿它减用户开口的时间算出来是
// 模型的第一声响应延迟（4 秒），不是这一轮的真实时长（那轮跑了 1 分 26 秒）。
// 正确算法：结束时间取这条消息最后一个事件的时间（工具结果也算），减去用户开口。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 原生会话 } from '../核心/会话.js'
import { 投影历史 } from '../../小宿主/宿主/历史投影.js'

test('每条回复都带上「这一轮跑了多久」（用户开口 → 长命答完）', () => {
  const 会 = new 原生会话('耗时')
  会.append('user/message', { content: [{ type: 'text', text: '干活' }] }, { time: 1000 })
  会.append('assistant/message', {
    message: {
      content: [{ type: 'text', text: '在呢' }],
      tool_calls: [{ id: 'c1', function: { name: 'read_file', arguments: '{"path":"a.txt"}' } }],
    },
  }, { time: 2000 })
  会.append('tool/result', {
    callId: 'c1',
    name: 'read_file',
    message: { content: [{ type: 'text', text: '读到了' }] },
  }, { time: 86000 })
  const 果 = 投影历史(会, () => '2026-12-24')
  const 我的 = 果.messages.find((m) => m.role === 'assistant')
  assert.ok(我的, '投影里应该有长命那条回复')
  assert.equal(我的.秒, 85, '用户开口到最后一个事件，一共 85 秒')
})

test('没有工具结果时，按回复自己的时间算', () => {
  const 会 = new 原生会话('耗时2')
  会.append('user/message', { content: [{ type: 'text', text: '在吗' }] }, { time: 1000 })
  会.append('assistant/message', {
    message: { content: [{ type: 'text', text: '在' }] },
  }, { time: 5000 })
  const 果 = 投影历史(会, () => '2026-12-24')
  const 我的 = 果.messages.find((m) => m.role === 'assistant')
  assert.equal(我的.秒, 4)
})

test('用户消息没有秒；没有用户消息也不报错', () => {
  const 会 = new 原生会话('耗时3')
  会.append('assistant/message', {
    message: { content: [{ type: 'text', text: '没人问我就说' }] },
  }, { time: 5000 })
  const 果 = 投影历史(会, () => '2026-12-24')
  assert.equal(果.messages[0].秒, 0)
})
