// 配置损坏（2026-12-15）
// 锁：配置 JSON 坏掉时，读配置必须保留原文件并报错，不能拿样板覆盖。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { 造配置 } from '../核心/配置.js'

test('配置 JSON 坏了时保留原文件并抛错', () => {
  const d = mkdtempSync(join(tmpdir(), '长命-配置坏-'))
  try {
    writeFileSync(join(d, '配置.example.json'), JSON.stringify({ 名字: '样板' }), 'utf8')
    const 坏 = '{ 这不是 JSON'
    writeFileSync(join(d, '配置.json'), 坏, 'utf8')
    const { 读配置 } = 造配置(d)
    assert.throws(() => 读配置(), /解析失败/)
    assert.equal(readFileSync(join(d, '配置.json'), 'utf8'), 坏, '坏配置必须原样保留')
  } finally {
    rmSync(d, { recursive: true, force: true })
  }
})
