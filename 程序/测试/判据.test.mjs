// 验收判据（2027-01-01）
//
// 钉住三件事：
//   一、判据文件读得对：坏 JSON、没命令、空判据都要**报错**，不许当成「没有判据」
//      （判据写坏了还当没判据，等于把「验收不过」悄悄变成「过」）；
//   二、找判据的顺序：命令行指定 > 任务里写的 > 家根的 判据.json；
//   三、跑判据的判决：退出码对不上、输出里没有那句话、命令超时——都算**不过**。
//
// 「程序+参数」这一路不过 shell：可复现，测试跑十遍结论一样。

import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 读判据, 找判据, 跑判据, 讲判据, 判据文件名 } from '../核心/判据.js'

function 临时家() {
  return mkdtempSync(join(tmpdir(), '长命判据-'))
}

function 写判据(目录, 表, 名 = '判据.json') {
  const 路 = join(目录, 名)
  writeFileSync(路, typeof 表 === 'string' ? 表 : JSON.stringify(表), 'utf8')
  return 路
}

test('读判据：正常的一份，条数、期望、工作目录都对', () => {
  const 家 = 临时家()
  const 路 = 写判据(家, {
    名: '回归',
    工作目录: 家,
    判据: [
      { 说明: '过', 命令: 'npm test', 期望退出码: 0 },
      { 说明: '八', 程序: 'node', 参数: ['-e', 'process.exit(8)'], 期望退出码: 8 },
    ],
  })
  const 判据 = 读判据(路)
  assert.equal(判据.名, '回归')
  assert.equal(判据.判据们.length, 2)
  assert.equal(判据.判据们[0].期望退出码, 0, '不写期望退出码就按 0 算')
  assert.equal(判据.判据们[1].程序, 'node')
  assert.deepEqual(判据.判据们[1].参数, ['-e', 'process.exit(8)'])
  assert.equal(判据.判据们[1].期望退出码, 8)
})

test('读判据：顶层直接写一个数组，也认', () => {
  const 家 = 临时家()
  const 路 = 写判据(家, [{ 命令: 'npm test' }])
  const 判据 = 读判据(路)
  assert.equal(判据.判据们.length, 1)
})

test('读判据：JSON 坏了要报错，不许装作没有判据', () => {
  const 家 = 临时家()
  const 路 = 写判据(家, '{ 这不是 JSON')
  assert.throws(() => 读判据(路), /JSON 坏了/)
})

test('读判据：没有「判据」这一段，报错', () => {
  const 家 = 临时家()
  const 路 = 写判据(家, { 名: '空的' })
  assert.throws(() => 读判据(路), /没有「判据」/)
})

test('读判据：一条都没有，报错', () => {
  const 家 = 临时家()
  const 路 = 写判据(家, { 判据: [] })
  assert.throws(() => 读判据(路), /一条判据都没有/)
})

test('读判据：条目没有命令也没有程序，报错（说清第几条）', () => {
  const 家 = 临时家()
  const 路 = 写判据(家, { 判据: [{ 说明: '空的' }, { 命令: 'npm test' }] })
  assert.throws(() => 读判据(路), /第 1 条/)
})

test('读判据：文件不在，报错', () => {
  const 家 = 临时家()
  assert.throws(() => 读判据(join(家, '没有这个.json')), /不在/)
})

test('找判据：命令行指定的优先', () => {
  const 家 = 临时家()
  const 甲 = 写判据(家, { 判据: [{ 命令: 'a' }] }, '甲.json')
  const 乙 = 写判据(家, { 判据: [{ 命令: 'b' }] }, '乙.json')
  const 找 = 找判据({ 指定: 甲, 任务: '判据：' + 乙, 家根: 家 })
  assert.equal(找.路径, 甲)
  assert.equal(找.来源, '命令行指定')
})

test('找判据：任务里写了「判据：路径」就认它', () => {
  const 家 = 临时家()
  const 甲 = 写判据(家, { 判据: [{ 命令: 'a' }] }, '甲.json')
  const 找 = 找判据({ 任务: '把活干完\n判据：' + 甲, 家根: 家 })
  assert.equal(找.路径, 甲)
  assert.equal(找.来源, '任务里写的')
})

test('找判据：家根下的 判据.json 是目标档自动带的那一份', () => {
  const 家 = 临时家()
  const 甲 = 写判据(家, { 判据: [{ 命令: 'a' }] })
  const 找 = 找判据({ 任务: '把活干完', 家根: 家 })
  assert.equal(找.路径, 甲)
  assert.equal(找.来源, '家根的 ' + 判据文件名)
})

test('找判据：哪儿都没有就是 null（不是空判据，是没判据）', () => {
  const 家 = 临时家()
  assert.equal(找判据({ 任务: '把活干完', 家根: 家 }), null)
})

test('找判据：家根也认可关掉时，家根那份不算数', () => {
  const 家 = 临时家()
  写判据(家, { 判据: [{ 命令: 'a' }] })
  assert.equal(找判据({ 任务: 'x', 家根: 家, 家根也认: false }), null)
})

