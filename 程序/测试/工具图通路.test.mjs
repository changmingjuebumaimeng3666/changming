// 工具截图通路（2026-12-24）：账本里的 image 块，配平要转给模型看，历史投影要挂回工具卡。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造请求 } from '../核心/配平.js'
import { 原生会话 } from '../核心/会话.js'
import { 投影历史 } from '../../小宿主/宿主/历史投影.js'

const 调用 = (id) => ({ id, type: 'function', function: { name: 'f', arguments: '{}' } })

test('造请求：工具结果的图另起一条 user 消息，排在整批 tool 之后', () => {
  const 目 = mkdtempSync(join(tmpdir(), '工具图-'))
  try {
    const 图路 = join(目, 'mcp-x.png')
    writeFileSync(图路, Buffer.from([0x89, 0x50, 0x4e, 0x47]))
    const 会 = new 原生会话('t')
    会.append('user/message', { content: [{ type: 'text', text: '截个图' }] })
    会.append('assistant/message', { message: { content: null, tool_calls: [调用('c1'), 调用('c2')] }, reasoning: '' })
    会.append('tool/result', { callId: 'c1', message: { content: [{ type: 'text', text: '截好了' }, { type: 'image', path: 图路, mimeType: 'image/png' }] } })
    会.append('tool/result', { callId: 'c2', message: { content: [{ type: 'text', text: '第二个工具' }] } })
    会.append('assistant/message', { content: [{ type: 'text', text: '看见了' }], reasoning: '' })
    const 消息 = 造请求(会, '', '', '')
    assert.deepEqual(消息.map((m) => m.role), ['user', 'assistant', 'tool', 'tool', 'user', 'assistant'], '图不能插在两条 tool 中间')
    const 工具们 = 消息.filter((m) => m.role === 'tool')
    assert.equal(工具们[0].content, '截好了')
    assert.equal(工具们[1].content, '第二个工具')
    const 图消息 = 消息.find((m) => m.role === 'user' && Array.isArray(m.content))
    assert.ok(图消息, '有带图的 user 消息')
    const 图块 = 图消息.content.find((b) => b.type === 'image_url')
    assert.ok(图块, '图块转成了 image_url')
    assert.ok(图块.image_url.url.startsWith('data:image/png;base64,'), '是 data URL')
  } finally { rmSync(目, { recursive: true, force: true }) }
})

test('造请求：只有图没有文字的工具结果，tool 消息给占位文本', () => {
  const 目 = mkdtempSync(join(tmpdir(), '工具图-'))
  try {
    const 图路 = join(目, 'mcp-y.png')
    writeFileSync(图路, Buffer.from([1, 2, 3]))
    const 会 = new 原生会话('t')
    会.append('assistant/message', { message: { content: null, tool_calls: [调用('c1')] }, reasoning: '' })
    会.append('tool/result', { callId: 'c1', message: { content: [{ type: 'image', path: 图路, mimeType: 'image/png' }] } })
    const 消息 = 造请求(会, '', '', '')
    const 工具 = 消息.find((m) => m.role === 'tool')
    assert.equal(工具.content, '（截图见下）')
    assert.ok(消息.some((m) => m.role === 'user' && Array.isArray(m.content)), '另起了一条带图 user 消息')
  } finally { rmSync(目, { recursive: true, force: true }) }
})

test('历史投影：工具结果的图挂回对应的工具卡', () => {
  const 目 = mkdtempSync(join(tmpdir(), '工具图-'))
  try {
    const 图路 = join(目, 'mcp-z.png')
    writeFileSync(图路, Buffer.from([4, 5, 6]))
    const 会 = new 原生会话('t')
    会.append('user/message', { content: [{ type: 'text', text: '截图' }] })
    会.append('assistant/message', { message: { content: null, tool_calls: [调用('c1')] }, reasoning: '' })
    会.append('tool/result', { callId: 'c1', message: { content: [{ type: 'text', text: '截好了' }, { type: 'image', path: 图路, mimeType: 'image/png' }] } })
    const 果 = 投影历史(会, () => '2026-12-24')
    const 助手 = 果.messages.find((m) => m.role === 'assistant')
    const 卡 = 助手.parts.find((p) => p.type === 'tool')
    assert.equal(卡.出, '截好了')
    assert.equal(卡.图们?.length, 1)
    assert.equal(卡.图们[0].path, 图路)
  } finally { rmSync(目, { recursive: true, force: true }) }
})
