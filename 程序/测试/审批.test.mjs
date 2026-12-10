// 审批服务的回归测试（2026-12-10）
// 只测四件事：四种结果、失败关闭、策略从不、超时。
import test from 'node:test'
import assert from 'node:assert/strict'
import 审批服务, { 结果, 策略 } from '../核心/审批.js'

test('策略是「从不」：直接拒，不打扰人', async () => {
  const 审 = new 审批服务()
  审.设策略(策略.从不)
  const 答 = await 审.问({ 工具: 'write_file', 路径们: ['E:\\长命\\工作篮\\x.txt'], 原因: '测试' })
  assert.equal(答, 结果.拒绝)
})

test('没有应答方：失败关闭，按无人应答', async () => {
  const 审 = new 审批服务()
  const 答 = await 审.问({ 工具: 'write_file' })
  assert.equal(答, 结果.无人应答)
})

test('老大点允许：允许这一次', async () => {
  const 审 = new 审批服务()
  审.设应答方(async () => true)
  const 答 = await 审.问({ 工具: 'write_file', 路径们: ['E:\\x.txt'] })
  assert.equal(答, 结果.允许一次)
})

test('老大点拒绝：拒绝', async () => {
  const 审 = new 审批服务()
  审.设应答方(async () => false)
  const 答 = await 审.问({ 工具: 'write_file' })
  assert.equal(答, 结果.拒绝)
})

test('老大取消：取消', async () => {
  const 审 = new 审批服务()
  审.设应答方(async () => '取消')
  const 答 = await 审.问({ 工具: 'write_file' })
  assert.equal(答, 结果.取消)
})

test('应答方说没人可问：无人应答', async () => {
  const 审 = new 审批服务()
  审.设应答方(async () => '无人应答')
  const 答 = await 审.问({ 工具: 'write_file' })
  assert.equal(答, 结果.无人应答)
})

test('超时没人点：取消', async () => {
  const 审 = new 审批服务()
  审.设超时(30) // 30 毫秒就超时
  审.设应答方(() => new Promise(() => {})) // 永远不返回
  const 答 = await 审.问({ 工具: 'write_file' })
  assert.equal(答, 结果.取消)
})

test('应答方自己出错：按无人应答，不崩', async () => {
  const 审 = new 审批服务()
  审.设应答方(async () => { throw new Error('崩了') })
  const 答 = await 审.问({ 工具: 'write_file' })
  assert.equal(答, 结果.无人应答)
})
