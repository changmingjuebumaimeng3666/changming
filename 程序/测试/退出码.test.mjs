// 退出码（2027-01-01）
//
// 一张表，三层共用。守住三条规矩：
//   1. 名字是唯一真值，数字只是编号；
//   2. 0 永远是「完成」，非零永远是「没成」；
//   3. 没登记的名字按内部错算（fail-closed）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 码, 说明, 认, 名, 讲, 表 } from '../核心/退出码.js'

test('0 是完成，非零都不是完成', () => {
  assert.equal(码.完成, 0, '完成必须是 0')
  for (const [名字, 数字] of Object.entries(码)) {
    if (名字 === '完成') continue
    assert.notEqual(数字, 0, 名字 + ' 不能是 0')
  }
})

test('码不重号', () => {
  const 值们 = Object.values(码)
  assert.equal(new Set(值们).size, 值们.length, '两个名字不能撞同一个号')
})

test('名字 → 码 → 名字，来回不变', () => {
  for (const 名字 of Object.keys(码)) {
    assert.equal(名(认(名字)), 名字, 名字 + ' 转不回来')
  }
})

test('没登记的名字按内部错算（fail-closed）', () => {
  assert.equal(认('没这回事'), 码.内部错)
  assert.equal(认(''), 码.内部错)
  assert.equal(认(null), 码.内部错)
})

test('每个码都有一句说明', () => {
  for (const 数字 of Object.values(码)) {
    assert.ok(String(讲(数字) ?? '').length > 0, '码 ' + 数字 + ' 没有说明')
  }
})

test('给外部看的那张表：名字、码、说明三样齐全', () => {
  const 表们 = 表()
  assert.equal(表们.length, Object.keys(码).length)
  for (const 件 of 表们) {
    assert.equal(typeof 件.名字, 'string')
    assert.equal(typeof 件.码, 'number')
    assert.equal(typeof 件.说明, 'string')
  }
})
