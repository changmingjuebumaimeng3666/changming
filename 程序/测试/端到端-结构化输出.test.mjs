// 端到端：结构化输出（2027-01-01）
//
// 验的是真程序：跑一轮.mjs / 排队.mjs 的 stdout 是不是一份**固定结构**的 JSON，
// 以及 --output-schema 能不能真的把关（不合契约 → 退出码 6，不许装作过了）。
//
// 这一条是「外面脚本不用解析人话」的验收：
//   一、--json 出来的字段是固定那一套（版本/工具/状态/退出码/答复/…）；
//   二、--output-schema 不带路径 → 用内置那份 schema 校，过得去；
//   三、--output-schema 给一份严格的 → 合不上就 6，并说清差在哪儿；
//   四、排队那份汇总也是一个固定结构，每条任务跟跑一轮同形。

import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造假模型, 长命根 } from './端到端-公共.mjs'

const 跑一轮工具 = join(长命根, '程序', '工具', '跑一轮.mjs')
const 排队工具 = join(长命根, '程序', '工具', '排队.mjs')

async function 起假模型(剧本) {
  const 假 = 造假模型(剧本)
  await new Promise((做) => 假.server.listen(0, '127.0.0.1', 做))
  const 端口 = 假.server.address().port
  return {
    环境: { DEEPSEEK_BASE_URL: `http://127.0.0.1:${端口}/v1`, DEEPSEEK_API_KEY: 'test-key-not-real' },
    关: async () => { await new Promise((做) => 假.server.close(() => 做())) },
  }
}

function 跑程序(工具, 参数, 死线毫秒 = 240000, 额外环境 = {}) {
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

test('端到端：跑一轮 --json 出来的是固定结构（字段齐、类型对）', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '结构-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '结构-钱包-'))
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(跑一轮工具, ['--任务', '说句话', '--家', 家, '--钱包', 钱包, '--json'], 240000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '退出码 0：\n' + 出.标准错误.slice(-600))
    const 体 = JSON.parse(String(出.标准输出))
    assert.equal(体.版本, 1, '结构有版本号')
    assert.equal(体.工具, '跑一轮')
    assert.equal(体.任务, '说句话')
    assert.equal(体.状态, '完成')
    assert.equal(体.退出码, 0)
    assert.ok(String(体.答复).includes('干完了'), '答复在')
    assert.equal(typeof 体.产物, 'object')
    assert.ok(Array.isArray(体.产物), '产物是数组')
    assert.equal(体.验收, null, '没判据时验收是 null')
    assert.equal(typeof 体.花费.本次, 'number')
    assert.equal(typeof 体.花费.今日, 'number')
    assert.equal(typeof 体.耗时秒, 'number')
    assert.equal(typeof 体.运行号, 'string')
    assert.equal(typeof 体.会话号, 'string')
  } finally {
    await 假.关()
  }
})

test('端到端：--output-schema 用内置那份，过得去（结构跟契约自洽）', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '结构-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '结构-钱包-'))
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(跑一轮工具, ['--任务', '说句话', '--家', 家, '--钱包', 钱包, '--output-schema'], 240000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '内置 schema 校得过：\n' + 出.标准错误.slice(-600))
    const 体 = JSON.parse(String(出.标准输出))
    assert.equal(体.退出码, 0)
  } finally {
    await 假.关()
  }
})

test('端到端：--output-schema 给一份严格的，合不上就 6，并说清差在哪儿', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '结构-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '结构-钱包-'))
  const 严 = join(家, '严.schema.json')
  writeFileSync(严, JSON.stringify({ type: 'object', required: ['结果里没有的字段'], properties: {} }), 'utf8')
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(跑一轮工具, ['--任务', '说句话', '--家', 家, '--钱包', 钱包, '--output-schema', 严], 240000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 6, '不合契约是内部错 6：\n' + 出.标准错误.slice(-600))
    assert.match(String(出.标准错误), /不合契约/)
    assert.match(String(出.标准错误), /结果里没有的字段/)
  } finally {
    await 假.关()
  }
})

test('端到端：排队的汇总也是一个固定结构，每条任务带序', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '结构-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '结构-钱包-'))
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(排队工具, ['--任务', '第一件', '--任务', '第二件', '--家', 家, '--钱包', 钱包, '--json'], 300000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '两条都成：\n' + 出.标准错误.slice(-600))
    const 体 = JSON.parse(String(出.标准输出))
    assert.equal(体.版本, 1)
    assert.equal(体.工具, '排队')
    assert.equal(体.总, 2)
    assert.equal(体.成, 2)
    assert.equal(体.败, 0)
    assert.equal(体.退出码, 0)
    assert.equal(体.任务们.length, 2)
    assert.equal(体.任务们[0].序, 1)
    assert.equal(体.任务们[1].序, 2)
    assert.equal(体.任务们[0].工具, '跑一轮', '每条跟跑一轮同形')
    assert.equal(体.任务们[0].退出码, 0)
    assert.equal(typeof 体.任务们[0].答复, 'string')
  } finally {
    await 假.关()
  }
})

test('端到端：排队 --output-schema 内置那份，汇总和每条都过得去', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '结构-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '结构-钱包-'))
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(排队工具, ['--任务', '第一件', '--家', 家, '--钱包', 钱包, '--output-schema'], 300000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '内置 schema 校得过：\n' + 出.标准错误.slice(-600))
  } finally {
    await 假.关()
  }
})
