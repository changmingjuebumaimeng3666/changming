// 安全边界回归（2026-12-31 · 独立审查后修的那几条）
// 覆盖：写工具相对路径进写闸、宪法硬闸的文件名变体、派生环境收窄自留地/可写根、
//       角色权限文件损坏按失败关闭、内嵌浏览器不许导航到长命自己的管理端口、
//       工具命令不许直连本机管理端口（run_command / run_background / 工作台 run 同一个判据）。
// 沙箱自检失败关闭那条改在工作台-进程.mjs / 后台任务.js（子进程里跑），这里测不到——见报告。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { 做守门, 清放行 } from '../核心/守门.js'
import { 结果 } from '../核心/审批.js'
import { 环境 } from '../核心/环境.js'
import { 设可写根 } from '../核心/可写根.js'
import { 挡宪法, 设允许根, 设自留地 } from '../核心/工具.js'
import { 归一写路径, 在根内 } from '../核心/路径范围.js'
import { 取角色管理器, 重置角色管理器 } from '../../小宿主/宿主/角色.js'
import { 碰管理口, 设管理端口 } from '../核心/管理口.js'
import { 起 as 起后台 } from '../插件/后台任务/后台任务.js'
import { 读位置 } from '../../小宿主/宿主/位置.js'

const 要 = createRequire(import.meta.url)
const { 规整地址, 允许地址, 是本机管理口, 设禁端口 } = 要('../../桌面壳/浏览器规则.cjs')

test('归一写路径：盘符绝对路径原样，其余按地盘解析', () => {
  const 地盘 = 'E:\\长命\\工作篮'
  assert.equal(归一写路径('E:\\长命\\程序\\核心\\守门.js', 地盘), resolve('E:\\长命\\程序\\核心\\守门.js'))
  assert.equal(归一写路径('相对.txt', 地盘), resolve(地盘, '相对.txt'))
  assert.equal(归一写路径('子目录\\相对.txt', 地盘), resolve(地盘, '子目录\\相对.txt'))
  assert.equal(归一写路径('..\\..\\越界.txt', 地盘), resolve(地盘, '..\\..\\越界.txt'))
  assert.equal(归一写路径('  相对.txt  ', 地盘), resolve(地盘, '相对.txt'))
  assert.equal(归一写路径('', 地盘), '')
  // 归一之后落在地盘里才算「地盘内」——闸门和工具都按这个口径
  assert.equal(在根内(归一写路径('相对.txt', 地盘), 地盘), true)
  assert.equal(在根内(归一写路径('..\\..\\越界.txt', 地盘), 地盘), false)
})

test('守门：写工具的相对路径要进写闸（以前认不出来，等于没开闸）', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '守门相对-'))
  const 地盘 = join(根, '工作篮')
  mkdirSync(地盘, { recursive: true })
  const 环 = new 环境()
  设可写根([地盘], 环)
  try {
    // 相对路径落在地盘里 → 在可写根内 → 不用问
    const 放行 = 做守门({ 地盘, 允许根: 根, 审批: { 问: async () => 结果.拒绝 }, 环境: 环 })
    assert.equal(await 放行('edit_file', { path: '笔记.txt', old_string: 'a', new_string: 'b' }), true)
    // 相对路径逃出可写根（还在允许根里）→ 要问；拒了就拦
    const 拦 = 做守门({ 地盘, 允许根: 根, 审批: { 问: async () => 结果.拒绝 }, 环境: 环 })
    const 判 = await 拦('edit_file', { path: '..\\家\\记忆\\x.md', old_string: 'a', new_string: 'b' })
    assert.equal(typeof 判, 'string')
    assert.ok(判.includes('被拦住'), '相对路径逃出可写根必须被拦：' + String(判))
  } finally {
    清放行(环)
    rmSync(根, { recursive: true, force: true })
  }
})

test('挡宪法：大小写、尾部点与空格都拦得住（Windows 下它们是同一个文件）', () => {
  for (const 写 of ['宪法.md', '宪法.MD', '宪法.Md', '宪法.md ', '宪法.md.', 'E:\\长命\\家\\记忆\\人格\\宪法.MD', '家/记忆/人格/宪法.md']) {
    assert.throws(() => 挡宪法(写), /宪法不许由工具写/, '该拦：' + 写)
  }
  assert.doesNotThrow(() => 挡宪法('我.md'))
  assert.doesNotThrow(() => 挡宪法('E:\\长命\\家\\记忆\\人格\\相处.md'))
  assert.doesNotThrow(() => 挡宪法('宪法.md.bak'))
})

test('派生：收窄允许根时，自留地跟可写根跟着收（角色借不到主脑的自留地）', () => {
  const 主 = new 环境()
  设允许根('E:/长命', 主)
  设自留地('E:/长命/家/自留地', 主)
  设可写根(['E:/长命/工作篮', 'E:/长命/家/记忆'], 主)
  const 角色 = 主.派生({ 允许根: 'E:/长命/程序', 允许根们: ['E:/长命/程序'] })
  assert.equal(角色.自留地根, '', '自留地不在角色允许根里，要收掉')
  assert.deepEqual(角色.可写根们, [], '可写根也要收进角色允许根里')
  // 主脑自己不受影响
  assert.notEqual(主.自留地根, '')
  assert.equal(主.可写根们.length, 2)
  // 不收窄的派生（蜂群）什么都不变，只换一份放行簿
  const 蜂 = 主.派生()
  assert.equal(蜂.自留地根, 主.自留地根)
  assert.deepEqual(蜂.可写根们, 主.可写根们)
  assert.notEqual(蜂.放行簿, 主.放行簿)
})

