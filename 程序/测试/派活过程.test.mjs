// 派活过程（2026-12-24）：子代理在干什么，按「主脑那次工具调用的编号」归组。
//
// 为什么要有这条：派活之后是黑箱——子代理调了什么工具、走到第几步，页面一个字都看不到。
// 这条测试钉住五件事：
//   一、派活生命周期（开始/收工/出错）记对；
//   二、目标步的计划/开始/完成记对，乱序也不丢；
//   三、子代理的工具按「子id」配对，不靠顺序；
//   四、别的 kind（正文、思考）一律不收——正文留在子代理那儿只回摘要；
//   五、仓有上限，不会无限长。
//
// 子id 为什么单拎出来：父循环的进度包装会把 id 覆盖成主脑那次调用的编号，
// 子代理自己的编号得另存一份，不然子代理的「开始」和「结果」配不上对。

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { 记派活, 记子事件, 读过程, 清过程 } from '../../小宿主/界面/src/派活过程.js'

test('派活生命周期：开始 → 收工，任务和结果都记上', () => {
  清过程()
  记派活('c1', { kind: 'agent', 状态: '开始', 任务: '查日志' })
  let t = 读过程('c1')
  assert.equal(t.状态, '开始')
  assert.equal(t.任务, '查日志')
  assert.equal(t.结果, '', '还没收工不该有结果')
  记派活('c1', { kind: 'agent', 状态: '收工', 结果: '查完了' })
  t = 读过程('c1')
  assert.equal(t.状态, '收工')
  assert.equal(t.结果, '查完了')
  assert.equal(t.任务, '查日志', '收工不该把任务冲掉')
})

test('派活出错：错误记上，状态是出错', () => {
  清过程()
  记派活('c2', { kind: 'agent', 状态: '开始', 任务: '跑测试' })
  记派活('c2', { kind: 'agent', 状态: '出错', 错误: '子代理炸了' })
  const t = 读过程('c2')
  assert.equal(t.状态, '出错')
  assert.equal(t.错误, '子代理炸了')
})

test('目标步：计划一次给全，开始/完成逐条改状态', () => {
  清过程()
  记子事件('c3', { kind: '目标步', 阶段: '计划', 步骤们: ['读日志', '找原因', '写结论'] })
  let t = 读过程('c3')
  assert.equal(t.步们.length, 3)
  assert.deepEqual(t.步们.map((s) => s.序), [1, 2, 3])
  assert.equal(t.步们[0].步, '读日志')
  assert.equal(t.步们[0].状态, '', '计划只列步骤，还没开始')

  记子事件('c3', { kind: '目标步', 阶段: '开始', 序: 1, 步: '读日志' })
  记子事件('c3', { kind: '目标步', 阶段: '完成', 序: 1, 步: '读日志', 摘要: '第 1 步：日志读完了' })
  记子事件('c3', { kind: '目标步', 阶段: '开始', 序: 2, 步: '找原因' })
  t = 读过程('c3')
  assert.equal(t.步们[0].状态, '完成')
  assert.equal(t.步们[0].摘要, '第 1 步：日志读完了')
  assert.equal(t.步们[1].状态, '跑着')
  assert.equal(t.步们[2].状态, '', '没轮到的那步还是空')
  assert.equal(t.步们.length, 3, '不该因为开始/完成多出几行')
})

test('目标步：计划没到（超了封顶）也能补行，序小的排前面', () => {
  清过程()
  记子事件('c4', { kind: '目标步', 阶段: '开始', 序: 41, 步: '第四十一步' })
  记子事件('c4', { kind: '目标步', 阶段: '开始', 序: 5, 步: '第五步' })
  const t = 读过程('c4')
  assert.equal(t.步们.length, 2)
  assert.deepEqual(t.步们.map((s) => s.序), [5, 41], '按序排，不按到达顺序')
  assert.equal(t.步们[1].步, '第四十一步')
})

