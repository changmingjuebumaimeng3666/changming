// 命令行档位测试（2026-12-13，M4 沙箱收尾）
//
// 规矩：设施不在可以降级，但降级必须说清楚；机制坏了不行。
// 全部在临时目录里跑，真工作区一个都不碰。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { 查命令行档, 命令行档们, 档位说明 } from '../核心/命令行档.js'
import { 记命令行档, 看命令行档 } from '../核心/工作台.js'

test('沙箱被人关了：判无隔离，但说清这不是故障', () => {
  const 果 = 查命令行档({ 沙: { 开: false, 执行器: '' } })
  assert.equal(果.档, '无隔离')
  assert.match(果.原因, /沙箱开=false/)
  assert.match(果.原因, /不是故障/)
  assert.deepEqual(果.缺口们, [], '人自己关的不算缺口')
})

test('执行器不在：判无隔离，缺口说清是执行器没了', () => {
  const 果 = 查命令行档({ 沙: { 开: true, 执行器: 'E:\\根本没有这个.exe' } })
  assert.equal(果.档, '无隔离')
  assert.match(果.原因, /执行器不在/)
  assert.deepEqual(果.缺口们, ['执行器不在'])
  assert.equal(果.自检, null, '执行器都没有，自检没必要跑')
})

test('执行器在：自检过 → 沙箱档', () => {
  const 根 = mkdtempSync(join(tmpdir(), '长命-命令行档-'))
  const 执行器 = join('E:\\长命', '程序', '插件', '启动器-沙箱.exe')
  if (!existsSync(执行器)) {
    rmSync(根, { recursive: true, force: true })
    return   // 这台机器没编出执行器，跳过（不编就不该有执行器可测）
  }
  const 果 = 查命令行档({ 沙: { 开: true, 执行器 }, 地盘: 根 })
  assert.equal(果.档, '沙箱', '自检过了就该是沙箱档：' + 果.原因)
  assert.equal(果.缺口们.length, 0)
  rmSync(根, { recursive: true, force: true })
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
