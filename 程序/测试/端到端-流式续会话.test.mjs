// 端到端：流式（--流式）与续会话（--续）（2027-01-01）
//
// 验的是真程序：跑一轮.mjs --家 起隔离实例（无头），
//   一、--流式 → stdout 是 NDJSON：事件一行一行，最后一行是固定结构的结果（自带 --json 语义、能过 schema）；
//   二、--续 <会话号> → 在同一个家里接着那本账跑：旧账回放进了模型上下文，新话记进同一本账；
//   三、续不上（家里没这本账）→ 退出码 5，说清续不上；
//   四、--续 不给 --家 → 退出码 5（续的是那个家里面的会话）。

import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { copyFileSync, existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造假模型, 长命根, 用宿主 } from './端到端-公共.mjs'

const 跑一轮工具 = join(长命根, '程序', '工具', '跑一轮.mjs')

async function 起假模型(剧本) {
  const 假 = 造假模型(剧本)
  await new Promise((做) => 假.server.listen(0, '127.0.0.1', 做))
  const 端口 = 假.server.address().port
  return {
    环境: { DEEPSEEK_BASE_URL: `http://127.0.0.1:${端口}/v1`, DEEPSEEK_API_KEY: 'test-key-not-real' },
    请求们: 假.请求们,
    关: async () => { await new Promise((做) => 假.server.close(() => 做())) },
  }
}

function 跑程序(参数, 死线毫秒 = 240000, 额外环境 = {}) {
  return new Promise((决) => {
    const 子 = spawn(process.execPath, [跑一轮工具, ...参数], { encoding: 'utf8', env: { ...process.env, ...额外环境 } })
    let 标准输出 = ''
    let 标准错误 = ''
    子.stdout.on('data', (块) => { 标准输出 += String(块) })
    子.stderr.on('data', (块) => { 标准错误 += String(块) })
    const 钟 = setTimeout(() => {
      try { 子.kill('SIGKILL') } catch { /* 已经退了 */ }
      决({ 码: null, 标准输出, 标准错误, 超时: true })
    }, 死线毫秒)
    子.on('close', (码) => { clearTimeout(钟); 决({ 码, 标准输出, 标准错误, 超时: false }) })
  })
}

test('端到端：--流式 → stdout 是 NDJSON（事件行 + 最后一行结果），且过内置 schema', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '流式-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '流式-钱包-'))
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(['--任务', '说句话', '--家', 家, '--钱包', 钱包, '--流式', '--output-schema'], 240000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '退出码 0（schema 也过得去）：\n' + 出.标准错误.slice(-600))
    const 行们 = String(出.标准输出).split('\n').map((x) => x.trim()).filter((x) => x !== '')
    assert.ok(行们.length >= 2, '至少一条事件 + 一行结果：\n' + 出.标准输出.slice(0, 400))
    const 解们 = 行们.map((行) => JSON.parse(行))
    const 结果 = 解们[解们.length - 1]
    assert.equal(结果.版本, 1, '最后一行是固定结构的结果')
    assert.equal(结果.工具, '跑一轮')
    assert.equal(结果.状态, '完成')
    assert.equal(结果.退出码, 0)
    assert.equal(typeof 结果.kind, 'undefined', '结果那行不是事件（没有 kind）')
    const 事件们 = 解们.slice(0, -1)
    assert.ok(事件们.every((件) => typeof 件.kind === 'string'), '前面每行都是事件（带 kind）')
    const 正文 = 事件们.filter((件) => 件.kind === 'text').map((件) => String(件.delta ?? '')).join('')
    assert.ok(正文.includes('干完了'), '事件里能看见正文增量：' + 正文.slice(0, 200))
    assert.ok(String(结果.答复).includes('干完了'), '结果里也有答复')
    assert.ok(!String(出.标准输出).includes('【完成】'), 'stdout 没有人话行（全是 JSON）')
  } finally {
    await 假.关()
  }
})

