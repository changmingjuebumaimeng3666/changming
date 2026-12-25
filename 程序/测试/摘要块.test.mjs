// 摘要块纯函数的回归测试（2026-12-10）
// 测 token 估算、祈使句清理、摘要块渲染、分层。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 摘要抬头, 去掉祈使句, renderSummaryBlock, estimateTokens, layerOf } from '../dsh-metabolism/摘要块.js'

test('estimateTokens：中文按 1.6 字一 token，宁多不少', () => {
  // 10 个汉字 → ceil(10/1.6) = ceil(6.25) = 7
  assert.equal(estimateTokens('一二三四五六七八九十'), 7)
})

test('estimateTokens：英文按 4 字符一 token', () => {
  // 8 个字母 → ceil(8/4) = 2
  assert.equal(estimateTokens('abcdefgh'), 2)
})

test('estimateTokens：空串是 0', () => {
  assert.equal(estimateTokens(''), 0)
  assert.equal(estimateTokens(null), 0)
})

test('去掉祈使句：清掉「下一步」「务必」这类命令句', () => {
  const 原文 = '今天我们聊了沙箱。\n下一步：要修容器。\n务必记得备份。\n最后定了先补测试。'
  const 净 = 去掉祈使句(原文)
  assert.ok(净.includes('今天我们聊了沙箱'))
  assert.ok(净.includes('最后定了先补测试'))
  assert.ok(!净.includes('下一步：要修容器'))
  assert.ok(!净.includes('务必记得备份'))
})

test('renderSummaryBlock：带抬头、归档地址、seq 区间', () => {
  const 块 = renderSummaryBlock({ text: '这段在聊补测试。', seqFrom: 10, seqTo: 20, archiveName: 'a.jsonl', tokenCount: 100 })
  assert.ok(块.includes('<summary-block seq="10–20">'))
  assert.ok(块.includes(摘要抬头))
  assert.ok(块.includes('这段在聊补测试。'))
  assert.ok(块.includes('归档：a.jsonl（seq 10–20，约 100 tokens）'))
  assert.ok(块.includes('</summary-block>'))
})

test('renderSummaryBlock：带日期（同一天写一个，跨天写起止，没给就不写）', () => {
  const 同天 = renderSummaryBlock({ text: 'x', seqFrom: 10, seqTo: 20, archiveName: 'a.jsonl', tokenCount: 100, dateFrom: '2026-12-25', dateTo: '2026-12-25' })
  assert.ok(同天.includes('〔2026-12-25〕'), '同一天就写一个日期')
  const 跨天 = renderSummaryBlock({ text: 'x', seqFrom: 1, seqTo: 2, archiveName: 'a.jsonl', tokenCount: 1, dateFrom: '2026-12-24', dateTo: '2026-12-25' })
  assert.ok(跨天.includes('〔2026-12-24–2026-12-25〕'), '跨天写起止')
  const 没给 = renderSummaryBlock({ text: 'x', seqFrom: 1, seqTo: 2, archiveName: 'a.jsonl', tokenCount: 1 })
  assert.ok(!没给.includes('〔'), '没给日期就别瞎写')
})

test('layerOf：7 天内是 a，30 天内是 b，更久是 c', () => {
  assert.equal(layerOf(3), 'a')
  assert.equal(layerOf(7), 'a')
  assert.equal(layerOf(8), 'b')
  assert.equal(layerOf(30), 'b')
  assert.equal(layerOf(31), 'c')
  assert.equal(layerOf(0), 'a')
})
