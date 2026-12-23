// 验证回路（2026-12-23）：把「判失败」「干活收工判定」两个纯逻辑钉死，免得改循环时把验收回路改塌。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 判失败 } from '../核心/循环.js'
import { 造干活收工判定, 过critic, 拆步骤, 造任务头 } from '../核心/干活.js'

test('判失败：失败前缀认出来', () => {
  assert.equal(判失败('执行出错：xxx'), true)
  assert.equal(判失败('参数错了：缺 query'), true)
  assert.equal(判失败('被拦住了'), true)
  assert.equal(判失败('超时了'), true)
  assert.equal(判失败('没有这个工具'), true)
  assert.equal(判失败('（你叫停了）'), true)
})

test('判失败：退出码非零也算失败', () => {
  assert.equal(判失败('出\n（出错（码 1））\n（出错（码 1）·用了 2 秒）'), true)
  assert.equal(判失败('出错（码 7）'), true)
})

test('判失败：正常结果不算失败', () => {
  assert.equal(判失败('好，完成了'), false)
  assert.equal(判失败('（没搜到）'), false)
  assert.equal(判失败(''), false)
  assert.equal(判失败(null), false)
})

test('干活收工判定：还挂着工具调用不收工', async () => {
  const 判 = 造干活收工判定()
  const 果 = await 判({ 内容: '好', 调用: [{ id: 'x', type: 'function', function: {} }], 工具记录: [] })
  assert.deepEqual(果, { 收工: false })
})

test('干活收工判定：没改文件直接收工', async () => {
  const 判 = 造干活收工判定()
  const 果 = await 判({ 内容: '好', 调用: [], 工具记录: [{ 名: 'read_file', 失败: false }] })
  assert.equal(果.收工, true)
  assert.equal(果.回复, '好')
})

test('干活收工判定：改过文件没验证，拦下塞注入', async () => {
  const 判 = 造干活收工判定()
  const 果 = await 判({ 内容: '改好了', 调用: [], 工具记录: [{ 名: 'edit_file', 失败: false }] })
  assert.equal(果.收工, false)
  assert.equal(果.为什么, '改文件必验证')
  assert.match(果.注入, /先跑个命令确认没改坏/)
})

test('干活收工判定：改过且验证成功过，收工', async () => {
  const 判 = 造干活收工判定()
  const 果 = await 判({
    内容: '改好了', 调用: [],
    工具记录: [{ 名: 'edit_file', 失败: false }, { 名: 'run_command', 失败: false }],
  })
  assert.equal(果.收工, true)
})

test('干活收工判定：验证过但验证失败，不算验过', async () => {
  const 判 = 造干活收工判定()
  const 果 = await 判({
    内容: '改好了', 调用: [],
    工具记录: [{ 名: 'edit_file', 失败: false }, { 名: 'run_command', 失败: true }],
  })
  assert.equal(果.收工, false)
  assert.equal(果.为什么, '改文件必验证')
})

test('干活收工判定：最多拦两次，第三次放行', async () => {
  const 判 = 造干活收工判定()
  const 改过 = [{ 名: 'edit_file', 失败: false }]
  assert.equal((await 判({ 内容: '一', 调用: [], 工具记录: 改过 })).收工, false)
  assert.equal((await 判({ 内容: '二', 调用: [], 工具记录: 改过 })).收工, false)
  const 三 = await 判({ 内容: '三', 调用: [], 工具记录: 改过 })
  assert.equal(三.收工, true)
  assert.equal(三.回复, '三')
})

// —— 阶段2：critic 收口 ——

test('critic：PASS 放行', async () => {
  const 判 = await 过critic({ 内容: '改好了', 验收标准: '求和函数正确', 你说: '修求和', 调模型静: async () => 'PASS' })
  assert.equal(判.过, true)
})

