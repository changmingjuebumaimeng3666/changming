// 流装配器（2026-12-24）：工具卡按 callId 认，不靠「当前工具」一个游标。
//
// 为什么要有这条：以前「开始工具」走 取或建尾('tool')——见尾块是 tool 就直接复用。
// 于是连着两个工具调用（并发，或者中间没有正文）会合成一张卡：
// 第二个的名字和参数把第一个覆盖掉，第一个的结果被第二个顶掉。
// 并发下结果回来的顺序还跟调用顺序不一样，靠一个游标会把结果配到别的卡上。
//
// 这条测试钉住四件事：各是各的卡、乱序回来不串、进度不新起卡、
// 以及「只有结果没发过开始」的工具（批间叫停那批）不劫持正在跑的那张。

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { 建装配器 } from '../../小宿主/界面/src/流装配.js'

const 工具块们 = (装配) => 装配.快照().filter((x) => x.kind === 'tool')

test('连着两个工具：各是各的卡，名字参数结果都不串', () => {
  const 装配 = 建装配器()
  装配.开始工具('读文件', '{"path":"a"}', 'call_a')
  装配.开始工具('列目录', '{"path":"b"}', 'call_b')
  装配.工具结果('A 的结果', false, 'call_a')
  装配.工具结果('B 的结果', false, 'call_b')
  const 卡们 = 工具块们(装配)
  assert.equal(卡们.length, 2, '两个调用该是两张卡')
  assert.equal(卡们[0].name, '读文件')
  assert.equal(卡们[0].args, '{"path":"a"}')
  assert.equal(卡们[0].result, 'A 的结果')
  assert.equal(卡们[1].name, '列目录')
  assert.equal(卡们[1].args, '{"path":"b"}')
  assert.equal(卡们[1].result, 'B 的结果')
})

test('并发乱序回来：结果按 callId 落到自己那张卡', () => {
  const 装配 = 建装配器()
  装配.开始工具('甲', '{}', 'call_1')
  装配.开始工具('乙', '{}', 'call_2')
  // 乙先跑完，甲后跑完
  装配.工具结果('乙的结果', false, 'call_2')
  装配.工具结果('甲的结果', true, 'call_1')
  const 卡们 = 工具块们(装配)
  assert.equal(卡们[0].result, '甲的结果', '甲的结果不能被乙顶掉')
  assert.equal(卡们[0].failed, true)
  assert.equal(卡们[1].result, '乙的结果')
  assert.equal(卡们[1].failed, false)
})

test('进度带 callId：挂到对的卡上，不新起一张', () => {
  const 装配 = 建装配器()
  装配.开始工具('甲', '{}', 'call_1')
  装配.开始工具('乙', '{}', 'call_2')
  装配.工具进度({ kind: 'tool进度', id: 'call_2', 名: '乙', 秒: 3, 状态: '跑着', 出: '半截' })
  const 卡们 = 工具块们(装配)
  assert.equal(卡们.length, 2, '进度不该新起一张')
  assert.equal(卡们[0].进展, undefined, '甲那张不该有进展')
  assert.equal(卡们[1].进展.秒, 3)
  assert.equal(卡们[1].进展.出, '半截')
})

test('只有结果、没发过开始的工具（批间叫停）：新起一张，不劫持正在跑的那张', () => {
  const 装配 = 建装配器()
  装配.开始工具('正在跑的', '{}', 'call_run')
  // 内核在批间叫停时，那批工具只发「结果」，从没发过「开始」
  装配.工具结果('（用户叫停，这条工具没有执行完）', true, 'call_stop', '没跑的')
  const 卡们 = 工具块们(装配)
  assert.equal(卡们.length, 2)
  assert.equal(卡们[0].name, '正在跑的')
  assert.equal(卡们[0].result, '', '正在跑的那张不能被叫停的结果顶掉')
  assert.equal(卡们[0].state, '跑着')
  assert.equal(卡们[1].name, '没跑的', '新起的卡要自己补上名字')
  assert.equal(卡们[1].failed, true)
  assert.equal(卡们[1].state, '完成')
})

test('老事件不带 id：照旧走「当前工具」，行为不变', () => {
  const 装配 = 建装配器()
  装配.开始工具('写摘要', '{}')
  装配.工具进度({ kind: 'tool进度', 名: '写摘要', 秒: 1 })
  装配.工具结果('摘要写好了')
  const 卡们 = 工具块们(装配)
  assert.equal(卡们.length, 1, '不带 id 的老事件不能多出卡来')
  assert.equal(卡们[0].result, '摘要写好了')
  assert.equal(卡们[0].state, '完成')
  assert.equal(卡们[0].进展.秒, 1)
})

test('收尾：没回来的工具标中断，不留悬空', () => {
  const 装配 = 建装配器()
  装配.开始工具('跑着的', '{}', 'call_x')
  装配.收尾()
  const 卡们 = 工具块们(装配)
  assert.equal(卡们[0].state, '中断')
  assert.ok(卡们[0].result.includes('中断'))
})
