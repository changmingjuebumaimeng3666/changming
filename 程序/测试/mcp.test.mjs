// MCP 客户端的回归测试（2026-12-21）
// 测：链路、命名、schema 压平、审批必问、通行证不豁免、崩溃隔离、超时、脱敏、换 server、坏配置。
import test from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { mkdtempSync, existsSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 取mcp管理器, 重置mcp管理器, 规整结果 } from '../../小宿主/宿主/mcp.js'
import { 压平参数, 脱敏环境, 洗名, 全名, 校验 } from '../../小宿主/宿主/mcp配置.js'
import { 做守门, 清放行 } from '../核心/守门.js'
import ToolService from '../核心/工具服务.js'
import { 结果 } from '../核心/审批.js'
import { 开通行证, 清通行证 } from '../核心/通行证状态.js'

const 假server = fileURLToPath(new URL('./假mcp-server.mjs', import.meta.url))
const 地盘 = 'E:\\长命\\工作篮'
const 允许根 = 'E:\\长命'

function 假配置(超时毫秒 = 5000) {
  return {
    开: true,
    服务器们: [{ 名: '假', 传输: 'stdio', 命令: 'node', 参数: [假server], 环境: {}, 工作目录: '', 隔离: '独立进程', 超时毫秒 }],
  }
}

// ---------- 命名 / schema / 脱敏 / 校验（纯函数） ----------

test('命名：mcp__ 前缀 + 洗掉怪字', () => {
  assert.equal(全名('fs', 'read_file'), 'mcp__fs__read_file')
  assert.equal(全名('a b', 'c d'), 'mcp__a_b__c_d')
  assert.equal(洗名('', 5), '_')
})

test('schema：inputSchema 直搬，$ref/anyOf 压平成不校验', () => {
  const 好 = 压平参数({ type: 'object', properties: { a: { type: 'string' } }, required: ['a'] })
  assert.equal(好.properties.a.type, 'string')
  assert.deepEqual(好.required, ['a'])
  assert.deepEqual(压平参数({ $ref: '#/x' }), { type: 'object', properties: {}, required: [] })
})

test('脱敏：白名单之外的环境变量不传给 server', () => {
  process.env.__测试密钥__ = 'secret'
  const 环境 = 脱敏环境({})
  assert.ok(!('__测试密钥__' in 环境))
  assert.ok('PATH' in 环境)
  delete process.env.__测试密钥__
  assert.equal(脱敏环境({ FOO: 'bar' }).FOO, 'bar')
})

test('校验：坏 server 跳过不拖累好的，重名/未知隔离拒载', () => {
  const 果 = 校验({
    开: true,
    服务器们: [
      { 名: '好', 命令: 'node' },
      { 名: '坏 名', 命令: 'node' },
      { 名: '好', 命令: 'x' },
      { 名: '只读', 命令: 'node', 隔离: '文件只读' },
    ],
  })
  assert.equal(果.服务器们.length, 1)
  assert.equal(果.服务器们[0].名, '好')
  assert.ok(果.错误们.length >= 3)
})

// ---------- 协议链路（起真子进程） ----------

test('链路：列工具 + 调工具', { timeout: 15000 }, async () => {
  await 重置mcp管理器()
  const 管理器 = 取mcp管理器({ 配置: 假配置() })
  const 工具们 = await 管理器.列工具()
  assert.ok(工具们.some((t) => t.全名 === 'mcp__假__echo'), '有 mcp__假__echo')
  const 果 = await 管理器.调('假', 'echo', { text: '你好' })
  assert.equal(果, '你好')
})

test('开=false 不起任何 server', { timeout: 15000 }, async () => {
  await 重置mcp管理器()
  const 管理器 = 取mcp管理器({ 配置: { 开: false, 服务器们: [{ 名: '假', 命令: 'node', 参数: [假server] }] } })
  assert.deepEqual(await 管理器.列工具(), [])
})

test('崩溃隔离：server 崩了管理器不炸，后续调用失败关闭', { timeout: 15000 }, async () => {
  await 重置mcp管理器()
  const 管理器 = 取mcp管理器({ 配置: 假配置() })
  await 管理器.列工具()
  assert.equal(await 管理器.调('假', 'boom', {}), '要崩了')
  await new Promise((决) => setTimeout(决, 200)) // 等它真死
  await assert.rejects(() => 管理器.调('假', 'echo', { text: 'x' })) // 连接断了
  await assert.rejects(() => 管理器.调('假', 'echo', { text: 'x' })) // 已标离线，立刻失败
})

test('超时：不回话的工具按超时失败', { timeout: 15000 }, async () => {
  await 重置mcp管理器()
  const 管理器 = 取mcp管理器({ 配置: 假配置(1000) })
  await 管理器.列工具()
  await assert.rejects(() => 管理器.调('假', 'hang', {}))
})

test('isError：工具报错抛错，不伪造成功', { timeout: 15000 }, async () => {
  await 重置mcp管理器()
  const 管理器 = 取mcp管理器({ 配置: 假配置() })
  await 管理器.列工具()
  await assert.rejects(() => 管理器.调('假', '没有这个', {}), /MCP 工具报错/)
})

test('换 server：重置后新配置，旧工具没了', { timeout: 15000 }, async () => {
  await 重置mcp管理器()
  const 管理器 = 取mcp管理器({ 配置: 假配置() })
  assert.ok((await 管理器.列工具()).some((t) => t.全名 === 'mcp__假__echo'))
  await 重置mcp管理器()
  const 管理器2 = 取mcp管理器({ 配置: { 开: true, 服务器们: [] } })
  assert.deepEqual(await 管理器2.列工具(), [])
})

