// 工作台越界：记账统一 + 判据统一（2026-12-25 · 审批收口第 2、3 步）
//
// 病根一（记账）：守门 60 秒内同一条路径不再弹卡（放行簿命中就回 true，不带「已批准」）；
// 工作台只认「已批准」，同一个动作再来一次又会被问一遍——第二张卡。现在也查 已放行。
//
// 病根二（判据）：地盘/额外根只是沙箱的技术边界；「写要不要问」由 可写根 说了算
// （守门就是照可写根判的）。可写根里面的写，工作台直接放宽重跑，不再弹第二道。
//
// 全在系统临时目录里做，不碰真家。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, existsSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 环境 } from '../核心/环境.js'
import { 设地盘, 干活, 设问审批 } from '../核心/工作台.js'
import { 设可写根 } from '../核心/可写根.js'
import { 记放行, 清放行 } from '../核心/守门.js'

function 造场() {
  const 根 = mkdtempSync(join(tmpdir(), '放行簿-'))
  const 地盘 = join(根, '地盘')
  const 可写区 = join(根, '可写区')
  mkdirSync(地盘, { recursive: true })
  mkdirSync(可写区, { recursive: true })
  const 目标 = join(根, '外面', '越界.txt')
  const 环 = new 环境()
  设地盘(地盘, 环)
  return { 根, 地盘, 可写区, 目标, 环 }
}

test('放行簿里有的路径：工作台不再问第二遍', async () => {
  const { 根, 地盘, 目标, 环 } = 造场()
  const 记 = { 次: 0 }
  try {
    设可写根([地盘], 环) // 目标在可写根外面 → 只可能靠放行簿过关
    设问审批(async () => { 记.次 += 1; return '允许一次' }, 环)
    记放行([目标], 60000, 环)
    const 果 = await 干活({ 做: 'write', 路径: 目标, 内容: '放行簿' }, { 环境: 环 })
    assert.equal(记.次, 0, '放行簿里已经有的，工作台不该再问')
    assert.equal(果?.错误, undefined, '不该报错：' + JSON.stringify(果))
    assert.ok(existsSync(目标), '文件没落盘')
    assert.equal(readFileSync(目标, 'utf8'), '放行簿')
  } finally {
    清放行(环)
    rmSync(根, { recursive: true, force: true })
  }
})

test('可写根里面的写：工作台直接放宽，不问第二道', async () => {
  const { 根, 地盘, 可写区, 环 } = 造场()
  const 记 = { 次: 0 }
  const 目标 = join(可写区, '可写根里.txt')
  try {
    设可写根([地盘, 可写区], 环)
    设问审批(async () => { 记.次 += 1; return '允许一次' }, 环)
    const 果 = await 干活({ 做: 'write', 路径: 目标, 内容: '判据统一' }, { 环境: 环 })
    assert.equal(记.次, 0, '可写根里面的写，守门不问，工作台也不该问')
    assert.equal(果?.错误, undefined, '不该报错：' + JSON.stringify(果))
    assert.ok(existsSync(目标), '文件没落盘')
    assert.equal(readFileSync(目标, 'utf8'), '判据统一')
  } finally {
    清放行(环)
    rmSync(根, { recursive: true, force: true })
  }
})

test('可写根外、又没批过的：工作台不弹卡，把越界交回去', async () => {
  const { 根, 地盘, 目标, 环 } = 造场()
  const 记 = { 次: 0 }
  try {
    设可写根([地盘], 环)
    设问审批(async () => { 记.次 += 1; return '允许一次' }, 环)
    const 果 = await 干活({ 做: 'write', 路径: 目标, 内容: '没批过' }, { 环境: 环 })
    assert.equal(记.次, 0, '工作台不再自己做审批；要问也轮不到它')
    assert.ok(String(果?.错误 ?? '').includes('越界'), '该把越界原样交回去：' + JSON.stringify(果))
    assert.equal(existsSync(目标), false, '没批过，不该落盘')
  } finally {
    清放行(环)
    rmSync(根, { recursive: true, force: true })
  }
})
