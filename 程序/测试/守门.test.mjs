// 守门的回归测试（2026-12-10）
// 测两件事：挑外部路径认不认得准越界，做守门该放行就放行、该拦就拦。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 挑外部路径, 做守门, 清放行 } from '../核心/守门.js'
import { 结果 } from '../核心/审批.js'

const 地盘 = 'E:\\长命\\工作篮'
const 允许根 = 'E:\\长命'

test('挑外部路径：认出 C 盘的越界路径', () => {
  const 出 = 挑外部路径({ path: 'C:\\Users\\x\\a.txt' }, { 地盘, 允许根 })
  assert.equal(出.length, 1)
  assert.ok(出[0].toLowerCase().includes('c:\\users\\x\\a.txt'))
})

test('挑外部路径：地盘内的路径不算越界', () => {
  const 出 = 挑外部路径({ path: 'E:\\长命\\工作篮\\a.txt' }, { 地盘, 允许根 })
  assert.deepEqual(出, [])
})

test('挑外部路径：允许根内但地盘外的路径也不算越界', () => {
  const 出 = 挑外部路径({ path: 'E:\\长命\\家\\记忆\\x.md' }, { 地盘, 允许根 })
  assert.deepEqual(出, [])
})

test('挑外部路径：URL 不判越界（别把 http:// 当盘符）', () => {
  const 出 = 挑外部路径({ url: 'http://example.com/a' }, { 地盘, 允许根 })
  assert.deepEqual(出, [])
})

test('挑外部路径：正文里提到的路径不扫（只扫路径类参数）', () => {
  const 出 = 挑外部路径({ 正文: '我记得 C:\\temp\\x.txt 里有个东西' }, { 地盘, 允许根 })
  assert.deepEqual(出, [])
})

test('挑外部路径：命令里的越界路径要扫', () => {
  const 出 = 挑外部路径({ command: 'dir C:\\temp' }, { 地盘, 允许根 })
  assert.equal(出.length, 1)
})

test('挑外部路径：..\\ 相对路径越界也要拦', () => {
  const 出 = 挑外部路径({ path: '..\\..\\x.txt' }, { 地盘, 允许根 })
  assert.ok(出.length >= 1)
})

test('做守门：只读工具直接放行，不问人', async () => {
  清放行()
  const 守 = 做守门({ 地盘, 允许根, 审批: { 问: async () => 结果.允许一次 } })
  assert.equal(await 守('read_file', { path: 'C:\\x' }), true)
})

test('做守门：地盘内写文件直接放行', async () => {
  清放行()
  const 守 = 做守门({ 地盘, 允许根, 审批: { 问: async () => 结果.允许一次 } })
  assert.equal(await 守('write_file', { path: 'E:\\长命\\工作篮\\a.txt' }), true)
})

test('做守门：越界路径批准后放行一次', async () => {
  清放行()
  const 守 = 做守门({ 地盘, 允许根, 审批: { 问: async () => 结果.允许一次 } })
  assert.equal(await 守('write_file', { path: 'C:\\x.txt' }), true)
})

test('做守门：越界路径被拒就拦住，返回理由', async () => {
  清放行()
  const 守 = 做守门({ 地盘, 允许根, 审批: { 问: async () => 结果.拒绝 } })
  const 判 = await 守('write_file', { path: 'C:\\x.txt' })
  assert.equal(typeof 判, 'string')
  assert.ok(判.includes('被拦住'))
})

test('做守门：无人应答也拦（失败关闭）', async () => {
  清放行()
  const 守 = 做守门({ 地盘, 允许根, 审批: { 问: async () => 结果.无人应答 } })
  const 判 = await 守('write_file', { path: 'C:\\x.txt' })
  assert.equal(typeof 判, 'string')
})

test('做守门：地盘外的可执行也要拦（2026-12-11 修的洞）', async () => {
  清放行()
  const 守 = 做守门({ 地盘, 允许根, 审批: { 问: async () => 结果.拒绝 } })
  const 判 = await 守('run_command', { command: 'C:\\x.exe' })
  assert.equal(typeof 判, 'string')
  assert.ok(判.includes('被拦住'))
})

test('做守门：地盘外的 .cmd 也要拦（以前这类整条放过）', async () => {
  清放行()
  const 守 = 做守门({ 地盘, 允许根, 审批: { 问: async () => 结果.拒绝 } })
  const 判 = await 守('run_command', { command: 'D:\\工具\\清理.cmd' })
  assert.equal(typeof 判, 'string')
  assert.ok(判.includes('被拦住'))
})

test('做守门：允许根里的可执行照常放过（不折腾日常）', async () => {
  清放行()
  const 守 = 做守门({ 地盘, 允许根, 审批: { 问: async () => 结果.拒绝 } })
  assert.equal(await 守('run_command', { command: 'E:\\长命\\程序\\工具\\启动.cmd' }), true)
})
