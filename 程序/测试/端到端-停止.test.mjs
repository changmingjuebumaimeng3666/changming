// 端到端：叫停（2026-12-13）
//
// 为什么要有这条：停止按钮是界面上唯一的「刹车」。刹车坏了界面不会报错，
// 只会一直流下去，用户以为死机。这条测试验三件事：
//   1. 叫停之后，这一轮的流要在几秒内收住，不能一直吐；
//   2. 叫停之后宿主还活着（/health 正常）；
//   3. 叫停之后还能发下一轮（单轮锁没被卡死）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 用宿主, 带超时, 等 } from './端到端-公共.mjs'

test('端到端：慢流中途叫停，这一轮收得住，下一轮还能发', async () => {
  await 用宿主([
    { 慢: { 正文: '它在一段一段地说下去。', 每段: 50, 段数: 80 } },
    { 正文: '第二轮通了。' },
  ], async (宿主) => {
    const 答 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '说长一点' }] })
    assert.equal(答.status, 200, '发出去就没接上')

    // 让它先吐一会儿，再踩刹车。
    await 等(600)

    const 停 = await 宿主.发('/stop', {})
    assert.equal(停.status, 200, '叫停接口没应答')

    const 文 = await 带超时(答.text(), 8000, '叫停之后流没有收住（还在一直吐）')
    assert.ok(typeof 文 === 'string', '流没有正常结束')

    const 健 = await 宿主.取('/health')
    assert.equal(健.status, 200, '叫停之后宿主不健康了')

    const 第二轮 = await 宿主.流('/chat', { messages: [{ role: 'user', content: '还在吗' }] })
    assert.equal(第二轮.状态, 200, '叫停之后下一轮起不来')
    assert.ok(
      第二轮.文本.includes('第二轮通了'),
      '叫停之后下一轮发不动了（单轮锁可能没放）：' + 第二轮.文本.slice(0, 400),
    )
  })
})
