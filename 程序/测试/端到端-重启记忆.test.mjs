// 端到端：重启之后记忆还在（2026-12-13）
//
// 为什么要有这条：长命的全部价值压在「它记得」上。进程重启是最粗暴但最真实的一刀：
// 账本没落盘、会话没写回、路径算错，都会在这一刀下露出来。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 起宿主 } from './端到端-公共.mjs'

test('端到端：重启之后历史还在，还能接着发', async () => {
  const 第一 = await 起宿主({ 剧本: [{ 正文: '第一次说话。' }] })
  let 临时 = ''
  try {
    临时 = 第一.临时
    const 果 = await 第一.流('/chat', { messages: [{ role: 'user', content: '记住这一句' }] }, 60000)
    assert.equal(果.状态, 200, '第一轮没起来')
    assert.ok(果.文本.includes('第一次说话'), '第一轮没拿到正文：' + 果.文本.slice(0, 300))
  } finally {
    await 第一.关({ 保留: true })
  }

  // 同一个目录再起一次，等于「关掉程序、第二天再打开」。
  const 第二 = await 起宿主({ 根: 临时, 剧本: [{ 正文: '重启之后。' }] })
  try {
    const 史 = await 第二.取('/history')
    assert.equal(史.status, 200, '重启之后 /history 读不出来')
    const 体 = await 史.json()
    const 全文 = JSON.stringify(体)
    assert.ok(全文.includes('记住这一句'), '重启之后历史里没有上一轮：' + 全文.slice(0, 400))

    const 再发 = await 第二.流('/chat', { messages: [{ role: 'user', content: '还在吗' }] }, 60000)
    assert.equal(再发.状态, 200, '重启之后发不出话')
    assert.ok(再发.文本.includes('重启之后'), '重启之后拿不到回复：' + 再发.文本.slice(0, 300))
  } finally {
    await 第二.关()
  }
})
