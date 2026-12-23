// 子智能体管理器（蜂群）测试（2026-12-23）
// 测单例、主根判定（防递归）、依赖缺失、空任务、失败后深度恢复。
// 完整链路（建根→装插件→干活）由端到端验收覆盖，这里只测纯逻辑。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 取蜂群管理器, 重置蜂群管理器 } from '../../小宿主/宿主/子智能体.js'

test('取蜂群管理器：单例', () => {
  重置蜂群管理器()
  assert.equal(取蜂群管理器(), 取蜂群管理器())
})

test('该主根：初始为真（主根挂 spawn_task）', () => {
  重置蜂群管理器()
  assert.equal(取蜂群管理器().该主根(), true)
})

test('派工：没注入依赖就抛错（失败关闭，不假装干了活）', async () => {
  重置蜂群管理器()
  await assert.rejects(() => 取蜂群管理器().派工({ task: 'x' }), /蜂群没接上/)
})

test('派工：空任务直接回话，不建根、不装插件', async () => {
  重置蜂群管理器()
  const 管理器 = 取蜂群管理器()
  let 建过 = false
  管理器.设家当({ 建子根: async () => { 建过 = true }, 装插件: async () => {}, 造模型调用: () => ({}), 读配置: () => ({}), 总用量: {}, 选项: {} })
  assert.equal(await 管理器.派工({ task: '   ' }), '（没给任务，派不了）')
  assert.equal(建过, false)
})

test('派工：装插件挂了，深度恢复，该主根回到真（防递归闸不残留）', async () => {
  重置蜂群管理器()
  const 管理器 = 取蜂群管理器()
  let 派工中该主根 = null
  管理器.设家当({
    建子根: async () => { 派工中该主根 = 管理器.该主根(); return {} },
    装插件: async () => { throw new Error('装插件挂了') },
    造模型调用: () => ({}),
    读配置: () => ({}),
    总用量: {},
    选项: {},
  })
  await assert.rejects(() => 管理器.派工({ task: 'x' }), /装插件挂了/)
  assert.equal(派工中该主根, false, '派工中子根不该被当主根')
  assert.equal(管理器.该主根(), true, '失败后深度要恢复，主根判定回到真')
})
