// 目标模式（2026-12-24）：主脑定目标 → 拆计划 → 一步步干 → 逐条打勾。
//
// 这条钉住两件事：
//   一、目标.js 的算账（纯函数）：步骤状态、没做成不进「已完成」、计划外的步骤能补行；
//   二、历史投影：账本里的 目标/开|步|验|收 翻成一张目标卡，挂在它后面那条回复的最前面。
//      为什么要测第二条：只发事件的话刷新页面就没了；落账本能靠投影还原，
//      这条纪律跟「刷新能还原」一致。

import test from 'node:test'
import assert from 'node:assert/strict'
import { 算目标, 步记号, 步态, 汇总文 } from '../../小宿主/界面/src/目标.js'
import { 原生会话 } from '../核心/会话.js'
import { 投影历史 } from '../../小宿主/宿主/历史投影.js'

test('空事件：不算有目标，界面据此不画卡', () => {
  assert.equal(算目标([]).有, false)
  assert.equal(算目标(null).有, false)
  assert.equal(算目标(undefined).有, false)
  assert.equal(算目标([{ 段: '不认识' }]).有, false, '认不出的段不能算有目标')
})

test('开 + 步：计划列出来，逐步打勾', () => {
  const 卡 = 算目标([
    { 段: '开', 目标: '把流改得能看', 验收标准: '刷新后过程还在', 步骤们: ['修工具卡合并', '修共执行秒数', '接上 agent 事件'] },
    { 段: '步', 序: 1, 步: '修工具卡合并', 状态: '开始' },
    { 段: '步', 序: 1, 步: '修工具卡合并', 状态: '完成', 摘要: '第 1 步：改完了' },
    { 段: '步', 序: 2, 步: '修共执行秒数', 状态: '开始' },
  ])
  assert.equal(卡.有, true)
  assert.equal(卡.目标, '把流改得能看')
  assert.equal(卡.验收标准, '刷新后过程还在')
  assert.equal(卡.步骤们.length, 3)
  assert.equal(卡.步骤们[0].状态, 步态.完成)
  assert.equal(卡.步骤们[0].摘要, '第 1 步：改完了')
  assert.equal(卡.步骤们[1].状态, 步态.跑着)
  assert.equal(卡.步骤们[2].状态, 步态.没轮到, '没轮到的那步还是空')
  assert.deepEqual(卡.统计, { 总: 3, 完成: 1, 没做成: 0, 跑着: 1 })
  assert.equal(卡.态, '跑着', '还没收工')
})

test('没做成的一步：画 ✗，不进「做完」的数', () => {
  const 卡 = 算目标([
    { 段: '开', 目标: 'x', 验收标准: 'y', 步骤们: ['甲', '乙'] },
    { 段: '步', 序: 1, 步: '甲', 状态: '完成', 摘要: '成了' },
    { 段: '步', 序: 2, 步: '乙', 状态: '没做成', 摘要: '验收员否决了' },
  ])
  assert.equal(卡.步骤们[1].状态, 步态.没做成)
  assert.equal(步记号(卡.步骤们[1].状态), '✗', '没做成不能画成 ✓')
  assert.equal(卡.统计.完成, 1, '没做成的不算做完')
  assert.equal(卡.统计.没做成, 1)
})

test('计划里没有的步骤（计划封顶 40 之后超出来的）：自己补一行，不丢', () => {
  const 卡 = 算目标([
    { 段: '开', 目标: 'x', 验收标准: 'y', 步骤们: ['甲'] },
    { 段: '步', 序: 41, 步: '第四十一步', 状态: '开始' },
  ])
  assert.equal(卡.步骤们.length, 2)
  assert.equal(卡.步骤们[1].序, 41)
  assert.equal(卡.步骤们[1].步, '第四十一步')
  assert.equal(卡.步骤们[1].状态, 步态.跑着)
})

test('步的序乱序到达：按序排，不按到达顺序', () => {
  const 卡 = 算目标([
    { 段: '开', 目标: 'x', 验收标准: 'y', 步骤们: [] },
    { 段: '步', 序: 3, 步: '丙', 状态: '开始' },
    { 段: '步', 序: 1, 步: '甲', 状态: '开始' },
  ])
  assert.deepEqual(卡.步骤们.map((s) => s.序), [1, 3])
})

test('验 + 收：整件事的态', () => {
  const 过 = 算目标([
    { 段: '开', 目标: 'x', 验收标准: 'y', 步骤们: ['甲'] },
    { 段: '验', 过: true, 为什么: '' },
    { 段: '收', 回复: '干完了' },
  ])
  assert.equal(过.完了, true)
  assert.equal(过.态, '完成')
  assert.equal(过.回复, '干完了')

  const 否 = 算目标([
    { 段: '开', 目标: 'x', 验收标准: 'y', 步骤们: ['甲'] },
    { 段: '验', 过: false, 为什么: '还差一处没改' },
    { 段: '收', 回复: '差不多完了' },
  ])
  assert.equal(否.态, '没成', '验收没过就是没成，不能画成完成')
  assert.equal(否.验收.为什么, '还差一处没改')
})

