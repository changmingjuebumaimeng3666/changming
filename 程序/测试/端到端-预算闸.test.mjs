// 端到端：预算闸（2027-01-01）
//
// 验的是真宿主：当天花超了，/chat 要么干脆不接（429，退出码 3），
// 要么在跑到一半时停下——两种都不许再调模型，一次都不许。
//
// 为什么这么验：「模型一次都没被调」是这条闸的全部意义，
// 光看返回码不够，得看假模型那边有没有收到请求。

import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { 用宿主, 长命根 } from './端到端-公共.mjs'

const 工具 = join(长命根, '程序', '工具', '跑一轮.mjs')

function 今天() {
  const d = new Date()
  const p = (v) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** 往今天的花费账里塞一笔，把闸顶过去（模拟「今天已经花超了」）。 */
function 顶过闸(宿主, 元 = 99) {
  // 塞在**钱包**那本账上：闸看的是钱包（花费记在钱包那儿，闸就得看那本）。
  const 目 = join(宿主.钱包根, '自留地', '日志')
  mkdirSync(目, { recursive: true })
  writeFileSync(join(目, `花费-${今天()}.jsonl`), JSON.stringify({ 时: Date.now(), 元, 来源: '测试' }) + '\n', 'utf8')
}

/** 往家根那本账里塞一笔——那是隔离家的账，不是钱包的账，闸不该看它。 */
function 塞家根(宿主, 元 = 99) {
  const 目 = join(宿主.临时, '家', '自留地', '日志')
  mkdirSync(目, { recursive: true })
  writeFileSync(join(目, `花费-${今天()}.jsonl`), JSON.stringify({ 时: Date.now(), 元, 来源: '测试' }) + '\n', 'utf8')
}

/** 起一个命令行程序，等它退出，把它的码和输出收回来。 */
function 跑程序(参数, 死线毫秒 = 60000) {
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

test('端到端：当天花超了，/chat 回 429 退出码 3，模型一次都没被调', async () => {
  await 用宿主([{ 正文: '不该走到这里。' }], async (宿主) => {
    顶过闸(宿主)
    const 答 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '说句话' }] })
    assert.equal(答.status, 429, '超预算回 429，不是 200 也不是 500')
    const 体 = await 答.json()
    assert.equal(体.退出码, 3, '退出码是 3（超预算）')
    assert.ok(String(体.错误 ?? '').includes('超过'), '话里说清是超预算：' + 体.错误)
    assert.ok(Number(体.花费?.已花 ?? 0) >= Number(体.花费?.上限 ?? 0), '说了今天花了多少、上限多少')
    assert.equal(宿主.模型请求们.length, 0, '模型一次都没被调（这是这条闸的全部意义）')
  })
})

test('端到端：被闸拦下的这次也有运行记录，判决是超预算', async () => {
  await 用宿主([{ 正文: '不该走到这里。' }], async (宿主) => {
    顶过闸(宿主)
    await 宿主.发('/chat', { messages: [{ role: 'user', content: '说句话' }] })
    const 答 = await 宿主.取('/run/latest')
    const 体 = await 答.json()
    const 运行 = 体?.运行 ?? null
    assert.ok(运行 !== null, '运行记录在')
    assert.equal(运行.状态, '超预算', '判决是超预算')
    assert.equal(运行.退出码, 3, '退出码是 3')
  })
})

test('端到端：跑一轮.mjs 撞上预算闸，进程退出码是 3', async () => {
  await 用宿主([{ 正文: '不该走到这里。' }], async (宿主) => {
    顶过闸(宿主)
    const 出 = await 跑程序(['--任务', '说句话', '--端口', String(宿主.端口), '--json'])
    assert.equal(出.超时, false, '命令行程序自己跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 3, '超预算就是 3，不是 5 也不是 0')
    const 体 = JSON.parse(String(出.标准输出))
    assert.equal(体.退出码, 3, '结果里的退出码也是 3')
    assert.equal(体.状态, '超预算', '状态是超预算')
  })
})

test('端到端：钱记在家根那本账上不算数——闸看的是钱包（2027-01-01 收口）', async () => {
  await 用宿主([{ 正文: '该跑就跑。' }], async (宿主) => {
    塞家根(宿主) // 99 元记在隔离家那本账上（不是钱包那本）
    const 答 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '说句话' }] })
    const 文 = await 答.text()
    assert.equal(答.status, 200, '家根那本账闸不看：不是 429')
    assert.ok(宿主.模型请求们.length > 0, '模型确实被调了（闸没拦）：' + 文.slice(0, 400))
  })
})
