// 可写根的回归测试（2026-12-12）
// 允许根管读（读随便），可写根管写：写落在可写根外面要点头。
// 最要紧的一条：没设可写根时，行为必须跟以前一模一样。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 做守门, 清放行, 像在写, 挑全部路径 } from '../核心/守门.js'
import { 结果 } from '../核心/审批.js'
import { 设可写根, 看可写根, 有可写根, 在可写根内, 清可写根 } from '../核心/可写根.js'
import { 开通行证, 关通行证, 挂通行证留痕, 清通行证 } from '../核心/通行证状态.js'

const 地盘 = 'E:\\长命\\工作篮'
const 允许根 = 'E:\\长命'
const 可写 = ['E:\\长命\\工作篮', 'E:\\长命\\家\\记忆', 'E:\\长命\\家\\自留地', 'E:\\长命\\家\\记忆\\人格']

function 假审批(答 = 结果.拒绝) {
  const 记 = { 问了几次: 0, 最后: null }
  return { 记, 问: async (请求) => { 记.问了几次 += 1; 记.最后 = 请求; return 答 } }
}

function 造(答) {
  清放行()
  const 审 = 假审批(答)
  return { 守: 做守门({ 地盘, 允许根, 审批: 审 }), 记: 审.记 }
}

test('没设可写根：往程序里写照旧不问（老行为一点不变）', async () => {
  清可写根(); 清通行证()
  assert.equal(有可写根(), false)
  const { 守, 记 } = 造(结果.拒绝)
  assert.equal(await 守('write_file', { path: 'E:\\长命\\程序\\核心\\压缩.js', content: 'x' }), true)
  assert.equal(记.问了几次, 0)
})

test('设了可写根：write_file 往程序里写要点头', async () => {
  清通行证(); 设可写根(可写)
  const { 守, 记 } = 造(结果.拒绝)
  const 判 = await 守('write_file', { path: 'E:\\长命\\程序\\核心\\压缩.js', content: 'x' })
  assert.equal(记.问了几次, 1, '弹了卡')
  assert.ok(String(判).includes('被拦住'))
  assert.ok(String(判).includes('压缩.js'), '理由里带着路径')
  assert.ok(String(记.最后.原因).includes('可写根'), '审批卡上写清了是可写根外面的写')
})

test('设了可写根：edit_file 改小宿主配置要点头', async () => {
  清通行证(); 设可写根(可写)
  const { 守, 记 } = 造(结果.拒绝)
  const 判 = await 守('edit_file', { path: 'E:\\长命\\小宿主\\配置.json', old_string: 'a', new_string: 'b' })
  assert.equal(记.问了几次, 1)
  assert.ok(String(判).includes('被拦住'))
})

test('写可写根里面：不弹卡', async () => {
  清通行证(); 设可写根(可写)
  const { 守, 记 } = 造(结果.拒绝)
  assert.equal(await 守('write_file', { path: 'E:\\长命\\工作篮\\a.txt', content: 'x' }), true)
  assert.equal(await 守('edit_file', { path: 'E:\\长命\\家\\记忆\\人格\\我.md', old_string: 'a', new_string: 'b' }), true)
  assert.equal(await 守('write_file', { path: 'E:\\长命\\家\\自留地\\日志\\x.log', content: 'x' }), true)
  assert.equal(记.问了几次, 0)
})

test('读不管可写根：读程序文件照旧不问', async () => {
  清通行证(); 设可写根(可写)
  const { 守, 记 } = 造(结果.拒绝)
  assert.equal(await 守('read_file', { path: 'E:\\长命\\程序\\核心\\压缩.js' }), true)
  assert.equal(await 守('search_text', { pattern: 'x', path: 'E:\\长命\\程序' }), true)
  assert.equal(记.问了几次, 0)
})

test('命令：跑测试、读代码不弹卡（不像在写）', async () => {
  清通行证(); 设可写根(可写)
  const { 守, 记 } = 造(结果.拒绝)
  assert.equal(await 守('run_command', { command: 'node --test E:\\长命\\程序\\测试\\压缩.test.mjs' }), true)
  assert.equal(await 守('run_command', { command: 'git -C E:\\长命 status --short' }), true)
  assert.equal(await 守('run_command', { command: 'Get-ChildItem E:\\长命\\程序' }), true)
  assert.equal(记.问了几次, 0)
})

test('命令：删程序里的文件要点头', async () => {
  清通行证(); 设可写根(可写)
  const { 守, 记 } = 造(结果.拒绝)
  const 判 = await 守('run_command', { command: 'del E:\\长命\\程序\\核心\\压缩.js' })
  assert.equal(记.问了几次, 1)
  assert.ok(String(判).includes('被拦住'))
})

