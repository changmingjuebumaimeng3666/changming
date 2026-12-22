// 位置段（2026-12-22）
// 锁：这一段每轮都注入，是给模型的路径规矩，不能写死盘符。
// 原来写着「路径都用 E 盘这一套」「D 盘的 deepseek工作区」——
// 换个盘装，模型就会以为路径该是 E 盘，会拒绝写别的地方。
import test from 'node:test'
import assert from 'node:assert/strict'

import { 位置段 } from '../核心/画像.js'

const 选项 = {
  宿主根: 'D:\\装\\程序',
  家根: 'D:\\装\\家\\记忆',
  archiveRoot: 'D:\\装\\家\\记忆\\茅房',
  自留地: 'D:\\装\\家\\自留地',
  人格目录: 'D:\\装\\家\\记忆\\人格',
  地盘: 'D:\\装\\工作篮',
  允许根: 'D:\\装',
  可写根: ['D:\\装\\工作篮'],
}

test('位置段里不许出现写死的盘符和旧目录', () => {
  const 文 = 位置段(选项)
  for (const 词 of ['E 盘', 'D 盘', 'deepseek', '家当目录']) {
    assert.ok(!文.includes(词), `位置段里不该出现「${词}」`)
  }
})

test('除了照抄的路径值，正文里不许有裸盘符', () => {
  const 去掉值 = 位置段(选项).replace(/`[^`]*`/g, '``')
  assert.ok(!/[A-Za-z]:\\/.test(去掉值), '正文里不该有写死的盘符路径')
  assert.ok(!/[A-Za-z]:/.test(去掉值), '正文里不该提「X 盘」这种说法')
})

test('路径照实写出来：地盘、家、允许根都在', () => {
  const 文 = 位置段(选项)
  assert.ok(文.includes('D:\\装\\工作篮'), '地盘没写进去')
  assert.ok(文.includes('D:\\装\\家\\记忆'), '家根没写进去')
  assert.ok(文.includes('D:\\装\\家\\记忆\\茅房'), '茅房没写进去')
})

test('没传家根也不崩，也不吐 undefined', () => {
  const 文 = 位置段({})
  assert.ok(文.includes('【我在哪】'))
  assert.ok(!文.includes('undefined'), '空选项不该吐 undefined')
})
