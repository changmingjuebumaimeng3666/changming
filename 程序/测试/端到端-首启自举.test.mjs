// 端到端：首启自举（2026-12-13）
//
// 为什么要有这条：别人拿到手，第一次跑的时候目录是空的。
// 如果家目录不存在就直接崩，那第一眼就劝退。
//
// 2026-12-13 实测（红）：宿主能起来（/health 200），但**不会把缺失的家目录建出来**。
// 按老大那张单子，这条本来就预估是红的。功能补上之前先用 todo 标着，
// 免得把闸门弄成常红；补完之后把 todo 去掉即可。
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { 用宿主 } from './端到端-公共.mjs'

test('端到端：家目录不存在也能起，自己把目录建出来', { todo: '首启不会自建家目录（功能缺口，见交接档）' }, async () => {
  // 建目录: false —— 夹具只建临时根，家、工作篮、sessions、logs 一个都不建。
  await 用宿主([{ 正文: '起来了。' }], async (宿主) => {
    const 健 = await 宿主.取('/health')
    assert.equal(健.status, 200, '家目录不存在时宿主没起来')

    const 家 = join(宿主.临时, '家', '记忆')
    assert.ok(existsSync(家), '宿主没有把家目录建出来：' + 家)

    const 果 = await 宿主.流('/chat', { messages: [{ role: 'user', content: '空目录第一句' }] }, 60000)
    assert.equal(果.状态, 200, '空目录里发不出话')
    assert.ok(果.文本.includes('起来了'), '空目录里拿不到回复：' + 果.文本.slice(0, 300))
  }, { 建目录: false })
})