test('critic：FAIL 拆出为什么', async () => {
  const 判 = await 过critic({ 内容: '改好了', 验收标准: '求和函数正确', 你说: '修求和', 调模型静: async () => 'FAIL 没跑测试，没法确认' })
  assert.equal(判.过, false)
  assert.equal(判.为什么, '没跑测试，没法确认')
})

test('critic：调模型静挂了兜底放行', async () => {
  const 判 = await 过critic({ 内容: '改好了', 验收标准: '求和函数正确', 你说: '修求和', 调模型静: async () => { throw new Error('挂了') } })
  assert.equal(判.过, true)
})

test('干活收工判定：干过活 + critic PASS → 收工', async () => {
  const 判 = 造干活收工判定({ 验收标准: '求和函数正确', 你说: '修求和', 调模型静: async () => 'PASS' })
  const 果 = await 判({ 内容: '改好了', 调用: [], 工具记录: [{ 名: 'edit_file', 失败: false }, { 名: 'run_command', 失败: false }] })
  assert.equal(果.收工, true)
})

test('干活收工判定：干过活 + critic FAIL → 拦，最多三次第四次放行', async () => {
  const 判 = 造干活收工判定({ 验收标准: '求和函数正确', 你说: '修求和', 调模型静: async () => 'FAIL 测试还没跑' })
  const 干过 = [{ 名: 'edit_file', 失败: false }, { 名: 'run_command', 失败: false }]
  assert.equal((await 判({ 内容: '一', 调用: [], 工具记录: 干过 })).为什么, 'critic 否决')
  assert.equal((await 判({ 内容: '二', 调用: [], 工具记录: 干过 })).收工, false)
  assert.equal((await 判({ 内容: '三', 调用: [], 工具记录: 干过 })).收工, false)
  const 四 = await 判({ 内容: '四', 调用: [], 工具记录: 干过 })
  assert.equal(四.收工, true)
})

test('干活收工判定：纯读不算干过活，不触发 critic', async () => {
  let 审过 = false
  const 判 = 造干活收工判定({ 验收标准: 'x', 你说: 'y', 调模型静: async () => { 审过 = true; return 'FAIL' } })
  const 果 = await 判({ 内容: '答案是 3', 调用: [], 工具记录: [{ 名: 'read_file', 失败: false }] })
  assert.equal(果.收工, true)
  assert.equal(审过, false)
})

// —— 阶段1：子目标（HiAgent）纯函数 ——

test('拆步骤：剥编号和列表符号', () => {
  assert.deepEqual(拆步骤('1. 建文件\n2. 写求和\n3. 跑测试'), ['建文件', '写求和', '跑测试'])
  assert.deepEqual(拆步骤('- 建文件\n- 写求和'), ['建文件', '写求和'])
  assert.deepEqual(拆步骤('* 建文件\n• 写求和'), ['建文件', '写求和'])
  assert.deepEqual(拆步骤('1) 建文件\n2) 写求和'), ['建文件', '写求和'])
})

test('拆步骤：空行和多余空白剥掉，空输入返回空', () => {
  assert.deepEqual(拆步骤('建文件\n\n\n写求和\n'), ['建文件', '写求和'])
  assert.deepEqual(拆步骤(''), [])
  assert.deepEqual(拆步骤(null), [])
})

test('造任务头：目标 + 验收标准 + 计划，无已完成段', () => {
  const 头 = 造任务头({ 你说: '修求和函数', 验收标准: '求和(2,3)=5', 步骤们: ['建文件', '写求和', '跑测试'] })
  assert.match(头, /【任务】修求和函数/)
  assert.match(头, /【验收标准】求和\(2,3\)=5/)
  assert.match(头, /1\. 建文件/)
  assert.match(头, /3\. 跑测试/)
  assert.doesNotMatch(头, /已完成/)
})

test('造任务头：带已完成摘要', () => {
  const 头 = 造任务头({ 你说: '修求和', 验收标准: '对', 步骤们: ['建文件', '写求和'], 摘要们: ['第 1 步：建好了'] })
  assert.match(头, /已完成/)
  assert.match(头, /第 1 步：建好了/)
})
