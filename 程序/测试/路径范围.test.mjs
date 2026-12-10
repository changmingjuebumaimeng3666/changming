// 路径范围的回归测试（2026-12-10）
// 这是安全闸的地基：边界错了要么越界放行、要么误拦。测透大小写、尾斜杠、前缀骗术、空根。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 规范化, 在根内, 在任一根内 } from '../核心/路径范围.js'

const 根 = 'E:\\长命\\工作篮'

test('在根内：根本身算在范围内', () => {
  assert.equal(在根内('E:\\长命\\工作篮', 根), true)
})

test('在根内：根的子目录算', () => {
  assert.equal(在根内('E:\\长命\\工作篮\\子目录\\文件.txt', 根), true)
})

test('在根内：根外的不算', () => {
  assert.equal(在根内('E:\\长命\\其他', 根), false)
  assert.equal(在根内('C:\\temp', 根), false)
})

test('在根内：大小写不敏感（Windows 语义）', () => {
  assert.equal(在根内('e:\\长命\\工作篮\\x.txt', 根), true)
  assert.equal(在根内('E:\\长命\\工作篮\\X.TXT', 根), true)
})

test('在根内：末尾斜杠也认', () => {
  assert.equal(在根内('E:\\长命\\工作篮\\', 根), true)
})

test('在根内：相似名字不算（防前缀骗术）', () => {
  assert.equal(在根内('E:\\长命\\工作篮2\\x', 根), false)
  assert.equal(在根内('E:\\长命\\工作篮副本', 根), false)
})

test('在根内：空根不放行', () => {
  assert.equal(在根内('E:\\长命\\工作篮', ''), false)
  assert.equal(在根内('E:\\长命\\工作篮', null), false)
})

test('在任一根内：多个根任一命中', () => {
  const 根们 = ['E:\\长命\\工作篮', 'E:\\长命\\家']
  assert.equal(在任一根内('E:\\长命\\家\\记忆\\x.md', 根们), true)
  assert.equal(在任一根内('E:\\长命\\工作篮\\a.txt', 根们), true)
  assert.equal(在任一根内('C:\\temp', 根们), false)
})

test('在任一根内：空列表不放行', () => {
  assert.equal(在任一根内('E:\\长命\\工作篮', []), false)
  assert.equal(在任一根内('E:\\长命\\工作篮', null), false)
})

test('规范化：去尾斜杠、转小写', () => {
  const 果 = 规范化('E:\\长命\\工作篮\\')
  assert.equal(果.endsWith('\\'), false)
  assert.equal(果, 果.toLowerCase())
})

test('规范化：空串返回空', () => {
  assert.equal(规范化(''), '')
  assert.equal(规范化(null), '')
})
