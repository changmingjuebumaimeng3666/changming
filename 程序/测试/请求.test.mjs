// 请求编号的回归测试（2026-12-10）
// 一轮一个唯一编号，串起日志、花费、账本。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 开一轮, 当前轮, 关一轮 } from '../核心/请求.js'

test('开一轮生成唯一编号，当前轮能读到', () => {
  关一轮()
  const id = 开一轮()
  assert.equal(当前轮(), id)
  assert.ok(String(id).startsWith('r'))
})

test('关一轮后当前轮是 null', () => {
  开一轮()
  关一轮()
  assert.equal(当前轮(), null)
})

test('开两次生成不同编号', () => {
  const a = 开一轮()
  关一轮()
  const b = 开一轮()
  关一轮()
  assert.notEqual(a, b)
})
