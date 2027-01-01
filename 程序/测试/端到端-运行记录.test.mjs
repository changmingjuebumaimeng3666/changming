// 端到端：锁与运行记录（2027-01-01）
//
// 验四件事：
//   1. 上一轮在跑的时候，第二个请求撞锁——409，而且说清是「忙」、退出码 7；
//   2. 叫停之后下一轮还能发（锁没被卡死）；
//   3. 跑完一轮，宿主给出一份运行记录：判决、退出码、账本与日志的指针；
//   4. 查运行.mjs 能把一次运行散在各处的东西一次捞回来。
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { 用宿主, 等, 长命根 } from './端到端-公共.mjs'

test('端到端：上一轮在跑，第二个请求撞锁（409 + 忙 + 退出码 7）', async () => {
  await 用宿主([{ 慢: { 正文: '它在一段一段地说下去。', 每段: 60, 段数: 60 } }], async (宿主) => {
    const 甲 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '说长一点' }] })
    await 等(500)
    const 乙 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '第二个' }] })
    assert.equal(乙.status, 409, '第二个请求应该被锁拦住')
    const 体 = await 乙.json()
    assert.equal(体.忙, true, '409 得说清是忙，不是坏了')
    assert.equal(体.退出码, 7, '忙的退出码是 7')
    await 甲.text()
  })
})

test('端到端：叫停之后，下一轮还能发（锁没被卡死）', async () => {
  await 用宿主([
    { 慢: { 正文: '它在一段一段地说下去。', 每段: 50, 段数: 80 } },
    { 正文: '第二轮通了。' },
  ], async (宿主) => {
    const 甲 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '说长一点' }] })
    await 等(600)
    const 停 = await 宿主.发('/stop', {})
    assert.equal(停.status, 200, '叫停接口没应答')
    await 甲.text()
    const 乙 = await 宿主.流('/chat', { messages: [{ role: 'user', content: '还在吗' }] })
    assert.equal(乙.状态, 200, '叫停之后下一轮起不来')
    assert.ok(乙.文本.includes('第二轮通了'), '叫停之后下一轮发不动了（锁可能没放）')
  })
})

test('端到端：跑完一轮，宿主给出一份运行记录（判决 + 退出码 + 指针）', async () => {
  await 用宿主([{ 正文: '好了。' }], async (宿主) => {
    const 答 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '说句话' }] })
    await 答.text()

    const 取 = await (await 宿主.取('/run/latest')).json()
    const 记 = 取.运行
    assert.ok(记 !== null && 记 !== undefined, '宿主给出了运行记录')
    assert.equal(记.状态, '完成', '状态是完成')
    assert.equal(记.退出码, 0, '完成的退出码是 0')
    assert.ok(String(记.账本?.文件 ?? '').endsWith('.jsonl'), '账本指针有了')
    assert.ok(String(记.指针?.宿主日志?.文件 ?? '').endsWith('.jsonl'), '宿主日志指针有了')
    assert.ok(String(记.指针?.花费账?.文件 ?? '').endsWith('.jsonl'), '花费账指针有了')
    assert.ok(Number(记.轮数) >= 1, '轮数记上了')
    assert.ok(Number(记.耗时秒) >= 0, '耗时记上了')

    // 记录落了盘：在家的自留地日志里。
    const 目 = join(宿主.临时, '家', '自留地', '日志', '运行')
    assert.ok(existsSync(目), '运行的落盘目录在')
    const 名们 = readdirSync(目).filter((n) => n.endsWith('.json'))
    assert.ok(名们.length >= 1, '运行记录落盘了')
    assert.ok(名们.includes(记.运行号 + '.json'), '落盘的文件名就是这次运行号')
  })
})

test('端到端：运行记录里带轮号——宿主日志能按它捞回来', async () => {
  await 用宿主([{ 正文: '好了。' }], async (宿主) => {
    const 答 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '说句话' }] })
    await 答.text()
    const 取 = await (await 宿主.取('/run/latest')).json()
    const 记 = 取.运行
    assert.ok(记.轮 !== null && 记.轮 !== undefined, '运行记录带轮号')
    assert.equal(记.指针.宿主日志.轮, 记.轮, '日志指针指着同一个轮号')
  })
})

test('端到端：查运行.mjs 把一次运行的日志一次捞回来', async () => {
  await 用宿主([{ 正文: '好了。' }], async (宿主) => {
    const 答 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '说句话' }] })
    await 答.text()

    const 出 = spawnSync(process.execPath, [
      join(长命根, '程序', '工具', '查运行.mjs'),
      '--家', join(宿主.临时, '家'),
      '--地盘', join(宿主.临时, '工作篮'),
      '--日志', join(宿主.临时, 'logs'),
      '--json',
    ], { encoding: 'utf8', timeout: 60000 })
    assert.equal(出.status, 0, '查运行没出错：\n' + String(出.stderr ?? '').slice(-500))
    const 体 = JSON.parse(String(出.stdout))
    assert.ok(String(体.运行号 ?? '').startsWith('run-'), '捞到了这次运行')
    assert.equal(体.状态, '完成', '判决带回来了')
    assert.equal(体.退出码, 0, '退出码带回来了')
    assert.ok(Array.isArray(体.账本) && 体.账本.length > 0, '账本那段捞回来了')
    assert.ok(Array.isArray(体.宿主日志), '宿主日志那段有交代')
  })
})
