// 额外根护栏（2026-12-12）
// 沙箱启动器会把每一个额外根整棵树刷成 Low；程序树要是被刷了，启动器自己降级，
// 容器建进程就报 5，而且下一次再也起不来。所以程序目录永远不能当额外根。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 挑安全额外根, 看基础额外根, 设基础额外根 } from '../核心/工具.js'

/** 程序根：从本测试文件的位置推，不写死盘符。 */
const 程序根 = resolve(dirname(fileURLToPath(import.meta.url)), '..')

test('额外根里不许有程序目录（会被启动器刷成 Low，自毁）', () => {
  const 出 = 挑安全额外根([join(程序根, '家'), join(程序根, '插件'), 'E:\\别的地方'])
  assert.equal(出.length, 1, '程序目录的两个都被剔掉了')
  assert.ok(!出.some((p) => p.toLowerCase().includes('程序') || p.toLowerCase().includes('插件')))
  assert.ok(出.some((p) => p.toLowerCase().endsWith('别的地方')))
})

test('程序目录的子目录也不行', () => {
  assert.deepEqual(挑安全额外根([join(程序根, '核心')]), [])
})

test('不是数组就当没给', () => {
  assert.deepEqual(挑安全额外根('不是数组'), [])
  assert.deepEqual(挑安全额外根(null), [])
})

test('设基础额外根：程序目录被剔掉，其余留下', () => {
  const 外 = mkdtempSync(join(tmpdir(), '额外根-'))
  try {
    设基础额外根([外, join(程序根, '插件')])
    const 看 = 看基础额外根()
    assert.equal(看.length, 1)
    assert.ok(!看.some((p) => p.toLowerCase().includes('插件')))
    assert.ok(看.some((p) => p.toLowerCase().startsWith(外.toLowerCase())))
  } finally {
    设基础额外根([])
    rmSync(外, { recursive: true, force: true })
  }
})