test('角色：权限文件损坏按失败关闭（不许静默放宽成「不限制」）', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '角色权限-'))
  try {
    重置角色管理器()
    const 甲 = 取角色管理器()
    甲.设家当({ 角色根: join(根, '角色型') })
    await 甲.建角色({ 名: '前端', 工具白名单: ['read_file'], 允许根: [join(根, '前端地盘')] })
    // 把权限文件写坏（模拟半截写入 / 被外部改坏）
    writeFileSync(join(根, '角色型', '前端', '权限.json'), '{ 这不是 JSON', 'utf8')
    重置角色管理器()
    const 乙 = 取角色管理器()
    乙.设家当({ 角色根: join(根, '角色型') })
    乙.扫盘恢复()
    const 数据 = 乙.列角色数据()
    assert.equal(数据.length, 1)
    assert.equal(数据[0].权限坏, true, '坏掉的权限要标出来')
    const 派 = await 乙.派角色({ 名: '前端', 任务: '改个按钮' })
    assert.ok(派.includes('权限文件读不出来'), '坏掉的权限不许派活：' + String(派))
    // 重新授权（重写权限文件）之后解除
    乙.授权({ 名: '前端', 工具白名单: ['read_file'] })
    assert.equal(乙.列角色数据()[0].权限坏, false)
  } finally {
    重置角色管理器()
    rmSync(根, { recursive: true, force: true })
  }
})

test('内嵌浏览器：不许导航到长命自己的管理端口（不加审批卡，规则层直接拦）', () => {
  assert.equal(是本机管理口('http://127.0.0.1:8123/x', 8123), true)
  assert.equal(是本机管理口('http://127.0.0.1:08123/x', 8123), true, '前导零端口也要认出来')
  assert.equal(是本机管理口('http://localhost:8123/', 8123), true)
  assert.equal(是本机管理口('http://[::1]:8123/', 8123), true)
  assert.equal(是本机管理口('http://127.0.0.1:3000/', 8123), false, '别的本机端口照旧能开')
  assert.equal(是本机管理口('https://example.com:8123/', 8123), false, '外网同名端口不算')
  assert.equal(是本机管理口('http://127.0.0.1:8123/', 0), false, '没设禁端口就不禁')
  assert.equal(允许地址('http://127.0.0.1:8123/', 8123), false)
  assert.equal(允许地址('http://127.0.0.1:8123/', 0), true)
  assert.equal(规整地址('127.0.0.1:8123/a', 8123).ok, false)
  assert.equal(规整地址('127.0.0.1:3000/a', 8123).ok, true)
  try {
    设禁端口(8123)
    assert.equal(允许地址('http://127.0.0.1:8123/'), false)
    assert.equal(允许地址('https://example.com/'), true)
  } finally {
    设禁端口(0)
  }
})

test('配置.json 好的时候不带「坏了」标记（坏了宿主拒绝启动，行为在 server.js 启动处，这里测不到）', () => {
  // 拒绝启动那条要起真宿主才会验到，会动真配置，所以这里只钉「好配置不受影响」。
  assert.equal(读位置().__配置坏了, false)
})

test('管理口：run_command / run_background / 工作台 run 都不许打长命自己的管理端口', () => {
  设管理端口(8123)
  try {
    // 直连
    assert.match(碰管理口('Invoke-WebRequest http://127.0.0.1:8123/config') ?? '', /管理端口/)
    assert.match(碰管理口('iwr http://localhost:8123/sandbox/token') ?? '', /管理端口/)
    assert.match(碰管理口('curl http://[::1]:8123/approve -X POST') ?? '', /管理端口/)
    // 前导零端口
    assert.match(碰管理口('iwr http://127.0.0.1:08123/config') ?? '', /管理端口/)
    // 变量拼接、子表达式、相邻串拼接、格式化
    assert.match(碰管理口('$p=8123; iwr "http://127.0.0.1:$p/config"') ?? '', /管理端口/)
    assert.match(碰管理口('iwr "http://127.0.0.1:$(8123)/config"') ?? '', /管理端口/)
    assert.match(碰管理口('iwr "http://127.0.0.1:81""23/config"') ?? '', /管理端口/)
    assert.match(碰管理口('iwr ("http://127.0.0.1:{0}/config" -f 8123)') ?? '', /管理端口/)
    // 不该拦的
    assert.equal(碰管理口('iwr http://127.0.0.1:3000/x'), null, '别的本机端口照旧')
    assert.equal(碰管理口('iwr https://example.com:8123/x'), null, '外网同名端口不算')
    assert.equal(碰管理口('Get-Content E:\\长命\\工作篮\\8123.txt'), null, '文件名里有 8123 不算')
    assert.equal(碰管理口('iwr http://127.0.0.1:81234/x'), null, '端口不是 8123')
    // 端口跟配置走，不写死
    设管理端口(9000)
    assert.match(碰管理口('iwr http://127.0.0.1:9000/config') ?? '', /管理端口/)
    assert.equal(碰管理口('iwr http://127.0.0.1:8123/config'), null, '换了口以后旧口不再拦')
  } finally {
    设管理端口(8123)
  }
  // run_background 这条路以前完全没有闸：现在起() 第一步就拦，不建文件、不起进程。
  const 根 = mkdtempSync(join(tmpdir(), '管理口-'))
  try {
    const 回 = 起后台('Invoke-WebRequest http://127.0.0.1:8123/sandbox/token', { 地盘: 根 })
    assert.match(String(回?.错误 ?? ''), /管理端口/)
    assert.equal(回?.编号, undefined, '被拦的命令不该拿到编号（进程没起）')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})