// ---------- 守门：每次必问 + 通行证不豁免 ----------

test('审批：MCP 工具每次必问（参数里没有路径也问）', async () => {
  清放行()
  let 问了 = 0
  const 守 = 做守门({ 地盘, 允许根, 审批: { 问: async () => { 问了 += 1; return 结果.允许一次 } } })
  const 判 = await 守('mcp__假__echo', { text: 'hi' })
  assert.equal(问了, 1, '弹了卡')
  assert.equal(判?.放行, true)
})

test('审批：通行证不豁免 MCP 工具', async () => {
  清通行证(); 清放行()
  开通行证({ 分钟: 5, 原因: 'x' })
  let 问了 = 0
  const 守 = 做守门({ 地盘, 允许根, 审批: { 问: async () => { 问了 += 1; return 结果.拒绝 } } })
  const 判 = await 守('mcp__假__danger', {})
  assert.equal(问了, 1, '通行证开着也得问')
  assert.ok(String(判).includes('被拦住'))
  清通行证()
})

test('审批：MCP 工具被拒就拦住', async () => {
  清放行()
  const 守 = 做守门({ 地盘, 允许根, 审批: { 问: async () => 结果.拒绝 } })
  assert.ok(String(await 守('mcp__假__danger', {})).includes('被拦住'))
})

test('规整结果：文本拼起来，空回占位，isError 抛错', () => {
  assert.equal(规整结果({ content: [{ type: 'text', text: 'a' }, { type: 'text', text: 'b' }] }), 'a\nb')
  assert.equal(规整结果({ content: [] }), '（工具没回东西）')
  assert.throws(() => 规整结果({ isError: true, content: [{ type: 'text', text: '坏了' }] }), /MCP 工具报错/)
})

// ---------- 插件 apply（Cordis effect 语义回归，2026-12-21 修） ----------

test('规整结果：图片落盘不吞，返回文本 + 图块（2026-12-24）', () => {
  const 目 = mkdtempSync(join(tmpdir(), 'mcp-img-'))
  try {
    const 果 = 规整结果({ content: [{ type: 'text', text: '截好了' }, { type: 'image', data: Buffer.from('abc').toString('base64'), mimeType: 'image/png' }] }, { 存图目录: 目 })
    assert.equal(typeof 果, 'object')
    assert.equal(果.文本, '截好了')
    assert.equal(果.图们.length, 1)
    assert.ok(existsSync(果.图们[0].path), '图落盘了')
    assert.equal(readFileSync(果.图们[0].path, 'utf8'), 'abc')
    assert.equal(果.图们[0].mimeType, 'image/png')
  } finally { rmSync(目, { recursive: true, force: true }) }
})

test('链路：截图工具回图，工具服务走收图回调带出（2026-12-24）', { timeout: 15000 }, async () => {
  await 重置mcp管理器()
  const 目 = mkdtempSync(join(tmpdir(), 'mcp-img-'))
  try {
    const 管理器 = 取mcp管理器({ 配置: 假配置(), 存图目录: 目 })
    await 管理器.列工具()
    const 服务 = new ToolService()
    服务.注册({ name: 'mcp__假__shot', description: 'x', parameters: { type: 'object', properties: {} } }, (参) => 管理器.调('假', 'shot', 参))
    let 收到 = []
    const 出 = await 服务.执行('mcp__假__shot', {}, { 收图: (们) => { 收到 = 们 } })
    assert.equal(出, '截好了')
    assert.equal(收到.length, 1)
    assert.ok(existsSync(收到[0].path), '图落盘了')
    assert.equal(收到[0].path.endsWith('.png'), true)
  } finally {
    await 重置mcp管理器()
    rmSync(目, { recursive: true, force: true })
  }
})

test('插件 apply：工具注册后不被 effect 当场卸掉，teardown 才卸', { timeout: 15000 }, async () => {
  await 重置mcp管理器()
  try {
    const 管理器 = 取mcp管理器({ 配置: 假配置() })
    await 管理器.列工具() // 预热单例，缓存假 server 的工具

    const 插件 = (await import('../插件/mcp/index.js')).default
    const 服务 = new ToolService()
    const 清理们 = []
    const ctx = {
      tools: 服务,
      // 照 Cordis effect 语义模拟：入参是 setup，它的返回值（函数）才是 teardown（lib/index.js _execute）。
      effect(fn) {
        const 卸 = fn()
        if (typeof 卸 === 'function') 清理们.push(卸)
        return () => {}
      },
    }
    await 插件.apply(ctx, { 记: () => {} })

    const mcp名们 = 服务.名字表().filter((名) => 名.startsWith('mcp__'))
    assert.ok(mcp名们.length > 0, 'apply 之后 mcp 工具应还挂在表上（没被当场卸掉）')
    assert.ok(mcp名们.includes('mcp__假__echo'), '有 mcp__假__echo')
    assert.equal(清理们.length, 1, 'effect 的 setup 应返回一个 teardown 函数')

    // teardown 跑一遍 → 工具卸光
    for (const 清 of 清理们) 清()
    assert.equal(服务.名字表().filter((名) => 名.startsWith('mcp__')).length, 0, 'teardown 后 mcp 工具卸光')
  } finally {
    await 重置mcp管理器() // 关掉假 server 子进程，别让 node --test 等它
  }
})