test('跑判据：命令过了就算过', async () => {
  const 家 = 临时家()
  const 路 = 写判据(家, { 判据: [{ 说明: '退 0', 程序: 'node', 参数: ['-e', 'process.exit(0)'] }] })
  const 结果 = await 跑判据(读判据(路), { 工作目录: 家 })
  assert.equal(结果.过, true)
  assert.equal(结果.总, 1)
  assert.equal(结果.过数, 1)
  assert.equal(结果.条目们[0].过了, true)
})

test('跑判据：退出码对不上就算不过，原因说清差在哪儿', async () => {
  const 家 = 临时家()
  const 路 = 写判据(家, { 判据: [{ 说明: '退 3', 程序: 'node', 参数: ['-e', 'process.exit(3)'] }] })
  const 结果 = await 跑判据(读判据(路), { 工作目录: 家 })
  assert.equal(结果.过, false)
  assert.equal(结果.条目们[0].实际退出码, 3)
  assert.match(结果.条目们[0].原因, /退出码是 3/)
  assert.match(讲判据(结果), /验收不过/)
})

test('跑判据：退出码对但输出里没有那句话，也算不过', async () => {
  const 家 = 临时家()
  const 路 = 写判据(家, {
    判据: [{ 说明: '要有那句话', 程序: 'node', 参数: ['-e', 'console.log("别的")'], 期望输出: '好了' }],
  })
  const 结果 = await 跑判据(读判据(路), { 工作目录: 家 })
  assert.equal(结果.过, false)
  assert.match(结果.条目们[0].原因, /没有「好了」/)
})

test('跑判据：期望输出在就算过', async () => {
  const 家 = 临时家()
  const 路 = 写判据(家, {
    判据: [{ 说明: '要有那句话', 程序: 'node', 参数: ['-e', 'console.log("好了")'], 期望输出: '好了' }],
  })
  const 结果 = await 跑判据(读判据(路), { 工作目录: 家 })
  assert.equal(结果.过, true)
})

test('跑判据：命令起不来，算不过（不是「判不了」）', async () => {
  const 家 = 临时家()
  const 路 = 写判据(家, { 判据: [{ 说明: '没有这个程序', 程序: '长命不存在的程序-xyz', 参数: [] }] })
  const 结果 = await 跑判据(读判据(路), { 工作目录: 家 })
  assert.equal(结果.过, false)
  assert.equal(结果.条目们[0].实际退出码, null)
})

test('跑判据：命令卡住到超时，算不过', async () => {
  const 家 = 临时家()
  const 路 = 写判据(家, {
    判据: [{ 说明: '卡住', 程序: 'node', 参数: ['-e', 'setTimeout(() => {}, 60000)'], 超时秒: 1 }],
  })
  const 结果 = await 跑判据(读判据(路), { 工作目录: 家 })
  assert.equal(结果.过, false)
  assert.match(结果.条目们[0].原因, /超时/)
})

test('跑判据：一条过了，一条没过，总体就是没过', async () => {
  const 家 = 临时家()
  const 路 = 写判据(家, {
    判据: [
      { 说明: '好的', 程序: 'node', 参数: ['-e', 'process.exit(0)'] },
      { 说明: '坏的', 程序: 'node', 参数: ['-e', 'process.exit(1)'] },
    ],
  })
  const 结果 = await 跑判据(读判据(路), { 工作目录: 家 })
  assert.equal(结果.过, false)
  assert.equal(结果.过数, 1)
  assert.equal(结果.总, 2)
})

test('跑判据：走 shell 那条路也认（命令 + 期望输出）', async () => {
  const 家 = 临时家()
  const 路 = 写判据(家, {
    判据: [{ 说明: '说句话', 命令: 'node -e "console.log(\'好了\')"', 期望输出: '好了', 超时秒: 60 }],
  })
  const 结果 = await 跑判据(读判据(路), { 工作目录: 家, 命令行程序: 'pwsh' })
  assert.equal(结果.过, true, '实际退出码 ' + 结果.条目们[0].实际退出码 + ' 原因 ' + 结果.条目们[0].原因)
})

test('找判据 + 跑判据：串起来——命令行指定那份，跑一遍给判决', async () => {
  const 家 = 临时家()
  const 路 = 写判据(家, { 判据: [{ 说明: '退 1', 程序: 'node', 参数: ['-e', 'process.exit(1)'] }] })
  const 找 = 找判据({ 指定: 路 })
  const 结果 = await 跑判据(读判据(找.路径), { 工作目录: 家 })
  assert.equal(结果.过, false)
  assert.equal(结果.路径, 路)
})

test('家根判据：家根下放一份 判据.json，目标档就能自动带上它', async () => {
  const 家 = 临时家()
  mkdirSync(join(家, '子目录'), { recursive: true })
  const 路 = 写判据(家, { 判据: [{ 说明: '退 0', 程序: 'node', 参数: ['-e', 'process.exit(0)'] }] })
  const 找 = 找判据({ 任务: '把活干完', 家根: 家 })
  const 结果 = await 跑判据(读判据(找.路径), { 工作目录: 家 })
  assert.equal(结果.过, true)
  assert.equal(找.路径, 路)
})