test('端到端：--流式 连常驻宿主也是 NDJSON（事件行 + 最后一行结果）', async () => {
  const 钱包 = mkdtempSync(join(tmpdir(), '流式宿主-钱包-'))
  await 用宿主([{ 正文: '宿主那边也流。' }], async (宿主) => {
    const 出 = await 跑程序(['--任务', '说句话', '--端口', String(宿主.端口), '--流式'], 120000)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '退出码 0：\n' + 出.标准错误.slice(-600))
    const 行们 = String(出.标准输出).split('\n').map((x) => x.trim()).filter((x) => x !== '')
    assert.ok(行们.length >= 2, '至少一条事件 + 一行结果：\n' + 出.标准输出.slice(0, 400))
    const 解们 = 行们.map((行) => JSON.parse(行))
    const 结果 = 解们[解们.length - 1]
    assert.equal(结果.版本, 1)
    assert.equal(结果.工具, '跑一轮')
    assert.equal(结果.状态, '完成')
    assert.ok(String(结果.答复).includes('宿主那边也流'), '结果里带答复')
    const 事件们 = 解们.slice(0, -1)
    assert.ok(事件们.every((件) => typeof 件.kind === 'string'), '前面每行都是带 kind 的事件')
    const 正文 = 事件们.filter((件) => 件.kind === 'text').map((件) => String(件.delta ?? '')).join('')
    assert.ok(正文.includes('宿主那边也流'), '事件里能看见正文增量')
  }, { 环境: { DSH_WALLET_ROOT: 钱包 } })
})

test('端到端：--续 <会话号> 接着那本账跑，旧话进上下文、新话进同一本账', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '续会话-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '续会话-钱包-'))
  const 假 = await 起假模型([{ 正文: '第一次答复。' }, { 正文: '第二次答复。' }])
  try {
    // 第一轮：默认会话（kernel-<日期>），拿它的账本当「旧会话」。
    const 一 = await 跑程序(['--任务', '第一句暗号', '--家', 家, '--钱包', 钱包, '--json'], 240000, 假.环境)
    assert.equal(一.超时, false, '第一轮跑完了：\n' + 一.标准错误.slice(-600))
    assert.equal(一.码, 0, '第一轮退出码 0：\n' + 一.标准错误.slice(-600))
    const 体一 = JSON.parse(String(一.标准输出))
    assert.ok(String(体一.会话号) !== '', '结果里带会话号')
    const 原账 = join(家, 'sessions', String(体一.会话号) + '.jsonl')
    assert.ok(existsSync(原账), '账本落在临时家里：' + 原账)
    const 旧账 = join(家, 'sessions', 'old-session-1.jsonl')
    copyFileSync(原账, 旧账)

    // 第二轮：--续 旧号 → 接着 old-session-1 那本账。
    const 二 = await 跑程序(['--任务', '第二句暗号', '--家', 家, '--钱包', 钱包, '--续', 'old-session-1', '--json'], 240000, 假.环境)
    assert.equal(二.超时, false, '第二轮跑完了：\n' + 二.标准错误.slice(-600))
    assert.equal(二.码, 0, '第二轮退出码 0：\n' + 二.标准错误.slice(-600))
    const 体二 = JSON.parse(String(二.标准输出))
    assert.equal(体二.会话号, 'old-session-1', '续的就是那个号')
    assert.match(String(二.标准错误), /续会话：old-session-1/, 'stderr 说了续的是哪本账')
    // 旧账回放进上下文：第二轮发给模型的请求里能找到第一句。
    const 第二问 = 假.请求们[假.请求们.length - 1]
    const 问文 = JSON.stringify(第二问?.消息 ?? 第二问?.体 ?? '')
    assert.ok(问文.includes('第一句暗号'), '旧会话的历史进了模型请求')
    assert.ok(问文.includes('第二句暗号'), '这一轮的话也进了模型请求')
    // 新话记进同一本账，没另开一本。
    const 账文 = readFileSync(旧账, 'utf8')
    assert.ok(账文.includes('第一句暗号'), '旧账本来就有第一句')
    assert.ok(账文.includes('第二句暗号'), '第二句也写进了同一本账')
  } finally {
    await 假.关()
  }
})

test('端到端：--续 续不上（家里没这本账）→ 退出码 5，说清续不上', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '续不上-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '续不上-钱包-'))
  const 出 = await 跑程序(['--任务', '说句话', '--家', 家, '--钱包', 钱包, '--续', 'ghost-9'])
  assert.equal(出.超时, false)
  assert.equal(出.码, 5, '续不上是起不来 5：\n' + 出.标准错误.slice(-400))
  assert.match(String(出.标准错误), /续不上/)
  assert.match(String(出.标准错误), /ghost-9\.jsonl/)
})

test('端到端：--续 不配 --家 → 退出码 5（续的是那个家里面的会话）', async () => {
  const 出 = await 跑程序(['--任务', '说句话', '--续', 'old-1'])
  assert.equal(出.码, 5)
  assert.match(String(出.标准错误), /要跟 --家 一起用/)
})
