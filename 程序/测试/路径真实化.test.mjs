// 路径真实化（2026-12-15）
// 锁：允许根里放一个指向外面的 junction，文件工具不能跟着它读出/改到根外。
// 只在系统临时目录里造夹具，不碰真家、真实项目文件。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, symlinkSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { 设允许根 } from '../核心/工具.js'
import { 注册 } from '../核心/工具定义/工具-文件.js'

test('允许根里的 junction 不能逃出去读或改根外文件', () => {
  const 根 = mkdtempSync(join(tmpdir(), '长命-路径-'))
  try {
    const 允许 = join(根, 'allowed')
    const 外面 = join(根, 'outside')
    mkdirSync(允许)
    mkdirSync(外面)
    const 秘密 = join(外面, 'secret.txt')
    writeFileSync(秘密, 'OUTSIDE-SECRET', 'utf8')
    symlinkSync(外面, join(允许, 'link'), 'junction')
    设允许根(允许)
    const 工具 = {}
    注册({ 注册: (定义, 执行) => { 工具[定义.name] = 执行 } })

    assert.throws(
      () => 工具.read_file({ path: join(允许, 'link', 'secret.txt') }),
      /不在工作区/,
      'junction 指向根外，read_file 必须拒绝',
    )
    assert.throws(
      () => 工具.edit_file({ path: join(允许, 'link', 'secret.txt'), old_string: 'OUTSIDE-SECRET', new_string: 'CHANGED' }),
      /不在工作区/,
      'junction 指向根外，edit_file 必须拒绝',
    )
    assert.equal(readFileSync(秘密, 'utf8'), 'OUTSIDE-SECRET', '根外文件不能被改')

    // 正常文件仍要能读
    const 正常 = join(允许, 'ok.txt')
    writeFileSync(正常, 'OK', 'utf8')
    assert.equal(工具.read_file({ path: 正常 }), 'OK')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})
