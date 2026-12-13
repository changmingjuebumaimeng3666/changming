// 端到端：断网（2026-12-13）
//
// 为什么要有这条：模型端点不一定在。网断了、代理挂了、官方 503——
// 用户看到的必须是一句人话，不是白屏，也不是一直转圈。
// 做法：先正常起，再把假模型端点整个关掉，然后发一句话。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 用宿主, 带超时, 找账本, 读文本 } from './端到端-公共.mjs'

test('端到端：模型端点直接关掉，优雅失败、错误可读、宿主还活着', async () => {
  await 用宿主([{ 正文: '好。' }], async (宿主) => {
    await 宿主.断模型()

    const 答 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '断网也要留痕' }] })
    assert.equal(答.status, 200, '断网时接口直接报错，而不是走流里的错误通道')

    // 内核会重试四次、带退避，给足时间。
    const 文 = await 带超时(答.text(), 60000, '断网之后这一轮一直不收尾')
    assert.ok(
      /没接上模型|接不上|断|ECONN|超时|fetch failed|报错/i.test(文),
      '断网之后页面上看不到任何可读的说明：' + 文.slice(0, 400),
    )

    const 健 = await 宿主.取('/health')
    assert.equal(健.status, 200, '断网之后宿主不健康了')

    const 账们 = 找账本(宿主.临时)
    assert.ok(账们.length > 0, '断网这一轮没落账本')
    const 原文 = 账们.map((路) => 读文本(路)).join('\n')
    assert.ok(原文.includes('断网也要留痕'), '账本里没有这一轮用户说的话')
  })
})
