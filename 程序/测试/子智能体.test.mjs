// 子智能体管理器（蜂群）测试（2026-12-23）
// 测单例、主根判定（防递归）、依赖缺失、空任务、失败后深度恢复。
// 完整链路（建根→装插件→干活）由端到端验收覆盖，这里只测纯逻辑。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 取蜂群管理器, 重置蜂群管理器 } from '../../小宿主/宿主/子智能体.js'
import { 跑工具循环 } from '../../程序/核心/循环.js'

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

/** 造一个最小内存会话，够 跑工具循环 记账用。 */
function 造会话() {
  const 事 = []
  return {
    append: (type, data) => { 事.push({ type, data }) },
    surfaceEvents: () => 事,
    allEvents: () => 事,
    事,
  }
}

test('跑工具循环：同一圈多个工具并发执行，且受最大并发上限', async () => {
  let 并发中 = 0
  let 峰值 = 0
  const 睡 = (ms) => new Promise((r) => setTimeout(r, ms))
  const 工具服务 = {
    声明: () => [{ function: { name: 'sleep' } }],
    执行: async () => {
      并发中 += 1
      峰值 = Math.max(峰值, 并发中)
      await 睡(70)
      并发中 -= 1
      return '好了'
    },
  }
  let 圈 = 0
  const 调模型 = async () => {
    圈 += 1
    if (圈 === 1) {
      return {
        content: '',
        tool_calls: ['a', 'b', 'c', 'd'].map((id) => ({ id, function: { name: 'sleep', arguments: '{}' } })),
      }
    }
    return { content: '干完了' }
  }
  const 会话 = 造会话()
  const 果 = await 跑工具循环({
    会话, 稳定: '', 带用法: '', 选项: { 最大并发: 2 }, ctx: { tools: 工具服务 },
    你说: '并发四件活', archiveRoot: '', 调模型, 通知: null, 该停: null, log: () => {},
  })
  assert.equal(果.回复, '干完了')
  assert.equal(峰值, 2, '上限 2：四个工具分成两批，最多同时 2 个')
})

test('跑工具循环：默认上限 3，账本结果按调用顺序落账（不按完成顺序）', async () => {
  let 并发中 = 0
  let 峰值 = 0
  const 睡 = (ms) => new Promise((r) => setTimeout(r, ms))
  const 工具服务 = {
    声明: () => [{ function: { name: 'sleep' } }],
    执行: async () => {
      并发中 += 1
      峰值 = Math.max(峰值, 并发中)
      await 睡(50)
      并发中 -= 1
      return '结果'
    },
  }
  let 圈 = 0
  const 调模型 = async () => {
    圈 += 1
    if (圈 === 1) {
      return {
        content: '',
        tool_calls: ['a', 'b', 'c'].map((id) => ({ id, function: { name: 'sleep', arguments: '{}' } })),
      }
    }
    return { content: '完' }
  }
  const 会话 = 造会话()
  await 跑工具循环({
    会话, 稳定: '', 带用法: '', 选项: {}, ctx: { tools: 工具服务 },
    你说: 'x', archiveRoot: '', 调模型, 通知: null, 该停: null, log: () => {},
  })
  assert.equal(峰值, 3, '默认上限 3：三个工具同一批并发')
  const 结果序 = 会话.事.filter((e) => e.type === 'tool/result').map((e) => e.data.callId)
  assert.deepEqual(结果序, ['a', 'b', 'c'], 'tool/result 按调用顺序紧跟 assistant，配平不炸')
})
