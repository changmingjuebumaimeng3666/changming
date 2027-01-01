// 固定结构 + JSON Schema 校验（2027-01-01）
//
// 钉住三件事：
//   一、造出来的结果字段固定、缺什么给什么（脚本读起来不用判存在性）；
//   二、字段只增不改的纪律靠「键的顺序与名字」钉住；
//   三、schema 校验器：认得的真校，不认得的**报出来**——不许装作验过了。

import test from 'node:test'
import assert from 'node:assert/strict'
import { 造结果, 造汇总, 造验收, 版本 } from '../核心/输出.js'
import { 校, 读schema, 讲毛病 } from '../核心/schema.js'
import { join } from 'node:path'
import { 长命根 } from './端到端-公共.mjs'

test('造结果：空的也给一份完整结构（字段一个不少）', () => {
  const 体 = 造结果({})
  for (const 名 of ['版本', '工具', '任务', '档', '状态', '退出码', '失败原因', '答复', '产物',
    '验收', '判据', '花费', '用量', '耗时秒', '轮数', '工具调用', '审批', '运行号', '会话号', '记录', '指针']) {
    assert.ok(Object.prototype.hasOwnProperty.call(体, 名), '少了字段：' + 名)
  }
  assert.equal(体.版本, 版本)
  assert.equal(体.工具, '跑一轮')
  assert.equal(体.退出码, 0)
  assert.equal(体.失败原因, null)
  assert.deepEqual(体.产物, [])
  assert.equal(体.验收, null)
  assert.equal(体.指针 && typeof 体.指针, 'object')
})

test('造结果：键的顺序固定（外面脚本按顺序读也没关系，JSON 也稳定）', () => {
  const 键 = Object.keys(造结果({}))
  assert.equal(键[0], '版本')
  assert.equal(键[1], '工具')
  assert.equal(键[2], '任务')
  assert.equal(键[键.length - 1], '指针')
})

test('造结果：缺的东西给默认值，不给 undefined', () => {
  const 体 = 造结果({ 退出码: 3, 答复: '好了' })
  assert.equal(体.退出码, 3)
  assert.equal(体.答复, '好了')
  assert.equal(体.耗时秒, 0)
  assert.equal(体.轮数, 0)
  assert.equal(体.审批.请求, 0)
  assert.equal(体.用量.命中, 0)
})

test('造结果：花费里已花取得到今日（宿主只给今日也能对上）', () => {
  const 体 = 造结果({ 花费: { 本次: 0.5, 今日: 3 } })
  assert.equal(体.花费.本次, 0.5)
  assert.equal(体.花费.今日, 3)
  assert.equal(体.花费.已花, 3, '已花没给就按今日算')
  assert.equal(体.花费.上限, 0)
})

test('造结果：超预算那种花费原样带过来（已花/上限）', () => {
  const 体 = 造结果({ 花费: { 已花: 9, 上限: 8 } })
  assert.equal(体.花费.已花, 9)
  assert.equal(体.花费.上限, 8)
})

test('造验收：没有判据就是 null；有一份就规整成固定形状', () => {
  assert.equal(造验收(null), null)
  const 验 = 造验收({ 过: false, 总: 2, 过数: 1, 条目们: [{ 说明: 'a', 命令: 'x', 期望退出码: 0, 实际退出码: 1, 过了: false, 原因: '退出码是 1' }] })
  assert.equal(验.过, false)
  assert.equal(验.总, 2)
  assert.equal(验.条目们[0].实际退出码, 1)
  assert.equal(验.条目们[0].过了, false)
})

