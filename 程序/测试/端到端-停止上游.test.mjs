// 端到端：停止要真的停上游（2026-12-15）
// 以前的停止测试只验页面收住；现在要验慢流被 /stop 打断，而不是等模型自然吐完。
// 只用系统临时目录和本地假模型，不碰真家、真会话、真茅房。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 用宿主, 等, 带超时 } from './端到端-公共.mjs'

test('慢流中途 /stop，上游模型流要在几秒内中止', async () => {
  await 用宿主(
    [
      { 慢: { 正文: '它在一段一段地说下去。', 每段: 200, 段数: 60 } },
      { 正文: '第二轮通了。' },
    ],
    async (宿主) => {
      const 答 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '说长一点' }] })
      await 等(600)
      const 停 = await 宿主.发('/stop', {})
      assert.equal(停.status, 200, '/stop 没应答')
      const 起 = Date.now()
      const 文 = await 带超时(答.text(), 5000, '停止后流没有及时收住')
      const 毫秒 = Date.now() - 起
      assert.ok(毫秒 < 3000, `停止后上游流还在跑：${毫秒}ms（整条慢流约 12 秒）`)
      assert.ok(文.includes('[DONE]'), '流应以结束帧收尾')

      const 健 = await 宿主.取('/health')
      assert.equal(健.status, 200, '停止后宿主不健康了')

      const 第二轮 = await 宿主.流('/chat', { messages: [{ role: 'user', content: '还在吗' }] })
      assert.equal(第二轮.状态, 200)
      assert.ok(第二轮.文本.includes('第二轮通了'), '停止后下一轮应该还能发')
    },
  )
})
