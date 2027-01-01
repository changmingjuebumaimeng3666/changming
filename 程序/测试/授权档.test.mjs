// 授权档（2027-01-01）
//
// 验三档的真语义，尤其是「只读」为什么不能靠空可写根实现。
// 端到端那边验「只读档下写真的被拦」。

import test from 'node:test'
import assert from 'node:assert/strict'
import { 展开档, 认档, 档们 } from '../核心/授权档.js'
import { 设只读, 设可写根, 在可写根内, 是只读 } from '../核心/可写根.js'
import { 环境 } from '../核心/环境.js'
import { 做守门 } from '../核心/守门.js'

const 底 = {
  可写根们: ['E:\\长命\\工作篮'],
  审批策略: '问',
  沙箱开: true,
  家根: 'E:\\长命\\家',
}

test('授权档：没写档就是工作区（跟现在生产一个样）', () => {
  const 档 = 展开档(undefined, 底)
  assert.equal(档.档, '工作区')
  assert.equal(档.只读, false)
  assert.deepEqual(档.可写根们, 底.可写根们)
  assert.equal(档.审批策略, '问')
  assert.equal(档.沙箱开, true)
})

test('授权档：只读档 = 所有写都算越界，沙箱开关照旧', () => {
  const 档 = 展开档({ 档: '只读' }, 底)
  assert.equal(档.只读, true, '只读是一条单独的轴')
  assert.deepEqual(档.可写根们, [], '只读档不用可写根名单')
  assert.equal(档.审批策略, '问', '要点头：没人点头就拒')
  assert.equal(档.沙箱开, true, '沙箱开关不由档位改（完全档除外）')
})

test('授权档：工作区档可用档案覆盖可写根，相对路径按家根解', () => {
  const 档 = 展开档({ 档: '工作区', 可写根: ['记忆', 'D:\\别处'] }, 底)
  assert.deepEqual(档.可写根们, ['E:\\长命\\家\\记忆', 'D:\\别处'])
})

test('授权档：完全档 = 沙箱关、写闸不生效', () => {
  const 档 = 展开档({ 档: '完全' }, 底)
  assert.equal(档.只读, false)
  assert.deepEqual(档.可写根们, [], '写闸不生效 = 处处可写（完全权限由沙箱关 + 审批不问兜着）')
  assert.equal(档.沙箱开, false)
})

test('授权档：认不出来的档名按工作区算（保守）', () => {
  assert.equal(认档('瞎写的'), '工作区')
  assert.equal(认档(undefined), '工作区')
  assert.deepEqual(档们, ['只读', '工作区', '完全'])
})

test('只读档：空可写根不是只读（老行为是闸不生效），只读是另一条轴', () => {
  const 环 = new 环境()
  设可写根([], 环)
  assert.equal(在可写根内('E:\\随便\\a.txt', 环), true, '空名单 = 闸不生效 = 处处可写')
  设只读(true, 环)
  assert.equal(是只读(环), true)
  assert.equal(在可写根内('E:\\随便\\a.txt', 环), false, '只读档：任何写都算越界')
  assert.equal(在可写根内('E:\\长命\\工作篮\\a.txt', 环), false, '连地盘里也不许写')
})

test('只读档：守门把写拦下来（没人应答 = 拒），读照旧放行', async () => {
  const 环 = new 环境()
  设可写根(['E:\\长命\\工作篮'], 环)
  设只读(true, 环)
  const 守 = 做守门({ 地盘: 'E:\\长命\\工作篮', 允许根: 'E:\\长命', 环境: 环 })
  const 判 = await 守('write_file', { path: 'E:\\长命\\工作篮\\a.txt', content: 'x' })
  assert.equal(typeof 判, 'string', '只读档下写被拦（回的是理由，不是 true）')
  assert.ok(String(判).includes('被拦住了'), '话里说清被拦：' + 判)
  assert.equal(await 守('read_file', { path: 'E:\\长命\\工作篮\\a.txt' }), true, '读照旧放行')
})
