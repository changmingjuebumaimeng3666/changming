// 环境不串（2026-12-22）
// 承重墙一的验收：两个根各有一份「环境」，状态互不串。
// 以前这些状态是模块级单例——A 根把允许根指到 B 的地盘，越界判断全乱；
// 现在各读各的：安全检查、放行簿、地盘都跟着传进来的环走。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 环境 } from '../核心/环境.js'
import { 设允许根, 看允许根, 安全检查 } from '../核心/工具.js'
import { 记放行, 已放行, 清放行 } from '../核心/守门.js'
import { 设地盘, 看地盘 } from '../核心/工作台.js'

test('两个环境各读各的允许根', () => {
  const 甲 = new 环境()
  const 乙 = new 环境()
  设允许根('E:/甲', 甲)
  设允许根('E:/乙', 乙)
  assert.equal(看允许根(甲), 'E:\\甲')
  assert.equal(看允许根(乙), 'E:\\乙')
  assert.notEqual(看允许根(甲), 看允许根(乙))
})

test('安全检查跟环境走：A 的文件在 B 眼里就是越界', () => {
  const 甲根 = mkdtempSync(join(tmpdir(), '环甲-'))
  const 乙根 = mkdtempSync(join(tmpdir(), '环乙-'))
  const 文件 = join(甲根, 'x.txt')
  writeFileSync(文件, 'x', 'utf8')
  const 甲 = new 环境()
  const 乙 = new 环境()
  try {
    设允许根(甲根, 甲)
    设允许根(乙根, 乙)
    // A 自己眼里：放行，原样返回
    assert.equal(安全检查(文件, 甲), 文件)
    // B 眼里：越界，要抛，不能拿 A 的允许根当自己的
    assert.throws(() => 安全检查(文件, 乙), /不在工作区/)
  } finally {
    rmSync(甲根, { recursive: true, force: true })
    rmSync(乙根, { recursive: true, force: true })
  }
})

test('守门的放行簿各记各的', () => {
  const 甲 = new 环境()
  const 乙 = new 环境()
  const 路 = join(tmpdir(), '批过的.txt')
  try {
    记放行([路], 60000, 甲)
    assert.equal(已放行(路, 甲), true)
    assert.equal(已放行(路, 乙), false)
  } finally {
    清放行(甲)
    清放行(乙)
  }
})

test('工作台的地盘各看各的', () => {
  const 甲 = new 环境()
  const 乙 = new 环境()
  设地盘('E:/甲地盘', 甲)
  设地盘('E:/乙地盘', 乙)
  assert.equal(看地盘(甲), 'E:/甲地盘')
  assert.equal(看地盘(乙), 'E:/乙地盘')
})