test('命令：重定向写到小宿主要点头', async () => {
  清通行证(); 设可写根(可写)
  const { 守, 记 } = 造(结果.拒绝)
  const 判 = await 守('run_command', { command: 'echo x > E:\\长命\\小宿主\\配置.json' })
  assert.equal(记.问了几次, 1)
  assert.ok(String(判).includes('被拦住'))
})

test('命令：写到可写根里面不弹卡', async () => {
  清通行证(); 设可写根(可写)
  const { 守, 记 } = 造(结果.拒绝)
  assert.equal(await 守('run_command', { command: 'echo hi > E:\\长命\\工作篮\\a.txt' }), true)
  assert.equal(记.问了几次, 0)
})

test('run_background 同样守写闸', async () => {
  清通行证(); 设可写根(可写)
  const { 守, 记 } = 造(结果.拒绝)
  const 判 = await 守('run_background', { command: 'Remove-Item E:\\长命\\程序\\核心\\压缩.js' })
  assert.equal(记.问了几次, 1)
  assert.ok(String(判).includes('被拦住'))
})

test('批准之后放行一次', async () => {
  清通行证(); 设可写根(可写)
  const { 守, 记 } = 造(结果.允许一次)
  const 判 = await 守('write_file', { path: 'E:\\长命\\程序\\核心\\压缩.js', content: 'x' })
  // 2026-12-13：批准之后回的不再是裸 true，而是带凭据的「放行」——
  // 下层工作台靠这份凭据免得再问一遍（以前一次写弹两张卡）。
  assert.equal(判?.放行, true, '批准之后应该放行')
  assert.equal(记.问了几次, 1)
})

test('通行证期间：写可写根外面不弹卡，但留痕', async () => {
  清通行证(); 设可写根(可写)
  const 行们 = []
  挂通行证留痕((行) => 行们.push(行))
  开通行证({ 分钟: 5, 原因: '要改自己的闸' })
  const { 守, 记 } = 造(结果.拒绝)
  // 2026-12-13：通行证分支也回「放行 + 已批准凭据」，形状跟「允许一次」一致。
  const 判 = await 守('write_file', { path: 'E:\\长命\\程序\\核心\\压缩.js', content: 'x' })
  assert.equal(判?.放行, true, '通行证期间应当直接放行')
  assert.equal(记.问了几次, 0, '一张卡都没弹')
  assert.equal(行们.length, 1)
  assert.equal(行们[0].动作, '通行证放行')
  assert.ok(行们[0].路径们.some((p) => String(p).includes('压缩.js')))
  关通行证()
})

test('可写根名单本身：设、看、判、清', () => {
  清可写根()
  assert.deepEqual(看可写根(), [])
  assert.equal(在可写根内('C:\\随便'), true, '没设就不拦')
  设可写根(可写)
  assert.equal(有可写根(), true)
  assert.equal(看可写根().length, 4)
  assert.equal(在可写根内('E:\\长命\\工作篮\\a.txt'), true)
  assert.equal(在可写根内('E:\\长命\\程序\\核心\\压缩.js'), false)
  assert.equal(在可写根内('E:\\长命\\工作篮二号\\a.txt'), false, '前缀相同不算在里面')
  设可写根('不是数组')
  assert.equal(看可写根().length, 4, '传错类型就原样留着')
  清可写根()
  assert.equal(有可写根(), false)
})

test('像在写：认得出写，认不出读', () => {
  assert.equal(像在写('del E:\\x'), true)
  assert.equal(像在写('Remove-Item E:\\x'), true)
  assert.equal(像在写('Set-Content E:\\x'), true)
  assert.equal(像在写('echo x > E:\\x'), true)
  assert.equal(像在写('git checkout .'), true)
  assert.equal(像在写('npm install'), true)
  assert.equal(像在写('node --test E:\\长命\\程序\\测试\\x.test.mjs'), false)
  assert.equal(像在写('git status'), false)
  assert.equal(像在写('Get-ChildItem E:\\长命\\程序'), false)
  assert.equal(像在写(''), false)
})

test('挑全部路径：相对路径按地盘解析', () => {
  const 出 = 挑全部路径({ path: '..\\程序\\核心\\压缩.js' }, { 地盘 })
  assert.ok(出.some((p) => String(p).toLowerCase().includes('程序') && String(p).toLowerCase().endsWith('压缩.js')))
})
