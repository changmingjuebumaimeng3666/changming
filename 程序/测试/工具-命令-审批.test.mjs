// 审批双弹回归（2026-12-13）
//
// 老大 19:00 抓到：一条越界命令弹了两张卡。
// 病根：守门批过一次之后，run_command 自己又判了一遍越界、又问了一次；
// 而且它把守门交下来的「已批准」凭据丢了——执行体压根没接第二个参数。
//
// 这里锁两件事：
//   一、守门批过 → run_command 不再问第二遍（一条命令一张卡）
//   二、守门没管 → run_command 自己那道闸照旧要问（不能因为修双弹把闸拆了）
//
// 全部在假后台上跑，命令不会真执行，不碰磁盘。
import test from 'node:test'
import assert from 'node:assert/strict'

import { ToolService } from '../核心/工具服务.js'
import { 设后台服务 } from '../核心/工具.js'
import { 设问审批 } from '../核心/工作台.js'
import { 注册 } from '../核心/工具定义/工具-命令.js'

// 假用户目录，不碰老大真实的桌面。
const 外面路径 = 'C:\\Users\\测试\\Desktop\\审批试验.txt'
const 命令 = `Get-Content \"${外面路径}\"`

/** 假后台服务：命令不真跑，只回一句。免得测试往磁盘上写东西。 */
function 假后台() {
  设后台服务(() => ({
    起: () => ({ 编号: 'fake-1' }),
    读: () => ({ 状态: '完了', 输出: '（假的）' }),
  }))
}

/** 记「被问了几次」的审批通道。 */
function 记问() {
  const 记 = { 次: 0 }
  设问审批(async () => { 记.次++; return '允许一次' })
  return 记
}
test('守门批过一次之后，run_command 不再问第二遍', async () => {
  假后台()
  const 记 = 记问()
  const 服务 = new ToolService()
  // 守门：命令里的外部路径已经问过老大并批了，凭据交下来。
  服务.设守门(async () => ({ 放行: true, 已批准: [外面路径] }))
  注册(服务)
  const 果 = await 服务.执行('run_command', { command: 命令 })
  assert.equal(记.次, 0, '守门批过了，不该再问老大一次')
  assert.ok(!String(果).includes('越界'), '不该再报越界：' + String(果))
})

test('守门没管这件事时，run_command 自己那道闸仍然要问', async () => {
  假后台()
  const 记 = 记问()
  const 服务 = new ToolService()
  服务.设守门(async () => true) // 守门放行，但没给凭据
  注册(服务)
  const 果 = await 服务.执行('run_command', { command: 命令 })
  assert.equal(记.次, 1, '守门没批的，还是得问老大一次')
})

// ---- 真守门实测（2026-12-13）----
// 上面那两个用的是假守门（直接塞凭据）。这次用真的守门（做守门）走完整链路，
// 数一数一条越界命令到底问了几次老大。老大 20:08 重启后实测还是两张卡，所以要验真的。
import { 做守门 } from '../核心/守门.js'
import { 审批服务 } from '../核心/审批.js'

test('真守门：一条越界命令总共只问老大一次', async () => {
  假后台()
  const 记 = 记问()            // run_command 自己那道闸的计数
  const 守门问 = { 次: 0 }     // 守门那道闸的计数
  const 审批 = new 审批服务()
  审批.设应答方(async () => { 守门问.次++; return true })
  审批.设日志(() => {})
  const 地盘 = 'E:\\长命\\工作篮'
  const 家 = 'E:\\长命\\家'
  const 服务 = new ToolService()
  服务.设守门(做守门({ 地盘, 允许根: 家, 审批 }))
  注册(服务)
  await 服务.执行('run_command', { command: 命令 })
  assert.equal(守门问.次 + 记.次, 1,
    '总共只该问一次（守门 ' + 守门问.次 + ' 次，命令自己 ' + 记.次 + ' 次）')
})