test('没有「开」就先到了步/验/收：照样算有目标，不把这几步丢了', () => {
  const 卡 = 算目标([
    { 段: '步', 序: 1, 步: '甲', 状态: '完成', 摘要: '成了' },
    { 段: '收', 回复: '完了' },
  ])
  assert.equal(卡.有, true)
  assert.equal(卡.步骤们.length, 1)
  assert.equal(卡.完了, true)
})

test('步记号和汇总文', () => {
  assert.equal(步记号(步态.完成), '✓')
  assert.equal(步记号(步态.跑着), '●')
  assert.equal(步记号(步态.没做成), '✗')
  assert.equal(步记号(步态.没轮到), '○')
  assert.equal(汇总文({ 总: 4, 完成: 2, 没做成: 1, 跑着: 0 }), '做完 2 · 没做成 1 · 共 4 步')
  assert.equal(汇总文({ 总: 3, 完成: 0, 没做成: 0, 跑着: 1 }), '在跑 1 · 共 3 步')
})

test('历史投影：账本里的目标事件翻成目标卡，挂在后面那条回复的最前面', () => {
  const 会 = new 原生会话('目标')
  会.append('user/message', { content: [{ type: 'text', text: '把流改得能看' }] })
  会.append('目标/开', { 目标: '把流改得能看', 验收标准: '刷新后还在', 步骤们: ['甲', '乙'] })
  会.append('目标/步', { 序: 1, 步: '甲', 状态: '开始' })
  会.append('目标/步', { 序: 1, 步: '甲', 状态: '完成', 摘要: '成了' })
  会.append('assistant/message', { message: { content: [{ type: 'text', text: '干完了' }] } })
  会.append('目标/验', { 过: true, 为什么: '' })
  会.append('目标/收', { 回复: '干完了' })

  const 果 = 投影历史(会, () => '2026-12-24')
  const 我的 = 果.messages.find((m) => m.role === 'assistant')
  assert.ok(我的, '投影里应该有长命那条回复')
  const 卡 = 我的.parts.find((p) => p.type === 'goal')
  assert.ok(卡, '回复里应该带一张目标卡')
  assert.equal(我的.parts[0].type, 'goal', '目标卡得排在最前面，它是这一轮的头')
  const 算 = 算目标(卡.事件们)
  assert.equal(算.目标, '把流改得能看')
  assert.equal(算.步骤们.length, 2)
  assert.equal(算.步骤们[0].状态, 步态.完成)
  assert.equal(算.完了, true)
  assert.equal(算.态, '完成')
})

test('历史投影：这一轮没出任何回复，目标卡也不能凭空消失', () => {
  const 会 = new 原生会话('目标2')
  会.append('user/message', { content: [{ type: 'text', text: '干活' }] })
  会.append('目标/开', { 目标: '干活', 验收标准: '干完', 步骤们: ['甲'] })
  会.append('目标/步', { 序: 1, 步: '甲', 状态: '开始' })
  const 果 = 投影历史(会, () => '2026-12-24')
  const 带卡 = 果.messages.find((m) => (m.parts ?? []).some((p) => p.type === 'goal'))
  assert.ok(带卡, '没有回复也要自己起一条把目标卡挂上')
})

test('历史投影：目标步的提示不画成消息——只在目标卡上打勾', () => {
  // 2026-12-25：目标模式每一步都会 append 一条 user/message（【现在只干第 N 步…】），
  // 以前那条就画成「用户」气泡了。现在带 目标步 记号，投影直接跳过它。
  const 会 = new 原生会话('目标3')
  会.append('user/message', { content: [{ type: 'text', text: '把这件事一步步干完' }] })
  会.append('目标/开', { 目标: '把这件事一步步干完', 验收标准: '干完', 步骤们: ['甲', '乙'] })
  会.append('user/message', { message: { content: [{ type: 'text', text: '【现在只干第 1 步，干完这一步就停】甲' }] }, 目标步: true })
  会.append('目标/步', { 序: 1, 步: '甲', 状态: '完成', 摘要: '成了' })
  会.append('assistant/message', { message: { content: [{ type: 'text', text: '干完了' }] } })

  const 果 = 投影历史(会, () => '2026-12-25')
  const 用户们 = 果.messages.filter((m) => m.role === 'user')
  assert.equal(用户们.length, 1, '目标步那条提示不该画成用户消息')
  assert.ok(!JSON.stringify(果.messages).includes('现在只干第 1 步'), '投影里不该出现这句提示')
  const 带卡 = 果.messages.find((m) => (m.parts ?? []).some((p) => p.type === 'goal'))
  assert.ok(带卡, '目标卡还在')
})
