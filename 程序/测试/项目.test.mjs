// 项目库测试（2026-12-23）
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { 项目根, 造项目卡, 建项目, 列项目, 读项目卡, 记进度, 读项目简报 } from '../核心/项目库.js'

function 造临时() {
  const 基 = mkdtempSync(join(tmpdir(), '长命项目测试-'))
  const 根 = 项目根(join(基, '茅房'))
  return { 基, 根 }
}

test('造项目卡：四行模板', () => {
  const 卡 = 造项目卡('验证回路', '把验证回路做完', '全量测试绿')
  assert.match(卡, /# 验证回路/)
  assert.match(卡, /目标：把验证回路做完/)
  assert.match(卡, /验收：全量测试绿/)
  assert.match(卡, /状态：未开始/)
  assert.match(卡, /下一步：还没派活/)
})

test('建项目：建卡 + 重名拒绝', () => {
  const { 基, 根 } = 造临时()
  try {
    const 一 = 建项目(根, { 名: '前端', 目标: '做完前端', 验收: '能跑' })
    assert.ok(一.好)
    assert.match(一.好, /建好项目「前端」/)
    const 二 = 建项目(根, { 名: '前端' })
    assert.ok(二.错)
    assert.match(二.错, /已经有项目/)
  } finally { rmSync(基, { recursive: true, force: true }) }
})

test('列项目：空 + 有卡才算项目', () => {
  const { 基, 根 } = 造临时()
  try {
    assert.match(列项目(根).好, /还没有项目/)
    建项目(根, { 名: 'A' })
    建项目(根, { 名: 'B' })
    const 列 = 列项目(根).好
    assert.match(列, /A/)
    assert.match(列, /B/)
  } finally { rmSync(基, { recursive: true, force: true }) }
})

test('读项目卡：有 + 无', () => {
  const { 基, 根 } = 造临时()
  try {
    建项目(根, { 名: 'X', 目标: '目标X' })
    assert.match(读项目卡(根, 'X').好, /目标X/)
    assert.ok(读项目卡(根, '没有').错)
  } finally { rmSync(基, { recursive: true, force: true }) }
})

test('记进度：更新状态/下一步（替行不追加）+ 详细进施工记录', () => {
  const { 基, 根 } = 造临时()
  try {
    建项目(根, { 名: 'P', 目标: '目标', 验收: '验收' })
    记进度(根, { 名: 'P', 状态: '干到第 2 步', 下一步: '写测试', 详细: '今天写了项目库' })
    const 卡 = 读项目卡(根, 'P').好
    assert.match(卡, /状态：干到第 2 步/)
    assert.match(卡, /下一步：写测试/)
    // 替行不重复：旧「状态：未开始」「下一步：还没派活」被替换，不是追加两行
    assert.ok(!/状态：未开始/.test(卡))
    assert.ok(!/下一步：还没派活/.test(卡))
    // 目标验收还在
    assert.match(卡, /目标：目标/)
    assert.match(卡, /验收：验收/)
  } finally { rmSync(基, { recursive: true, force: true }) }
})

test('读项目简报：抠四行 + 项目不存在返回空串', () => {
  const { 基, 根 } = 造临时()
  try {
    建项目(根, { 名: 'Q', 目标: '目标Q', 验收: '验收Q' })
    记进度(根, { 名: 'Q', 状态: '第 3 步', 下一步: '联调' })
    const 简报 = 读项目简报(根, 'Q')
    assert.match(简报, /项目「Q」/)
    assert.match(简报, /目标：目标Q/)
    assert.match(简报, /当前：第 3 步/)
    assert.match(简报, /下一步：联调/)
    assert.equal(读项目简报(根, '没有'), '')
  } finally { rmSync(基, { recursive: true, force: true }) }
})
