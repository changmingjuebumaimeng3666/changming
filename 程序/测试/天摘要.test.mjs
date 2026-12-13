// 天摘要回归测试（2026-12-13）
//
// 锁的是老大定的四条规矩：
//   一、第二天合前一天——今天的不合
//   二、一天空着就跳过
//   三、每条写死日期
//   四、绝不跨天混
//
// 全部在临时目录里跑，不碰真家（茅房只增不改）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

import { 按天分块, 天键, 抠JSON, 该补的天, 写天摘要, 补天摘要 } from '../核心/天摘要.js'

/** 造一个假家：记忆根下面放 茅房、代谢日志。 */
function 造假家() {
  const 根 = mkdtempSync(join(tmpdir(), '天摘要-'))
  const 记忆 = join(根, '记忆')
  mkdirSync(join(记忆, '代谢日志'), { recursive: true })
  mkdirSync(join(记忆, '茅房'), { recursive: true })
  return { 根, 记忆, archiveRoot: join(记忆, '茅房') }
}

/** 往登记册里塞几块 L1。 */
function 塞块(家, 块们) {
  writeFileSync(join(家.记忆, '代谢日志', '摘要块注册.json'), JSON.stringify(块们, null, 2), 'utf8')
}

function L1(dateFrom, dateTo, seq, body = '一段话') {
  return { compactionId: `c-${dateFrom}-${seq}`, seqFrom: seq, seqTo: seq + 10, at: Date.parse(`${dateFrom}T12:00:00`), dateFrom, dateTo, tokens: 100, layer: 1, body }
}
test('天键：只认 dateFrom，不猜日期', () => {
  assert.equal(天键({ dateFrom: '2026-12-06' }), '2026-12-06')
  assert.equal(天键({ dateFrom: '2026-12-06 ~ 2026-12-07' }), '2026-12-06')
  // 没有真实日期的不认：宁可不合成，也不写个猜的日期
  assert.equal(天键({ at: Date.parse('2026-12-06T12:00:00') }), null)
  assert.equal(天键({}), null)
})

test('按天分块：按天切，绝不跨天混', () => {
  const 家 = 造假家()
  塞块(家, [
    L1('2026-12-05', '2026-12-05', 100, '五号的事'),
    L1('2026-12-06', '2026-12-06', 200, '六号的事'),
    L1('2026-12-06', '2026-12-06', 300, '六号第二段'),
  ])
  const 分组 = 按天分块({ archiveRoot: 家.archiveRoot })
  assert.equal(分组.size, 2)
  assert.equal(分组.get('2026-12-05').length, 1)
  assert.equal(分组.get('2026-12-06').length, 2)
  // 同一天按 seq 从早到晚
  assert.equal(分组.get('2026-12-06')[0].seqFrom, 200)
  assert.equal(分组.get('2026-12-06')[1].seqFrom, 300)
})

test('按天分块：L2/L3 不参与（它们本来就是天/周摘要）', () => {
  const 家 = 造假家()
  塞块(家, [
    L1('2026-12-05', '2026-12-05', 100),
    { ...L1('2026-12-05', '2026-12-05', 200), layer: 2 },
    { ...L1('2026-12-05', '2026-12-05', 300), layer: 3 },
  ])
  const 分组 = 按天分块({ archiveRoot: 家.archiveRoot })
  assert.equal(分组.get('2026-12-05').length, 1)
})
test('该补的天：今天的不补，昨天的补；空着的天跳过', () => {
  const 家 = 造假家()
  塞块(家, [
    L1('2026-12-05', '2026-12-05', 100),
    L1('2026-12-06', '2026-12-06', 200),
    L1('2026-12-07', '2026-12-07', 300),
  ])
  // 假装今天是 12-07
  const 天们 = 该补的天({ archiveRoot: 家.archiveRoot }, '2026-12-07')
  assert.deepEqual(天们, ['2026-12-05', '2026-12-06'])
  // 12-08 那天有块 → 也该补；12-09 之前没块的天不补空天
  const 明天们 = 该补的天({ archiveRoot: 家.archiveRoot }, '2026-12-08')
  assert.deepEqual(明天们, ['2026-12-05', '2026-12-06', '2026-12-07'])
})

