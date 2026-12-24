// 资源回收的回归测试（2026-12-24）
// 测四件事：放根能把插件/服务收干净、蜂群的子根用完就放、
// 冻结角色会真放根、MCP 退出时能把子进程杀掉。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { 建根, 放根 } from '../../小宿主/应用.js'
import { 取蜂群管理器, 重置蜂群管理器 } from '../../小宿主/宿主/子智能体.js'
import { 取角色管理器, 重置角色管理器 } from '../../小宿主/宿主/角色.js'
import { 取mcp管理器, 重置mcp管理器 } from '../../小宿主/宿主/mcp.js'

const 假server = fileURLToPath(new URL('./假mcp-server.mjs', import.meta.url))

/** 根上的东西还在不在：工具服务在就数工具，不在就算空了。 */
function 根还活着(ctx) {
  try {
    if (!ctx || !ctx.tools) return false
    return ctx.tools.名字表().length > 0
  } catch (e) {
    return false
  }
}

test('放根：把根上的插件和服务收干净', async () => {
  const ctx = await 建根({ 服务们: ['tools'], id: '放根-测试' })
  ctx.tools.注册({ name: '假工具', description: 'x', parameters: {} }, () => '好了')
  assert.equal(根还活着(ctx), true, '放之前工具还在')
  await 放根(ctx)
  assert.equal(根还活着(ctx), false, '放之后工具服务没了')
})

test('放根：插件自己登记的清理会跑（卸工具、杀子进程靠它）', async () => {
  const ctx = await 建根({ 服务们: ['tools'], id: '放根-清理' })
  let 收过 = false
  await ctx.plugin({
    inject: ['tools'],
    apply(根) {
      根.effect(() => () => { 收过 = true })
    },
  }, {})
  await 放根(ctx)
  assert.equal(收过, true, '插件的 teardown 跑了')
})

test('蜂群：子根用完就放（干完不留常驻）', async () => {
  重置蜂群管理器()
  let 子根 = null
  try {
    const 管理器 = 取蜂群管理器()
    管理器.设家当({
      建子根: async () => {
        子根 = await 建根({ 服务们: ['tools'], id: '蜂群-子根' })
        子根.tools.注册({ name: '假工具', description: 'x', parameters: {} }, () => '好了')
        return 子根
      },
      装插件: async () => {},
      造模型调用: () => ({ 调模型稳: async () => ({ content: '干完了' }), 判模型: async () => '无' }),
      读配置: () => ({}),
      总用量: {},
      选项: {},
      archiveRoot: tmpdir(),
    })
    try {
      await 管理器.派工({ task: '干一件活' })
    } catch (e) {
      // 桩根没有真会话，活干不完是应该的；要验的是子根有没有被放掉
    }
    assert.ok(子根 !== null, '子根建过')
    assert.equal(根还活着(子根), false, '干完子根应该被放掉')
  } finally {
    重置蜂群管理器()
  }
})

test('角色：冻结角色会真放根（不是只把引用丢掉）', async () => {
  const 临时 = mkdtempSync(join(tmpdir(), '长命-回收-角色-'))
  重置角色管理器()
  try {
    const 管理器 = 取角色管理器()
    let 角色根 = null
    管理器.设家当({
      角色根: join(临时, '角色型'),
      archiveRoot: 临时,
      建角色根: async () => {
        角色根 = await 建根({ 服务们: ['tools'], id: '角色-根' })
        角色根.tools.注册({ name: '假工具', description: 'x', parameters: {} }, () => '好了')
        return 角色根
      },
      装插件: async () => {},
      造模型调用: () => ({ 调模型稳: async () => ({ content: '干完了' }), 判模型: async () => '无' }),
      读配置: () => ({}),
      总用量: {},
      选项: {},
    })
    await 管理器.建角色({ 名: '前端' })
    try {
      await 管理器.派角色({ 名: '前端', 任务: '干活' })
    } catch (e) {
      // 同上：桩环境干不完活，看根还在不在就够
    }
    assert.ok(角色根 !== null, '角色根建过')
    assert.equal(根还活着(角色根), true, '干完活根还活着（角色是长期资产）')
    await 管理器.冻结({ 名: '前端' })
    assert.equal(根还活着(角色根), false, '冻了就得放掉')
  } finally {
    rmSync(临时, { recursive: true, force: true })
    重置角色管理器()
  }
})

test('MCP：立刻关能杀掉 server 子进程（不留孤儿）', { timeout: 20000 }, async () => {
  await 重置mcp管理器()
  try {
    const 管理器 = 取mcp管理器({
      配置: {
        开: true,
        服务器们: [{ 名: '假', 传输: 'stdio', 命令: 'node', 参数: [假server], 环境: {}, 工作目录: '', 隔离: '独立进程', 超时毫秒: 5000 }],
      },
    })
    await 管理器.列工具()
    const 进程们 = 管理器.进程们()
    assert.equal(进程们.length, 1, '起了一个 server')
    const 号 = 进程们[0].进程号
    assert.ok(typeof 号 === 'number' && 号 > 0, '拿到了子进程 pid')
    管理器.立刻关()
    // 等它真死
    let 死了 = false
    for (let i = 0; i < 40; i += 1) {
      await new Promise((决) => setTimeout(决, 50))
      try {
        process.kill(号, 0)
      } catch (e) {
        死了 = true
        break
      }
    }
    assert.equal(死了, true, '子进程应该被杀掉了')
  } finally {
    await 重置mcp管理器()
  }
})
