// 端到端：会话保护（2026-12-15）
// 锁：一轮在跑时不能新建/切换会话；两个 /chat 同时到达只能放一个。
// 只用系统临时目录和本地假模型，不碰真家、真会话、真茅房。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 用宿主, 等, 带超时 } from './端到端-公共.mjs'

test('跑中的 /new、/switch 被拒，停后恢复', async () => {
  await 用宿主(
    [{ 慢: { 正文: '甲', 每段: 100, 段数: 25 } }],
    async (宿主) => {
      const 答 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '长一点' }] })
      await 等(300)

      const 新 = await 宿主.发('/new', {})
      assert.equal(新.status, 409, '跑中点新建应该被拒')
      const 新文 = await 新.json()
      assert.equal(新文.ok, false)

      const 切 = await 宿主.发('/switch', { 号: '随便一个' })
      assert.equal(切.status, 409, '跑中点切换应该被拒')

      const 停 = await 宿主.发('/stop', {})
      assert.equal(停.status, 200)
      await 带超时(答.text(), 8000, '停止后聊天流没有收住')

      const 新2 = await 宿主.发('/new', {})
      assert.equal(新2.status, 200, '停稳之后新建应该恢复')
    },
  )
})

test('两个 /chat 同时到达，只放一个', async () => {
  await 用宿主(
    [{ 慢: { 正文: '甲', 每段: 100, 段数: 20 } }],
    async (宿主) => {
      const 两个 = await Promise.all([
        宿主.发('/chat', { messages: [{ role: 'user', content: '第一个' }] }),
        宿主.发('/chat', { messages: [{ role: 'user', content: '第二个' }] }),
      ])
      const 状态们 = 两个.map((r) => r.status).sort()
      assert.deepEqual(状态们, [200, 409], '同时发两个 /chat，应一个开始、一个被拒')
      for (const r of 两个) {
        if (r.status === 200) await 带超时(r.text(), 8000, '被放行的那一轮没收住')
      }
    },
  )
})
