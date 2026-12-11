// 错误原因的回归测试（2026-12-11）
// 测的是「一条错误里能挖出多少真话」：Node 把底层原因放在 cause 里一层层套着，
// 以前这些层全扔了，只剩一句 fetch failed。现在要求挖到三层以内，挖不到就老实说空。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 取原因 } from '../核心/日志.js'

function 造错(话, 码) {
  const e = new Error(话)
  if (码 !== undefined) e.code = 码
  return e
}

test('取原因：把 cause 那一层挖出来，带错误码', () => {
  const 里 = 造错('connect ECONNREFUSED 127.0.0.1:443', 'ECONNREFUSED')
  const 外 = new Error('fetch failed', { cause: 里 })
  const 因 = 取原因(外)
  assert.ok(因.includes('ECONNREFUSED'), '没挖到错误码：' + 因)
  assert.ok(因.includes('127.0.0.1'), '没挖到地址：' + 因)
})

test('取原因：套两层也能串起来', () => {
  const 最里 = 造错('getaddrinfo ENOTFOUND api.deepseek.com', 'ENOTFOUND')
  const 中 = new Error('DNS 解析失败', { cause: 最里 })
  const 外 = new Error('fetch failed', { cause: 中 })
  const 因 = 取原因(外)
  assert.ok(因.includes('DNS 解析失败'))
  assert.ok(因.includes('ENOTFOUND'))
  assert.ok(因.indexOf('DNS 解析失败') < 因.indexOf('ENOTFOUND'), '顺序该是从外往里')
})

test('取原因：没有 cause 就返回空串，不编造', () => {
  assert.equal(取原因(new Error('一句普通错误')), '')
  assert.equal(取原因(null), '')
  assert.equal(取原因(undefined), '')
  assert.equal(取原因('不是错误对象'), '')
})

test('取原因：cause 自己绕自己也不会死循环', () => {
  const a = new Error('甲')
  a.cause = a
  assert.equal(typeof 取原因(a), 'string')
})