test('该补的天：合过的、块数没变的不再合（省模型钱）', () => {
  const 家 = 造假家()
  塞块(家, [L1('2026-12-05', '2026-12-05', 100)])
  const 选项 = { archiveRoot: 家.archiveRoot }
  assert.deepEqual(该补的天(选项, '2026-12-06'), ['2026-12-05'])
  写天摘要({ date: '2026-12-05', we: '写了一轮', 素材块数: 1 }, 选项)
  // 合过了，块数也没变 → 不用再合
  assert.deepEqual(该补的天(选项, '2026-12-06'), [])
  // 那天后来又压了一段 → 要重写
  塞块(家, [L1('2026-12-05', '2026-12-05', 100), L1('2026-12-05', '2026-12-05', 200)])
  assert.deepEqual(该补的天(选项, '2026-12-06'), ['2026-12-05'])
})

test('写天摘要：一天一条，重写不追加第二条', () => {
  const 家 = 造假家()
  const 选项 = { archiveRoot: 家.archiveRoot }
  写天摘要({ date: '2026-12-05', we: '第一版' }, 选项)
  写天摘要({ date: '2026-12-05', we: '第二版' }, 选项)
  const 行 = readFileSync(join(家.记忆, '时间线.jsonl'), 'utf8').split('\n').filter((l) => l.trim())
  assert.equal(行.length, 1)
  assert.equal(JSON.parse(行[0]).we, '第二版')
})

test('写天摘要：手工那 22 条一个字不碰', () => {
  const 家 = 造假家()
  const 文件 = join(家.记忆, '时间线.jsonl')
  writeFileSync(文件, JSON.stringify({ date: '2026-11-19', id: 'L-20261119-01', we: '手工写的' }) + '\n', 'utf8')
  const 选项 = { archiveRoot: 家.archiveRoot }
  写天摘要({ date: '2026-12-05', we: '自动的' }, 选项)
  const 行 = readFileSync(文件, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l))
  assert.equal(行.length, 2)
  assert.equal(行[0].we, '手工写的')
  assert.equal(行[1].we, '自动的')
  assert.equal(行[1].来源, '天摘要')
})

test('抠JSON：从带围栏和闲话的模型回文里抠出对象', () => {
  const a = 抠JSON('好的：' + JSON.stringify({ a: 1 }))
  assert.deepEqual(a, { a: 1 })
  const b = 抠JSON('```json\n' + JSON.stringify({ a: 2 }) + '\n```')
  assert.deepEqual(b, { a: 2 })
  assert.equal(抠JSON('没有 JSON'), null)
  assert.equal(抠JSON(''), null)
})

test('补天摘要：模型回文合了就写进时间线', async () => {
  const 家 = 造假家()
  塞块(家, [L1('2020-03-04', '2020-03-04', 100, '那天的事')])
  const 选项 = { archiveRoot: 家.archiveRoot }
  const 回 = JSON.stringify({ title: '那天', we: '他说了一句话', what: '做了一件事', feel: '挺踏实', topics: ['一件事', '另一件'] })
  const 果 = await 补天摘要(选项, async () => 回, () => {})
  assert.equal(果.补了几条, 1)
  assert.deepEqual(果.天们, ['2020-03-04'])
  const 行 = readFileSync(join(家.记忆, '时间线.jsonl'), 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l))
  assert.equal(行.length, 1)
  assert.equal(行[0].date, '2020-03-04')
  assert.equal(行[0].来源, '天摘要')
  assert.equal(行[0].we, '他说了一句话')
  assert.equal(行[0].素材块数, 1)
})

test('补天摘要：模型没给出可用正文就跳过，不写半截', async () => {
  const 家 = 造假家()
  塞块(家, [L1('2020-03-05', '2020-03-05', 100, '那天的事')])
  const 选项 = { archiveRoot: 家.archiveRoot }
  const 果 = await 补天摘要(选项, async () => '我不想写 JSON', () => {})
  assert.equal(果.补了几条, 0)
  assert.equal(果.天们.length, 0)
  const 文件 = join(家.记忆, '时间线.jsonl')
  const 存在 = existsSync(文件) ? readFileSync(文件, 'utf8').split('\n').filter((l) => l.trim()).length : 0
  assert.equal(存在, 0)
})

test('补天摘要：没有模型就不动', async () => {
  const 家 = 造假家()
  塞块(家, [L1('2020-03-06', '2020-03-06', 100, '那天的事')])
  const 果 = await 补天摘要({ archiveRoot: 家.archiveRoot }, null, () => {})
  assert.equal(果.补了几条, 0)
})

