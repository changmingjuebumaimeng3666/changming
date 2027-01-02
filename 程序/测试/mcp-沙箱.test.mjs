// MCP 的「文件只读」档（2027-01-02）
//
// 验的是真事：把一个外来 MCP server 包进 启动器-沙箱.exe 的「文件只读」档。
//   · stdio 管道能穿过执行器（协议还在，工具调得动）——MCP 就靠这个活着。
//   · 读不设限、网络不设限（server 大多要联网；文件沙箱本来就不挡网络）。
//   · 写只许它自己的私有临时区；写到别处要挡住。
// 失败关闭：拿不到执行器就不起这一档，不静默退回「独立进程」。
import test from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { mkdtempSync, mkdirSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { 取mcp管理器, 重置mcp管理器 } from '../../小宿主/宿主/mcp.js'
import { 组传输参数 } from '../../小宿主/宿主/mcp配置.js'

const 假server = fileURLToPath(new URL('./假mcp-写文件.mjs', import.meta.url))
const 程序根 = join(dirname(dirname(dirname(fileURLToPath(import.meta.url)))))
const 执行器 = join(程序根, '程序', '插件', '启动器-沙箱.exe')

function 假配置(隔离) {
  return {
    开: true,
    服务器们: [{ 名: '假写', 传输: 'stdio', 命令: 'node', 参数: [假server], 环境: {}, 工作目录: '', 隔离, 超时毫秒: 8000 }],
  }
}

test('文件只读档：拿不到执行器就起不来（失败关闭，不静默退回独立进程）', async () => {
  await 重置mcp管理器()
  const 管理器 = 取mcp管理器({ 配置: 假配置('文件只读'), 执行器: '', 临时根: mkdtempSync(join(tmpdir(), 'mcp沙箱-')) })
  const 工具们 = await 管理器.列工具()
  assert.equal(工具们.length, 0, '起不来就不该有工具')
  assert.ok(管理器.错误们().some((x) => String(x).includes('起不来')), '错误里要写明起不来：' + 管理器.错误们().join('；'))
  await 重置mcp管理器()
})

test('文件只读档：stdio 穿过执行器，工具调得动；写别处挡住，写自己的临时区放行', { timeout: 30000 }, async () => {
  await 重置mcp管理器()
  const 临时根 = mkdtempSync(join(tmpdir(), 'mcp沙箱-'))
  const 管理器 = 取mcp管理器({ 配置: 假配置('文件只读'), 执行器, 临时根 })
  const 工具们 = await 管理器.列工具()
  assert.ok(工具们.some((t) => t.全名 === 'mcp__假写__echo'), '工具要挂上来：' + 工具们.map((t) => t.全名).join('、'))

  // 协议还通：echo 过得去
  const 回 = await 管理器.调('假写', 'echo', { text: '你好' })
  assert.equal(回, '你好', 'stdio 管道要能穿过执行器')

  // 写到别处：挡住
  const 外部 = join(tmpdir(), 'mcp沙箱-外部-' + Date.now() + '.txt')
  const 挡 = await 管理器.调('假写', '写文件', { path: 外部, content: '不该写进去' })
  assert.ok(String(挡).includes('写不动'), '写到工作区外要挡住：' + 挡)
  assert.equal(existsSync(外部), false, '那个文件不该出现')

  // 写自己的私有临时区：放行
  const 临时区 = await 管理器.调('假写', '报临时区', {})
  const 目标 = join(String(临时区), '允许写.txt')
  const 让 = await 管理器.调('假写', '写文件', { path: 目标, content: '可以写' })
  assert.ok(String(让).includes('写成功'), '自己的临时区要能写：' + 让)
  assert.equal(existsSync(目标), true, '临时区里的文件该在')

  await 重置mcp管理器()
})

test('文件只读档：传输参数里执行器包在外面，env 脱敏 + TEMP 指向私有区', () => {
  const 参数 = 组传输参数(
    { 名: '假写', 隔离: '文件只读', 命令: 'node', 参数: ['x.mjs'], 环境: {}, 工作目录: '' },
    { 执行器: 'C:\\执行器\\启动器-沙箱.exe', 临时根: 'C:\\临时根' }
  )
  assert.equal(参数.command, 'C:\\执行器\\启动器-沙箱.exe')
  assert.ok(参数.args.includes('--模式'))
  assert.ok(参数.args.includes('文件只读'))
  assert.equal(参数.args[参数.args.length - 1], 'x.mjs', '原命令要跟在分隔符后面')
  assert.ok(String(参数.env.TEMP).includes('mcp-'), 'TEMP 要指向私有区：' + 参数.env.TEMP)
})