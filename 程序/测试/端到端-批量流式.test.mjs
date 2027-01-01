// 端到端：批量也流式（2027-01-01）
//
// 验的是真程序：排队.mjs --流式、一条龙.mjs --流式。
// 流式的口径跟跑一轮一样：stdout 是 NDJSON——
//   每条任务的事件一行（带 序 / 任务 / 会话号，事件本身还有 kind）；
//   最后一行是汇总（跟 --json 那份同一个结构，只是单行）。
//
// 这一条是「批量也能被机器实时看着跑」的验收。

import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造假模型, 长命根 } from './端到端-公共.mjs'

const 排队工具 = join(长命根, '程序', '工具', '排队.mjs')
const 一条龙工具 = join(长命根, '程序', '工具', '一条龙.mjs')

async function 起假模型(剧本) {
  const 假 = 造假模型(剧本)
  await new Promise((做) => 假.server.listen(0, '127.0.0.1', 做))
  const 端口 = 假.server.address().port
  return {
    环境: { DEEPSEEK_BASE_URL: `http://127.0.0.1:${端口}/v1`, DEEPSEEK_API_KEY: 'test-key-not-real' },
    关: async () => { await new Promise((做) => 假.server.close(() => 做())) },
  }
}

function 跑程序(工具, 参数, 死线毫秒 = 300000, 额外环境 = {}) {
  return new Promise((决) => {
    const 子 = spawn(process.execPath, [工具, ...参数], { encoding: 'utf8', env: { ...process.env, ...额外环境 } })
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

/** NDJSON 拆行：每行都得是 JSON。 */
function 拆行(文) {
  return String(文 ?? '').split('\n').map((x) => x.trim()).filter((x) => x !== '').map((行) => JSON.parse(行))
}

test('端到端：排队 --流式 → 每条任务的事件一行（带 序/任务/会话号），最后一行是汇总', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '排队流式-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '排队流式-钱包-'))
  const 假 = await 起假模型([{ 正文: '第一件干完了。' }, { 正文: '第二件干完了。' }])
  try {
    const 出 = await 跑程序(排队工具, ['--任务', '第一件', '--任务', '第二件', '--家', 家, '--钱包', 钱包, '--流式'], 300000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '两条都成：\n' + 出.标准错误.slice(-600))
    const 解们 = 拆行(出.标准输出)
    assert.ok(解们.length >= 3, '至少两条事件 + 一行汇总：\n' + 出.标准输出.slice(0, 400))
    const 汇总 = 解们[解们.length - 1]
    assert.equal(汇总.工具, '排队')
    assert.equal(汇总.总, 2)
    assert.equal(汇总.成, 2)
    assert.equal(汇总.败, 0)
    assert.equal(汇总.任务们.length, 2)
    assert.equal(汇总.任务们[0].序, 1)
    assert.equal(汇总.任务们[1].序, 2)
    const 事件们 = 解们.slice(0, -1)
    assert.ok(事件们.every((件) => typeof 件.kind === 'string'), '前面每行都是带 kind 的事件')
    const 一 = 事件们.filter((件) => 件.序 === 1)
    const 二 = 事件们.filter((件) => 件.序 === 2)
    assert.ok(一.length > 0, '第一条任务有事件')
    assert.ok(二.length > 0, '第二条任务也有事件')
    assert.equal(一[0].任务, '第一件', '事件标着是哪条任务')
    assert.equal(二[0].任务, '第二件')
    assert.ok(String(一[0].会话号 ?? '') !== '', '事件标着会话号')
    const 正文 = 一.filter((件) => 件.kind === 'text').map((件) => String(件.delta ?? '')).join('')
    assert.ok(正文.includes('第一件干完了'), '第一条的正文增量看得见')
  } finally {
    await 假.关()
  }
})

test('端到端：一条龙 --流式 → 事件行 + 最后一行汇总（同一份配置）', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '一条龙流式-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '一条龙流式-钱包-'))
  const 配置 = join(家, '一条龙.json')
  writeFileSync(配置, JSON.stringify({
    名: '流式一条龙',
    任务们: [{ 任务: '甲' }, { 任务: '乙' }],
    家,
    钱包,
    流式: true,
  }, null, 2), 'utf8')
  const 假 = await 起假模型([{ 正文: '甲好了。' }, { 正文: '乙好了。' }])
  try {
    const 出 = await 跑程序(一条龙工具, ['--配置', 配置], 300000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '两条都成：\n' + 出.标准错误.slice(-600))
    const 解们 = 拆行(出.标准输出)
    const 汇总 = 解们[解们.length - 1]
    assert.equal(汇总.总, 2)
    assert.equal(汇总.成, 2)
    assert.equal(汇总.任务们.length, 2)
    const 事件们 = 解们.slice(0, -1)
    assert.ok(事件们.length > 0, '有事件行')
    assert.ok(事件们.every((件) => typeof 件.kind === 'string' && typeof 件.序 === 'number'), '事件带 kind 与 序')
    assert.ok(事件们.some((件) => 件.任务 === '甲'), '标着是哪条任务')
  } finally {
    await 假.关()
  }
})

test('端到端：排队 --流式，有一条没成 → 退出码 8，汇总里败 1', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '排队流式败-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '排队流式败-钱包-'))
  // 第二条模型直接报错 → 那一条没成。
  const 假 = await 起假模型([{ 正文: '第一条好了。' }, { 状态: 500 }])
  try {
    const 出 = await 跑程序(排队工具, ['--任务', '第一条', '--任务', '第二条', '--家', 家, '--钱包', 钱包, '--流式'], 300000, 假.环境)
    assert.equal(出.码, 8, '批量有失败是 8：\n' + 出.标准错误.slice(-600))
    const 解们 = 拆行(出.标准输出)
    const 汇总 = 解们[解们.length - 1]
    assert.equal(汇总.总, 2)
    assert.equal(汇总.成, 1)
    assert.equal(汇总.败, 1)
    assert.equal(汇总.退出码, 8)
    assert.equal(汇总.任务们[1].退出码, 6, '没成那条自己是内部错 6')
  } finally {
    await 假.关()
  }
})
