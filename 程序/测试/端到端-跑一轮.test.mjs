// 端到端：跑一轮.mjs（2027-01-01）
//
// 验的是真程序：起一个宿主，把 程序\工具\跑一轮.mjs 拉起来跑一件事，
// 看它给不给得出正确的退出码、给不给得出结果。
//
// 为什么这么验：退出码是给外部程序看的契约，光在宿主内部自测不算数。
//
// 注意：这里必须用异步 spawn，不能用 spawnSync——假模型就跑在本测试进程里，
// spawnSync 一堵事件循环，假模型就答不上，宿主那一轮永远收不了。
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { 用宿主, 长命根 } from './端到端-公共.mjs'

const 工具 = join(长命根, '程序', '工具', '跑一轮.mjs')

/** 起一个命令行程序，等它退出，把它的码和输出收回来。 */
function 跑程序(参数, 死线毫秒 = 90000) {
  return new Promise((决) => {
    const 子 = spawn(process.execPath, [工具, ...参数], { encoding: 'utf8' })
    let 标准输出 = ''
    let 标准错误 = ''
    子.stdout.on('data', (块) => { 标准输出 += String(块) })
    子.stderr.on('data', (块) => { 标准错误 += String(块) })
    const 钟 = setTimeout(() => {
      try { 子.kill('SIGKILL') } catch { /* 已经退了 */ }
      决({ 码: null, 标准输出, 标准错误, 超时: true })
    }, 死线毫秒)
    子.on('close', (码) => {
      clearTimeout(钟)
      决({ 码, 标准输出, 标准错误, 超时: false })
    })
  })
}

test('端到端：跑一轮.mjs 连宿主跑一件事，退出码 0、结果齐', async () => {
  await 用宿主([{ 正文: '干完了。' }], async (宿主) => {
    const 出 = await 跑程序(['--任务', '说句话', '--端口', String(宿主.端口), '--json'])
    assert.equal(出.超时, false, '命令行程序自己跑完了（没被死线砍）：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '退出码是 0：\n' + 出.标准错误.slice(-600))
    const 体 = JSON.parse(String(出.标准输出))
    assert.equal(体.退出码, 0, '结果里的退出码也是 0')
    assert.equal(体.状态, '完成', '状态是完成')
    assert.ok(String(体.答复 ?? '').includes('干完了'), '答复带回来了')
    assert.ok(String(体.运行号 ?? '').startsWith('run-'), '运行号有了')
    assert.ok(String(体.记录 ?? '').endsWith('.jsonl'), '账本指针有了')
  })
})

test('端到端：跑一轮.mjs 宿主不在，退出码 5（起不来）', async () => {
  const 出 = await 跑程序(['--任务', '说句话', '--端口', '65500'], 30000)
  assert.equal(出.码, 5, '起不来就是 5，不是别的')
})
