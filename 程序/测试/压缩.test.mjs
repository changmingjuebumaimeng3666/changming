// 压缩纯逻辑的回归测试（2026-12-10）
// 只测不落盘的部分：掐中段。头尾必须还在，中间换成标记。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 掐中段 } from '../核心/压缩.js'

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
