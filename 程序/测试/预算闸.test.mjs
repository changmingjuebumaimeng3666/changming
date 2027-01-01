// 预算闸（2027-01-01）
//
// 验的是闸本身：没超放行、超了抛错、错认得出来。
// 「超了以后模型一次都不调」在端到端那边验（端到端-预算闸.test.mjs）。

import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 守闸, 看闸, 是超预算, 超预算错 } from '../核心/预算闸.js'

function 今天() {
  const d = new Date()
  const p = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** 起一个临时家，并往今天的花费账里塞一笔。 */
function 临时家(元 = 0) {
  const 根 = mkdtempSync(join(tmpdir(), '预算闸-'))
  const 目 = join(根, '自留地', '日志')
  mkdirSync(目, { recursive: true })
  if (元 > 0) {
    writeFileSync(join(目, `花费-${今天()}.jsonl`), JSON.stringify({ 时: Date.now(), 元 }) + '\n', 'utf8')
  }
  return 根
}

test('预算闸：没花到上限就放行，还剩多少说清楚', () => {
  const 家 = 临时家(3)
  try {
    const 闸 = 守闸(家, 8)
    assert.equal(闸.能用, true, '还没到上限，放行')
    assert.equal(闸.已花, 3, '已花是 3')
    assert.equal(闸.上限, 8, '上限是 8')
    assert.equal(闸.剩, 5, '还剩 5')
  } finally {
    try { rmSync(家, { recursive: true, force: true }) } catch { /* 删不掉就留着 */ }
  }
})

test('预算闸：花到上限就抛超预算错，错上带着已花和上限', () => {
  const 家 = 临时家(8)
  try {
    let 抛了 = null
    try {
      守闸(家, 8)
    } catch (e) {
      抛了 = e
    }
    assert.ok(抛了 !== null, '到上限就该拦下')
    assert.equal(抛了 instanceof 超预算错, true, '抛的是超预算错')
    assert.equal(抛了.超预算, true, '错上带着超预算标记（循环.js 靠它往上传）')
    assert.equal(抛了.已花, 8, '已花 8')
    assert.equal(抛了.上限, 8, '上限 8')
    assert.equal(是超预算(抛了), true, '认得出来')
    assert.ok(String(抛了.message).includes('超过'), '话里说清是超了：' + 抛了.message)
  } finally {
    try { rmSync(家, { recursive: true, force: true }) } catch { /* 删不掉就留着 */ }
  }
})

test('预算闸：花超了也一样拦下，剩 0', () => {
  const 家 = 临时家(99)
  try {
    assert.throws(() => 守闸(家, 8), (e) => 是超预算(e) === true)
    const 闸 = 看闸(家, 8)
    assert.equal(闸.能用, false, '不能用了')
    assert.equal(闸.剩, 0, '剩 0')
    assert.equal(闸.已花, 99, '已花 99')
  } finally {
    try { rmSync(家, { recursive: true, force: true }) } catch { /* 删不掉就留着 */ }
  }
})

test('预算闸：看闸只看不拦，是超预算只认自己那条错', () => {
  const 家 = 临时家(99)
  try {
    assert.doesNotThrow(() => 看闸(家, 8), '看闸不抛')
    assert.equal(是超预算(new Error('别的错')), false, '别的错不是超预算')
    assert.equal(是超预算(null), false, '空也不是')
    assert.equal(是超预算({ 名字: '超预算' }), true, '名字对上也认')
  } finally {
    try { rmSync(家, { recursive: true, force: true }) } catch { /* 删不掉就留着 */ }
  }
})
