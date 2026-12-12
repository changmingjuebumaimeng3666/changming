// 账本库的回归测试（2026-12-10）
// 核心承诺：写进去读出来一字不差；只追加不重写；写失败要抛错、不闷声吞。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync, chmodSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 账本库 } from '../../小宿主/宿主/账本.js'
import { 原生会话 } from '../核心/会话.js'

test('存 + 灌：写进去、读出来一字不差', () => {
  const 目录 = mkdtempSync(join(tmpdir(), '账本测试-'))
  try {
    const 账 = new 账本库(目录)
    const 会 = new 原生会话('s1')
    会.append('user/message', { content: [{ type: 'text', text: '你好世界' }] })
    会.append('assistant/message', { content: [{ type: 'text', text: '在呢' }] })
    assert.equal(账.存(会), 2)
    // 回放到一个新会话
    const 会2 = new 原生会话('s2')
    assert.equal(账.灌(会2), 2)
    assert.equal(会2.allEvents().length, 2)
    const 第一 = 会2.allEvents()[0]
    assert.equal(第一.type, 'user/message')
    assert.equal(第一.data.content[0].text, '你好世界')
  } finally {
    rmSync(目录, { recursive: true, force: true })
  }
})

test('存：只追加没写的，重复存不重写', () => {
  const 目录 = mkdtempSync(join(tmpdir(), '账本测试-'))
  try {
    const 账 = new 账本库(目录)
    const 会 = new 原生会话('s1')
    会.append('user/message', { text: 'A' })
    assert.equal(账.存(会), 1)
    assert.equal(账.存(会), 0) // 没有新事件，返回 0，不重复写
    会.append('user/message', { text: 'B' })
    assert.equal(账.存(会), 1) // 只追加 B
    const 文件 = 账.当前文件()
    const 行数 = readFileSync(文件, 'utf8').trim().split('\n').length
    assert.equal(行数, 2) // 文件里只有 2 行，没重复
  } finally {
    rmSync(目录, { recursive: true, force: true })
  }
})

test('存：写失败要抛错，不闷声吞', () => {
  const 目录 = mkdtempSync(join(tmpdir(), '账本测试-'))
  try {
    const 账 = new 账本库(目录)
    const 会 = new 原生会话('s1')
    会.append('user/message', { text: 'A' })
    账.存(会)
    const 文件 = 账.当前文件()
    chmodSync(文件, 0o444) // 设只读
    try {
      会.append('user/message', { text: 'B' })
      assert.throws(() => { 账.存(会) }) // 写失败必须抛错
    } finally {
      chmodSync(文件, 0o666) // 恢复可写，否则删不掉
    }
  } finally {
    rmSync(目录, { recursive: true, force: true })
  }
})

// 回放回归（2026-12-12）：以前坏行闷声跳过、编号整体错位，
// 压缩的 replace 就找不到目标，那个会话再也压不动。
test('灌：坏行数出来喊一声，后面的编号还按账本原样落', () => {
  const 目录 = mkdtempSync(join(tmpdir(), '账本测试-坏行-'))
  try {
    writeFileSync(join(目录, '_当前.json'), JSON.stringify({ 号: 'kernel-x' }), 'utf8')
    const 行们 = [
      JSON.stringify({ seq: 1, type: 'user/message', data: { text: 'A' }, time: 1 }),
      JSON.stringify({ seq: 2, type: 'user/message', data: { text: 'B' }, time: 2 }),
      '{这一行坏了',
      JSON.stringify({ seq: 5, type: 'user/message', data: { text: 'C' }, time: 5, surfaceOp: { op: 'replace', startSeq: 1, endSeq: 2 } }),
    ]
    writeFileSync(join(目录, 'kernel-x.jsonl'), 行们.join('\n') + '\n', 'utf8')
    const 账 = new 账本库(目录)
    const 会 = new 原生会话('回放')
    assert.equal(账.灌(会), 3)
    assert.equal(账.坏行, 1)
    assert.equal(账.错位, 0)
    // 坏行后面那条还是它原来的 5 号，没被挤成 3 号
    assert.equal(会.eventAt(5)?.data?.text, 'C')
    // 表层操作照做了：1、2 被 5 换掉
    assert.deepEqual(会.surface.nodes, [5])
  } finally {
    rmSync(目录, { recursive: true, force: true })
  }
})

test('灌：表层操作对不上时，事件照样进账本，只记一笔错位', () => {
  const 目录 = mkdtempSync(join(tmpdir(), '账本测试-错位-'))
  try {
    writeFileSync(join(目录, '_当前.json'), JSON.stringify({ 号: 'kernel-y' }), 'utf8')
    const 行们 = [
      JSON.stringify({ seq: 1, type: 'user/message', data: { text: 'A' }, time: 1 }),
      JSON.stringify({ seq: 2, type: 'user/message', data: { text: 'B' }, time: 2, surfaceOp: { op: 'replace', startSeq: 9, endSeq: 10 } }),
    ]
    writeFileSync(join(目录, 'kernel-y.jsonl'), 行们.join('\n') + '\n', 'utf8')
    const 账 = new 账本库(目录)
    const 会 = new 原生会话('错位')
    assert.equal(账.灌(会), 2)
    assert.equal(账.坏行, 0)
    assert.equal(账.错位, 1)
    assert.equal(会.eventAt(2)?.data?.text, 'B', '事件没丢')
  } finally {
    rmSync(目录, { recursive: true, force: true })
  }
})

test('换：切换会话文件并写指针', () => {
  const 目录 = mkdtempSync(join(tmpdir(), '账本测试-'))
  try {
    const 账 = new 账本库(目录)
    const 会 = new 原生会话('s1')
    会.append('user/message', { text: 'A' })
    账.存(会)
    账.换('另一个号')
    assert.ok(账.当前文件().endsWith('另一个号.jsonl'))
    // 新会话文件重新计数，已写归零
    assert.equal(账.已写, 0)
  } finally {
    rmSync(目录, { recursive: true, force: true })
  }
})
