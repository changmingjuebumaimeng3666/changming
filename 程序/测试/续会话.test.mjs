// 续会话（2027-01-01）——认路部分：号怎么规范、文件在哪儿、在不在。
//
// 这里只验纯逻辑与找文件；真起进程「接着上次那本账跑」由端到端-流式续会话.test.mjs 管。

import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 规范会话号, 找旧会话, 讲续不上 } from '../核心/续会话.js'

test('规范会话号：跟宿主同一口径（脏字符换 -、最多 80 字、空就是空）', () => {
  assert.equal(规范会话号('  kernel-2027-01-01  '), 'kernel-2027-01-01')
  assert.equal(规范会话号('a b/c:d'), 'a-b-c-d')
  assert.equal(规范会话号('老会话'), '---', '非 ASCII 也照宿主的洗法换掉')
  assert.equal(规范会话号('x'.repeat(100)).length, 80)
  assert.equal(规范会话号(''), '')
  assert.equal(规范会话号(undefined), '')
})

test('找旧会话：家里有 sessions\\<号>.jsonl 才叫在', () => {
  const 家 = mkdtempSync(join(tmpdir(), '续会话-'))
  mkdirSync(join(家, 'sessions'), { recursive: true })
  writeFileSync(join(家, 'sessions', 'old-1.jsonl'), '{"type":"x"}\n', 'utf8')
  const 有 = 找旧会话(家, 'old-1')
  assert.equal(有.号, 'old-1')
  assert.equal(有.在, true)
  assert.equal(有.文件, join(家, 'sessions', 'old-1.jsonl'))
  const 没 = 找旧会话(家, 'nope-1')
  assert.equal(没.在, false)
  assert.equal(没.文件, join(家, 'sessions', 'nope-1.jsonl'))
})

test('找旧会话：号里有脏字符，按洗过的找（找不着就是续不上，别开新账）', () => {
  const 家 = mkdtempSync(join(tmpdir(), '续会话-'))
  mkdirSync(join(家, 'sessions'), { recursive: true })
  writeFileSync(join(家, 'sessions', 'a-b.jsonl'), '', 'utf8')
  const 找 = 找旧会话(家, 'a/b')
  assert.equal(找.号, 'a-b')
  assert.equal(找.在, true, '按洗过的号找着了')
  const 空 = 找旧会话(家, '   ')
  assert.equal(空.在, false)
  assert.match(讲续不上(家, '   '), /没给会话号/)
})

test('讲续不上：把找的那个文件路径说出来', () => {
  const 家 = mkdtempSync(join(tmpdir(), '续会话-'))
  mkdirSync(join(家, 'sessions'), { recursive: true })
  const 话 = 讲续不上(家, 'ghost-9')
  assert.match(话, /续不上/)
  assert.ok(话.includes(join(家, 'sessions', 'ghost-9.jsonl')))
})
