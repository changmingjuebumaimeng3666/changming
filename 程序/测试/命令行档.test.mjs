// 命令行档位测试（2026-12-13，M4 沙箱收尾）
//
// 规矩：设施不在可以降级，但降级必须说清楚；机制坏了不行。
// 自检跑在独立进程里（核心/命令行档.js）——宿主里同步跑会把事件循环堵死。
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { 查命令行档, 跑自检进程, 读自检, 命令行档们, 档位说明 } from '../核心/命令行档.js'
import { 记命令行档, 看命令行档 } from '../核心/工作台.js'

const 执行器 = join('E:\\长命', '程序', '插件', '启动器-沙箱.exe')

test('沙箱被人关了：判无隔离，但说清这不是故障', async () => {
  const 果 = await 查命令行档({ 沙: { 开: false, 执行器: '' } })
  assert.equal(果.档, '无隔离')
  assert.match(果.原因, /沙箱开=false/)
  assert.match(果.原因, /不是故障/)
  assert.deepEqual(果.缺口们, [], '人自己关的不算缺口')
})

test('执行器不在：判无隔离，缺口说清是执行器没了', async () => {
  const 果 = await 查命令行档({ 沙: { 开: true, 执行器: 'E:\\根本没有这个.exe' } })
  assert.equal(果.档, '无隔离')
  assert.match(果.原因, /执行器不在/)
  assert.deepEqual(果.缺口们, ['执行器不在'])
  assert.equal(果.自检, null, '执行器都没有，自检没必要跑')
})

test('执行器在且自检过：沙箱档', async () => {
  if (!existsSync(执行器)) return   // 这台机器没编出执行器，跳过
  // 先真跑一次自检（独立进程），让它把结论落盘。
  const 果 = await 跑自检进程({ 执行器 })
  assert.equal(果.好, true, '自检没过：' + 果.说明)
  assert.equal(读自检({ 执行器 })?.好, true, '结论该落盘，宿主只读它')
  const 档 = await 查命令行档({ 沙: { 开: true, 执行器 } })
  assert.equal(档.档, '沙箱')
  assert.equal(档.缺口们.length, 0)
})

test('自检跑在独立进程里，不占着宿主', () => {
  // 这个测试本身要能跑完，就说明自检没有把宿主堵死。
  assert.equal(typeof 跑自检进程({ 执行器 }).then, 'function')
})

test('档位就两个，说的都写清楚', () => {
  assert.deepEqual(命令行档们, ['沙箱', '无隔离'])
  for (const 档 of 命令行档们) {
    assert.equal(typeof 档位说明[档], 'string')
    assert.notEqual(档位说明[档], '')
  }
})

test('工作台记档位：降级要留痕，界面才看得见', () => {
  记命令行档('无隔离', '沙箱执行器不在：xxx')
  const 看 = 看命令行档()
  assert.equal(看.档, '无隔离')
  assert.match(看.原因, /执行器不在/)
  assert.notEqual(看.于, null, '要记下什么时候降的')
})
