// 安全边界修复的回归测试（2026-12-24）
// 钉住四条修好的洞：角色允许根真收窄、守门查放行簿、派活有锁、跨域断掉。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { 建根 } from '../../小宿主/应用.js'
import { 环境 } from '../核心/环境.js'
import { 设允许根, 安全检查, 看允许根们 } from '../核心/工具.js'
import { 做守门 } from '../核心/守门.js'
import { 结果 } from '../核心/审批.js'
import { 取角色管理器, 重置角色管理器 } from '../../小宿主/宿主/角色.js'
import 蜂群插件 from '../插件/蜂群/index.js'
import 角色插件 from '../插件/角色/index.js'

const 睡 = (ms) => new Promise((r) => setTimeout(r, ms))

test('允许根可以是一串：落在任意一个里都放行，别的照拦', () => {
  const 环 = new 环境()
  设允许根(['E:/长命/工作篮', 'E:/长命/家/记忆'], 环)
  assert.deepEqual(看允许根们(环), ['E:\\长命\\工作篮', 'E:\\长命\\家\\记忆'])
  assert.doesNotThrow(() => 安全检查('E:/长命/工作篮/a.txt', 环))
  assert.doesNotThrow(() => 安全检查('E:/长命/家/记忆/b.md', 环))
  assert.throws(() => 安全检查('E:/长命/家/自留地/c.txt', 环), /不在工作区/)
})

test('派生环境：角色收窄不影响主脑，两个角色也互不影响', () => {
  const 主 = new 环境()
  设允许根('E:/长命', 主)
  const 甲 = 主.派生({ 允许根: 'E:\\长命\\工作篮', 允许根们: ['E:\\长命\\工作篮'] })
  const 乙 = 主.派生({ 允许根: 'E:\\长命\\家\\记忆', 允许根们: ['E:\\长命\\家\\记忆'] })
  assert.deepEqual(看允许根们(主), ['E:\\长命'], '主脑还是全域')
  assert.throws(() => 安全检查('E:/长命/家/记忆/x.md', 甲), /不在工作区/, '甲不该碰记忆目录')
  assert.throws(() => 安全检查('E:/长命/工作篮/a.txt', 乙), /不在工作区/, '乙不该碰工作篮')
  assert.doesNotThrow(() => 安全检查('E:/长命/工作篮/a.txt', 甲))
  assert.notEqual(甲.放行簿, 主.放行簿, '放行簿各自一份，不跨根共享')
})

test('建根认一串允许根，工具层按它收窄（以前数组被丢掉）', async () => {
  const ctx = await 建根({ 服务们: ['tools'], 允许根: ['E:/长命/工作篮'], id: '修-允许根' })
  assert.deepEqual(ctx.环境.允许根们, ['E:\\长命\\工作篮'])
  assert.throws(() => 安全检查('E:/长命/家/记忆/x.md', ctx.环境), /不在工作区/)
})

test('守门按收窄后的根判：自己地盘里写不问，地盘外要点头', async () => {
  const 环 = new 环境()
  设允许根('E:/长命/工作篮', 环)
  let 问了几次 = 0
  const 守 = 做守门({
    地盘: 'E:/长命/工作篮',
    允许根: ['E:/长命/工作篮'],
    审批: { 问: async () => { 问了几次 += 1; return 结果.允许一次 } },
    环境: 环,
  })
  assert.equal(await 守('write_file', { path: 'E:/长命/工作篮/a.txt' }), true)
  assert.equal(问了几次, 0, '自己地盘里写不用问')
  const 判 = await 守('write_file', { path: 'E:/长命/家/记忆/x.md' })
  assert.equal(问了几次, 1, '地盘外要问')
  assert.equal(判?.放行, true)
})

