// 通行证的回归测试（2026-12-12）
// 通行证是老大亲手给模型的权利：有通行证时越界不弹审批卡，但每一笔都留痕。
// 开源出去通行证是可选插件——没人调 开通行证，下面这些行为必须跟没有它时一模一样。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 做守门, 清放行 } from '../核心/守门.js'
import { 结果 } from '../核心/审批.js'
import {
  开通行证, 关通行证, 有通行证, 看通行证, 挂通行证留痕, 清通行证,
} from '../核心/通行证状态.js'
import { 安全检查, 挡宪法, 设允许根 } from '../核心/工具.js'

const 地盘 = 'E:\\长命\\工作篮'
const 允许根 = 'E:\\长命'
设允许根(允许根)

/** 一个记数的假审批器：问一次记一次。 */
function 假审批(答 = 结果.拒绝) {
  const 记 = { 问了几次: 0 }
  return { 记, 问: async () => { 记.问了几次 += 1; return 答 } }
}

test('默认没有通行证：越界照旧弹卡，被拒就拦', async () => {
  清通行证(); 清放行()
  assert.equal(有通行证(), false)
  const 审 = 假审批(结果.拒绝)
  const 守 = 做守门({ 地盘, 允许根, 审批: 审 })
  const 判 = await 守('write_file', { path: 'C:\\x.txt' })
  assert.equal(审.记.问了几次, 1, '弹了卡')
  assert.ok(String(判).includes('被拦住'))
})

test('有通行证：越界不弹卡，直接放行', async () => {
  清通行证(); 清放行()
  开通行证({ 分钟: 5, 原因: '要写账本' })
  const 审 = 假审批(结果.拒绝)
  const 守 = 做守门({ 地盘, 允许根, 审批: 审 })
  // 2026-12-13：通行证分支也回「放行 + 已批准凭据」，跟「允许一次」一个形状。
  const 判 = await 守('write_file', { path: 'C:\\x.txt' })
  assert.equal(判?.放行, true, '通行证期间应当直接放行')
  assert.equal(审.记.问了几次, 0, '一张卡都没弹')
  // 凭据也要交下去：工作台那一层认这个，才不会再另开一张 ask 卡（2026-12-13 修的同一个病根）。
  assert.ok(Array.isArray(判?.已批准) && 判.已批准.length > 0, '通行证放行也得把凭据交下去')
})

test('有通行证：每一笔越界照样留痕（放行不等于没记录）', async () => {
  清通行证(); 清放行()
  const 行们 = []
  挂通行证留痕((行) => 行们.push(行))
  开通行证({ 分钟: 5, 原因: '要写账本' })
  const 守 = 做守门({ 地盘, 允许根, 审批: 假审批(结果.拒绝) })
  await 守('write_file', { path: 'C:\\x.txt' })
  assert.equal(行们.length, 1)
  assert.equal(行们[0].动作, '通行证放行')
  assert.equal(行们[0].工具, 'write_file')
  assert.ok(Array.isArray(行们[0].路径们) && 行们[0].路径们.some((p) => String(p).toLowerCase().endsWith('x.txt')), '留痕里带着路径')
  assert.ok(typeof 行们[0].时 === 'string')
})

test('通行证只管越界：只读工具和地盘内的照旧不问', async () => {
  清通行证(); 清放行()
  开通行证({ 分钟: 5, 原因: 'x' })
  const 审 = 假审批(结果.拒绝)
  const 守 = 做守门({ 地盘, 允许根, 审批: 审 })
  assert.equal(await 守('read_file', { path: 'C:\\x' }), true)
  assert.equal(await 守('write_file', { path: 'E:\\长命\\工作篮\\a.txt' }), true)
  assert.equal(审.记.问了几次, 0)
})

test('关掉通行证：立刻恢复弹卡', async () => {
  清通行证(); 清放行()
  开通行证({ 分钟: 5, 原因: 'x' })
  关通行证()
  assert.equal(有通行证(), false)
  const 审 = 假审批(结果.拒绝)
  const 守 = 做守门({ 地盘, 允许根, 审批: 审 })
  const 判 = await 守('write_file', { path: 'C:\\x.txt' })
  assert.equal(审.记.问了几次, 1, '又弹卡了')
  assert.ok(String(判).includes('被拦住'))
})

test('到点自动失效：不用等插件的定时器', async () => {
  清通行证(); 清放行()
  开通行证({ 分钟: 0.0001, 原因: 'x' }) // 约 6 毫秒
  await new Promise((决) => setTimeout(决, 40))
  assert.equal(有通行证(), false)
  assert.equal(看通行证(), null)
})

test('分钟不是正数就按 5 分钟算（不许开出无限期的通行证）', () => {
  清通行证()
  const 张 = 开通行证({ 分钟: -3, 原因: 'x' })
  assert.equal(张.分钟, 5)
  assert.ok(张.到 > Date.now() + 4 * 60000 && 张.到 <= Date.now() + 5 * 60000)
})

test('留痕钩子抛了不连累放行', async () => {
  清通行证(); 清放行()
  挂通行证留痕(() => { throw new Error('审计写不下去') })
  开通行证({ 分钟: 5, 原因: 'x' })
  const 守 = 做守门({ 地盘, 允许根, 审批: 假审批(结果.拒绝) })
  const 判 = await 守('write_file', { path: 'C:\\x.txt' })
  assert.equal(判?.放行, true, '留痕钩子抛了也不该连累放行')
})

test('工具的安全检查：没有通行证时照旧拦', () => {
  清通行证(); 清放行()
  assert.throws(() => 安全检查('C:\\Windows\\x.txt'), /不在工作区里/)
})

test('工具的安全检查：有通行证时不拦', () => {
  清通行证(); 清放行()
  开通行证({ 分钟: 5, 原因: 'x' })
  assert.equal(安全检查('C:\\Windows\\x.txt'), 'C:\\Windows\\x.txt')
  关通行证()
  assert.throws(() => 安全检查('C:\\Windows\\x.txt'), /不在工作区里/)
})

test('宪法是硬闸：通行证管不着', () => {
  清通行证()
  开通行证({ 分钟: 5, 原因: 'x' })
  assert.throws(() => 挡宪法('C:\\随便\\宪法.md'), /宪法不许由工具写/)
  关通行证()
})