test('造汇总：排队那一份，每条任务带序', () => {
  const 汇 = 造汇总({ 总: 2, 成: 1, 败: 1, 退出码: 8, 家目录: 'C:/x', 任务们: [{ 任务: '甲', 退出码: 0 }, { 任务: '乙', 退出码: 1 }] })
  assert.equal(汇.工具, '排队')
  assert.equal(汇.总, 2)
  assert.equal(汇.退出码, 8)
  assert.equal(汇.任务们.length, 2)
  assert.equal(汇.任务们[0].序, 1)
  assert.equal(汇.任务们[1].序, 2)
  assert.equal(汇.任务们[0].工具, '跑一轮', '每条任务跟跑一轮是同一个形状')
  assert.equal(汇.任务们[1].退出码, 1)
})

test('schema 校：类型不对要说清在哪儿', () => {
  const 果 = 校({ 名: 1 }, { type: 'object', properties: { 名: { type: 'string' } } })
  assert.equal(果.过, false)
  assert.equal(果.毛病们.length, 1)
  assert.equal(果.毛病们[0].路, '$.名')
  assert.match(果.毛病们[0].说, /该是 string/)
})

test('schema 校：少字段、多字段都要抓出来', () => {
  const 少 = 校({ a: 1 }, { type: 'object', required: ['a', 'b'], properties: { a: { type: 'number' } } })
  assert.equal(少.过, false)
  assert.match(讲毛病(少), /少了这个字段/)
  const 多 = 校({ a: 1, b: 2 }, { type: 'object', properties: { a: { type: 'number' } }, additionalProperties: false })
  assert.equal(多.过, false)
  assert.match(讲毛病(多), /多出来的字段/)
})

test('schema 校：enum / minimum / items 都认', () => {
  assert.equal(校({ 工具: '排队' }, { type: 'object', properties: { 工具: { enum: ['排队'] } } }).过, true)
  assert.equal(校({ 工具: '别的' }, { type: 'object', properties: { 工具: { enum: ['排队'] } } }).过, false)
  assert.equal(校({ n: 0 }, { type: 'object', properties: { n: { type: 'integer', minimum: 1 } } }).过, false)
  assert.equal(校({ 们: ['a', 2] }, { type: 'object', properties: { 们: { type: 'array', items: { type: 'string' } } } }).过, false)
})

test('schema 校：类型里带 null 的字段，null 不用往里看', () => {
  const 表 = { type: 'object', properties: { 验收: { type: ['object', 'null'], required: ['过'], properties: { 过: { type: 'boolean' } } } } }
  assert.equal(校({ 验收: null }, 表).过, true, 'null 是允许的')
  assert.equal(校({ 验收: { 过: true } }, 表).过, true)
  assert.equal(校({ 验收: { 过: 'x' } }, 表).过, false)
})

test('schema 校：不认识的关键字要报出来，不许装作验过了', () => {
  const 果 = 校({ a: 1 }, { type: 'object', anyOf: [{ type: 'object' }] })
  assert.equal(果.过, false)
  assert.match(讲毛病(果), /不会验这个关键字：anyOf/)
})

test('schema 校：注解类关键字（title/description）不算毛病', () => {
  const 果 = 校({ a: 1 }, { $schema: 'x', title: 't', description: 'd', type: 'object' })
  assert.equal(果.过, true)
})

test('读schema：内置那两份读得出来，而且校得过我们造的结果', () => {
  const 结果表 = 读schema(join(长命根, '程序', '工具', '输出.schema.json'))
  const 汇总表 = 读schema(join(长命根, '程序', '工具', '输出-排队.schema.json'))
  assert.equal(校(造结果({ 状态: '完成', 退出码: 0, 任务: 'x' }), 结果表).过, true, '结果结构跟内置 schema 对得上')
  const 汇 = 造汇总({ 总: 1, 成: 1, 败: 0, 退出码: 0, 家目录: 'C:/x', 任务们: [{ 任务: '甲', 退出码: 0 }] })
  assert.equal(校(汇, 汇总表).过, true, '汇总结构跟内置 schema 对得上')
})

test('读schema：文件不在要报错，不装作没有 schema', () => {
  assert.throws(() => 读schema(join(长命根, '程序', '工具', '没有这个.schema.json')), /不在/)
})