test('守门自己查放行簿：同一路径第二次不再弹卡', async () => {
  const 环 = new 环境()
  设允许根('E:/长命', 环)
  let 问了几次 = 0
  const 守 = 做守门({
    地盘: 'E:/长命/工作篮',
    允许根: 'E:/长命',
    审批: { 问: async () => { 问了几次 += 1; return 结果.允许一次 } },
    环境: 环,
  })
  await 守('write_file', { path: 'C:/x.txt' })
  assert.equal(问了几次, 1, '第一次要问')
  await 守('write_file', { path: 'C:/x.txt' })
  assert.equal(问了几次, 1, '批过一次，60 秒内不用再问一遍')
})

test('子根不注册蜂群/角色工具（跨域断掉）', async () => {
  const 主 = await 建根({ 服务们: ['tools'], id: '修-主根' })
  await 主.plugin(蜂群插件, {})
  await 主.plugin(角色插件, {})
  const 主工具 = 主.tools.名字表()
  assert.ok(主工具.includes('spawn_task'), '主脑该有 spawn_task')
  assert.ok(主工具.includes('make_agent'), '主脑该有角色工具')

  const 子 = await 建根({ 服务们: ['tools'], 子根: true, id: '修-子根' })
  await 子.plugin(蜂群插件, {})
  await 子.plugin(角色插件, {})
  const 子工具 = 子.tools.名字表()
  assert.equal(子工具.includes('spawn_task'), false, '子根不该有 spawn_task')
  assert.equal(子工具.includes('make_agent'), false, '子根不该有角色工具')
  assert.equal(子工具.includes('delegate_to_agent'), false, '子根不该能派角色')
  assert.equal(子工具.includes('authorize_agent'), false, '子根不该能改角色权限')
  assert.equal(子工具.includes('delete_agent'), false, '子根不该能删角色')
})

test('同一个角色同时只干一件活（派活锁）', async () => {
  const 临时 = mkdtempSync(join(tmpdir(), '长命-锁-'))
  重置角色管理器()
  try {
    const 管理器 = 取角色管理器()
    let 建根几次 = 0
    管理器.设家当({
      角色根: join(临时, '角色型'),
      archiveRoot: 临时,
      建角色根: async () => {
        建根几次 += 1
        await 睡(120)
        return { 假根: true }
      },
      装插件: async () => {},
      造模型调用: () => ({ 调模型稳: async () => ({ content: '干完了' }), 判模型: async () => '无' }),
      读配置: () => ({}),
      总用量: {},
      选项: {},
    })
    await 管理器.建角色({ 名: '前端' })
    const 头一个 = 管理器.派角色({ 名: '前端', 任务: '活儿甲' })
    await 睡(40)
    const 第二个 = await 管理器.派角色({ 名: '前端', 任务: '活儿乙' })
    assert.ok(String(第二个).includes('正在干活'), '第二个派活应该被拒')
    await 头一个.catch(() => { /* 桩根没有真会话，失败是应该的 */ })
    assert.equal(建根几次, 1, '并发也只建一个根')
  } finally {
    rmSync(临时, { recursive: true, force: true })
    重置角色管理器()
  }
})

test('干活的时候不许冻/删角色（别把人家手里的根收了）', async () => {
  const 临时 = mkdtempSync(join(tmpdir(), '长命-锁2-'))
  重置角色管理器()
  try {
    const 管理器 = 取角色管理器()
    管理器.设家当({
      角色根: join(临时, '角色型'),
      archiveRoot: 临时,
      建角色根: async () => {
        await 睡(120)
        return { 假根: true }
      },
      装插件: async () => {},
      造模型调用: () => ({ 调模型稳: async () => ({ content: '干完了' }), 判模型: async () => '无' }),
      读配置: () => ({}),
      总用量: {},
      选项: {},
    })
    await 管理器.建角色({ 名: '前端' })
    const 头一个 = 管理器.派角色({ 名: '前端', 任务: '活儿甲' })
    await 睡(40)
    assert.ok(String(await 管理器.冻结({ 名: '前端' })).includes('正在干活'))
    assert.ok(String(await 管理器.删角色({ 名: '前端' })).includes('正在干活'))
    await 头一个.catch(() => { /* 桩根失败是应该的 */ })
  } finally {
    rmSync(临时, { recursive: true, force: true })
    重置角色管理器()
  }
})
