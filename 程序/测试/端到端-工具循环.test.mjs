// 端到端：工具调用循环（2026-12-13）
//
// 为什么要有这条：工具是长命干活的手。这条链路坏起来很安静——
// 模型要工具、宿主没执行、或者执行了结果没回填，最后都表现成「它说它看了，其实没看」。
// 验三件事：工具真被执行了、结果真回填给模型了、第二轮正文真出来了。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 用宿主 } from './端到端-公共.mjs'

test('端到端：工具调用真执行、结果回填，第二轮出正文', async () => {
  await 用宿主((上下) => {
    if (上下.序号 === 0) {
      // 第一轮：要它看一眼临时目录（可读，不写东西）
      return { 工具: [{ 名: 'list_dir', 参数: JSON.stringify({ path: 上下.临时 }) }] }
    }
    return { 正文: '看过目录了。' }
  }, async (宿主) => {
    const 果 = await 宿主.流('/chat', { messages: [{ role: 'user', content: '看看目录里有什么' }] }, 60000)
    assert.equal(果.状态, 200, '这一轮没起来')
    assert.ok(
      果.文本.includes('看过目录了'),
      '工具走完之后没拿到第二轮正文：' + 果.文本.slice(0, 500),
    )

    assert.ok(
      宿主.模型请求们.length >= 2,
      '模型只被调了一次——工具调用没有被执行、也没有回填',
    )

    const 第二轮请求 = JSON.stringify(宿主.模型请求们[1]?.消息 ?? {})
    assert.ok(
      第二轮请求.includes('tool'),
      '第二轮请求里没有工具结果（回填断了）：' + 第二轮请求.slice(0, 400),
    )
  })
})
