// 运行号（2027-01-01 修）：一批任务每条一个宿主，运行号不能撞名。
//
// 病根：运行号以前是「日期-时分秒-序号」，而序号在每个宿主进程里都从 01 开始。
// 排队的规矩是「一条任务一个会话、一份运行记录」，也就是每条起一个宿主——
// 两个宿主在同一秒里收工，就写出同一个文件名，后写的把前写的盖掉：
// 三条任务的记录只剩两份。CI 上跑得快，真撞过（0022fbe 那次 CI 就红在这条断言上）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造运行号, 写运行记录 } from '../../小宿主/宿主/运行记录.js'

test('同一秒里的两个号不能一样（毫秒不同就是两个号）', () => {
  const 甲 = 造运行号({ 时刻: new Date('2027-01-01T06:37:00.100Z'), 序号: 1 })
  const 乙 = 造运行号({ 时刻: new Date('2027-01-01T06:37:00.200Z'), 序号: 1 })
  assert.notEqual(甲, 乙, '两个宿主在同一秒收工，号必须不同：' + 甲 + ' / ' + 乙)
  assert.ok(甲.startsWith('run-'), '运行号还是那个形状：' + 甲)
})

test('同一毫秒里靠序号分开', () => {
  const 时刻 = new Date('2027-01-01T06:37:00.100Z')
  assert.notEqual(造运行号({ 时刻, 序号: 1 }), 造运行号({ 时刻, 序号: 2 }))
})

test('撞名不覆盖：两份都在，后一个的运行号也跟着改（按号还查得到）', () => {
  const 家根 = mkdtempSync(join(tmpdir(), '运行号-'))
  try {
    const 甲 = { 运行号: 'run-同一个', 家根 }
    const 乙 = { 运行号: 'run-同一个', 家根 }
    assert.equal(写运行记录(甲), true)
    assert.equal(写运行记录(乙), true)
    const 们 = readdirSync(join(家根, '自留地', '日志', '运行')).filter((n) => n.endsWith('.json'))
    assert.equal(们.length, 2, '两份记录都得在，不能互相盖：' + 们.join('、'))
    assert.notEqual(乙.运行号, 甲.运行号, '撞名的那个号要改')
    assert.ok(乙.运行号.startsWith('run-同一个-'), '改完还是认得出：' + 乙.运行号)
  } finally {
    rmSync(家根, { recursive: true, force: true })
  }
})
