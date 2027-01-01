// 端到端：无头模式（2027-01-01）
//
// 验的是真程序：跑一轮.mjs --家 起一个隔离实例，实例**不监听端口**，
// 在进程内跑一轮，跑完连宿主都收工——答案走 stdout，过程走 stderr，退出码带走判决。
//
// 这条是「真无头」的验收：一条命令、一次任务、零端口占用、任务结束不留进程。

import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { 造假模型, 长命根 } from './端到端-公共.mjs'

const 真家 = resolve(长命根, '家')

async function 起假模型(剧本) {
  const 假 = 造假模型(剧本)
  await new Promise((做) => 假.server.listen(0, '127.0.0.1', 做))
  const 端口 = 假.server.address().port
  return {
    环境: { DEEPSEEK_BASE_URL: `http://127.0.0.1:${端口}/v1`, DEEPSEEK_API_KEY: 'test-key-not-real' },
    关: async () => { await new Promise((做) => 假.server.close(() => 做())) },
  }
}

/** 跑一个命令行程序，把码和输出收回来。 */
function 跑程序(参数, 死线毫秒 = 180000, 额外环境 = {}) {
  return new Promise((决) => {
    const 子 = spawn(process.execPath, [join(长命根, '程序', '工具', '跑一轮.mjs'), ...参数], {
      encoding: 'utf8',
      env: { ...process.env, ...额外环境 },
    })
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

test('端到端：无头模式跑一件事，答案走 stdout、退出码带走判决、不留孤儿进程', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '无头-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '无头-钱包-'))
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(['--任务', '说句话', '--家', 家, '--钱包', 钱包], 180000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '退出码是 0：\n' + 出.标准错误.slice(-600))
    assert.ok(String(出.标准输出).includes('干完了'), '答案在 stdout：\n' + 出.标准输出.slice(0, 300))
    // 运行记录落在临时家（不在真家）
    const 记目录 = join(家, '自留地', '日志', '运行')
    assert.ok(existsSync(记目录), '临时家里有运行记录目录')
    const 记们 = readdirSync(记目录).filter((n) => n.endsWith('.json'))
    assert.ok(记们.length > 0, '落了一份运行记录')
    const 记 = JSON.parse(readFileSync(join(记目录, 记们[0]), 'utf8'))
    assert.equal(记.状态, '完成', '判决是完成')
    assert.equal(记.退出码, 0, '记录里的退出码也是 0')
  } finally {
    await 假.关()
  }
})

test('端到端：无头模式不监听端口（端口被人占着也能跑）', async () => {
  // 占住一个端口再让无头实例用它：真要 listen 就会 EADDRINUSE 起不来。
  const 占 = createServer()
  await new Promise((做) => 占.listen(0, '127.0.0.1', 做))
  const 端口 = 占.address().port
  const 家 = mkdtempSync(join(tmpdir(), '无头-'))
  const 假 = await 起假模型([{ 正文: '没端口照样跑。' }])
  try {
    const 出 = await 跑程序(['--任务', '说句话', '--家', 家, '--端口', String(端口)], 180000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '端口被占着照样跑完（说明它压根没 listen）：\n' + 出.标准错误.slice(-600))
    assert.ok(String(出.标准输出).includes('没端口照样跑'), '答案带回来了')
  } finally {
    await 假.关()
    await new Promise((做) => 占.close(() => 做()))
  }
})