test('子代理的工具：按子id 配对，不靠到达顺序', () => {
  清过程()
  // 两个工具并发：乙先回来
  记子事件('c5', { kind: 'tool', 子id: 's1', 名: 'read_file', 参: '{"path":"a.log"}' })
  记子事件('c5', { kind: 'tool', 子id: 's2', 名: 'list_dir', 参: '{"path":"d"}' })
  记子事件('c5', { kind: 'tool结果', 子id: 's2', 出: '两个文件', 失败: false })
  记子事件('c5', { kind: 'tool结果', 子id: 's1', 出: '日志内容', 失败: true })
  const t = 读过程('c5')
  assert.equal(t.工具们.length, 2, '两个调用该是两行')
  assert.equal(t.工具们[0].名, 'read_file')
  assert.equal(t.工具们[0].态, '完成')
  assert.equal(t.工具们[0].失败, true, '甲失败要记在甲自己那行')
  assert.equal(t.工具们[1].名, 'list_dir')
  assert.equal(t.工具们[1].失败, false, '乙没失败，不能被甲的失败串上')
})

test('只有结果没发过开始的子代理工具：自己补一行', () => {
  清过程()
  记子事件('c6', { kind: 'tool结果', 子id: 's9', 名: 'run_command', 出: '（用户叫停）', 失败: true })
  const t = 读过程('c6')
  assert.equal(t.工具们.length, 1)
  assert.equal(t.工具们[0].名, 'run_command', '名字从结果事件里补')
  assert.equal(t.工具们[0].态, '完成')
  assert.equal(t.工具们[0].失败, true)
})

test('不带子id 的工具事件：不配对，各起一行', () => {
  清过程()
  记子事件('c7', { kind: 'tool', 名: 'read_file', 参: '{}' })
  记子事件('c7', { kind: 'tool结果', 名: 'read_file', 出: 'x', 失败: false })
  const t = 读过程('c7')
  assert.equal(t.工具们.length, 2, '没编号就认不出是同一次调用，宁可多一行也不配错')
})

test('tool进度：不新起一行，状态还是跑着', () => {
  清过程()
  记子事件('c8', { kind: 'tool', 子id: 's1', 名: 'run_command', 参: 'npm test' })
  记子事件('c8', { kind: 'tool进度', 子id: 's1', 名: 'run_command', 秒: 3, 出: '跑了一半' })
  const t = 读过程('c8')
  assert.equal(t.工具们.length, 1, '进度不该新起一行')
  assert.equal(t.工具们[0].态, '跑着')
})

test('正文和思考一律不收：子代理的正文只回摘要，不进过程', () => {
  清过程()
  记子事件('c9', { kind: 'text', delta: '子代理的正文' })
  记子事件('c9', { kind: 'think', delta: '子代理的思考' })
  记子事件('c9', { kind: 'reason', delta: '子代理的想法' })
  const t = 读过程('c9')
  assert.equal(t.步们.length, 0)
  assert.equal(t.工具们.length, 0)
  assert.equal(JSON.stringify(t).includes('子代理的正文'), false, '正文一个字都不该进来')
})

test('没给编号：不建仓，回 null', () => {
  清过程()
  assert.equal(记派活('', { kind: 'agent', 状态: '开始' }), null)
  assert.equal(记子事件(null, { kind: 'tool', 名: 'x' }), null)
  assert.equal(读过程(''), null)
  assert.equal(读过程(undefined), null)
})

test('工具行有上限：超过 60 条就把最老的挤掉', () => {
  清过程()
  for (let i = 0; i < 70; i += 1) {
    记子事件('c10', { kind: 'tool', 子id: 's' + i, 名: '工具' + i, 参: '{}' })
  }
  const t = 读过程('c10')
  assert.equal(t.工具们.length, 60)
  assert.equal(t.工具们[0].名, '工具10', '最老的那十条被挤掉了')
  assert.equal(t.工具们[59].名, '工具69')
})

test('仓有上限：超过 200 条就把最老的派活整个踢掉', () => {
  清过程()
  for (let i = 0; i < 210; i += 1) 记派活('p' + i, { kind: 'agent', 状态: '开始', 任务: '活' + i })
  assert.equal(读过程('p0'), null, '最老的那条该被踢掉')
  assert.equal(读过程('p9'), null)
  assert.notEqual(读过程('p10'), null, '第 11 条还在')
  assert.equal(读过程('p209').任务, '活209')
})

test('清过程：清完什么都不剩', () => {
  清过程()
  记派活('c11', { kind: 'agent', 状态: '开始', 任务: 'x' })
  assert.notEqual(读过程('c11'), null)
  清过程()
  assert.equal(读过程('c11'), null)
})
