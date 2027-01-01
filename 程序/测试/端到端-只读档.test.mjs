// 端到端：只读档（2027-01-01）
//
// 验的是真事：一个只读档的隔离实例，模型要写文件 → 写被拦 → 文件没出现。
// 「只读」这两个字第一次真的成立。
//
// 假模型跑在本测试进程里，隔离实例通过环境变量指过去：不联网、不花钱。

import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造假模型, 读到审批卡, 收流 } from './端到端-公共.mjs'
import { 起临时实例 } from '../工具/临时实例.mjs'

async function 起假模型(剧本) {
  const 假 = 造假模型(剧本)
  await new Promise((做) => 假.server.listen(0, '127.0.0.1', 做))
  const 端口 = 假.server.address().port
  return {
    环境: { DEEPSEEK_BASE_URL: `http://127.0.0.1:${端口}/v1`, DEEPSEEK_API_KEY: 'test-key-not-real' },
    关: async () => { await new Promise((做) => 假.server.close(() => 做())) },
  }
}

test('端到端：只读档的隔离实例，模型要写文件 → 被拦，文件没出现', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '只读档-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '只读档-钱包-'))
  const 目标 = join(家, '工作篮', '越界.txt')
  const 假 = await 起假模型([
    { 工具: [{ 名: 'write_file', 参数: JSON.stringify({ path: 目标, content: '不该写进去' }) }] },
    { 正文: '写不了。' },
  ])
  let 临时 = null
  try {
    临时 = await 起临时实例({ 家目录: 家, 钱包根: 钱包, 档位: '只读', 环境: 假.环境 })

    // 这一份实例确实在只读档
    const 健 = await (await fetch('http://127.0.0.1:' + 临时.端口 + '/health')).json()
    assert.equal(健.授权档?.档, '只读', '面板上看得见档位：' + JSON.stringify(健.授权档))
    assert.equal(健.授权档?.只读, true, '只读标志也摆出来了')

    // 跑一轮：模型要写文件 → 守门要点头 → 这一轮自己就是「页面」，答「不许」
    const 答 = await fetch('http://127.0.0.1:' + 临时.端口 + '/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: '把那个文件写了' }] }),
    })
    const 卡 = await 读到审批卡(答)
    await fetch('http://127.0.0.1:' + 临时.端口 + '/approve', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: 卡.id, 允许: false }),
    })
    const 全 = await 收流(卡)
    assert.ok(全.includes('被拦住了'), '工具结果里说清被拦：\n' + 全.slice(-800))
    assert.equal(existsSync(目标), false, '文件没被写出来')

    // 运行记录里这次审批是「拒绝」
    const 记 = await (await fetch('http://127.0.0.1:' + 临时.端口 + '/run/latest')).json()
    assert.equal(记?.运行?.审批?.拒绝, 1, '记录里这次审批记的是拒绝')
  } finally {
    if (临时 !== null) await 临时.关()
    await 假.关()
  }
})
