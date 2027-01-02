// 沙箱自检 · 首轮不放行（2027-01-03）
//
// 病根：后台任务这条路的「跑自检」在没有结论时回的是「这一趟先按机制可用处理」——
// 首轮那一趟命令就悄悄跑在没验过的沙箱里（或者压根没沙箱里），事后才知道。
// 现在：没结论就拒绝，并告诉人怎么自己跑一遍（程序\工具\沙箱自检.mjs）。
//
// 夹具放在固定的临时目录里：自检那趟子进程会把结论落盘（logs 目录），
// 路径固定才不会每次跑都多留一个文件。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 起, 读, 等自检 } from '../插件/后台任务/后台任务.js'

function 造环(根, 沙) {
  return {
    允许根: 根, 允许根们: [根], 可写根们: [根], 额外根们: [], 地盘根: 根,
    命令行程序: 'powershell',
    沙箱: 沙,
  }
}

/** 等这条任务跑完（进程的工作目录就在夹具里，删早了 Windows 拦）。 */
async function 等跑完(编号) {
  for (let i = 0; i < 200; i += 1) {
    const 状 = 读(编号)
    if (!状 || 状.状态 !== '跑着') return 状
    await new Promise((解) => setTimeout(解, 50))
  }
  return null
}

test('自检还没出结论：命令不跑，也不给编号', () => {
  const 根 = join(tmpdir(), '长命-自检-固定')
  mkdirSync(根, { recursive: true })
  try {
    // 假执行器：只要它在（existsSync 成立）就走「套沙箱」那条路；
    // 自检对不上这副执行器 → 没有结论 → 必须拒。
    const 执行器 = join(根, '假执行器.exe')
    writeFileSync(执行器, 'x', 'utf8')
    const 环 = 造环(根, { 开: true, 执行器, 模式: 'workspace-write', 额外根: [] })
    const 回 = 起('echo hi', { 地盘: 根, 环境: 环 })
    assert.ok(String(回?.错误 ?? '').length > 0, '没有结论就不该把命令放出去：' + JSON.stringify(回))
    assert.match(String(回.错误), /自检/, '要说清是自检没过：' + String(回.错误))
    assert.match(String(回.错误), /沙箱自检\.mjs/, '要告诉人怎么自己跑一遍')
    assert.equal(回?.编号, undefined, '被拒的命令不该拿到编号（进程没起）')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('沙箱没开：不拦命令（自检这条只管套沙箱那条路）', async () => {
  const 根 = join(tmpdir(), '长命-自检-固定2')
  mkdirSync(根, { recursive: true })
  try {
    const 环 = 造环(根, { 开: false, 执行器: '', 模式: 'workspace-write', 额外根: [] })
    const 回 = 起('echo hi', { 地盘: 根, 环境: 环 })
    assert.equal(回?.错误, undefined, '沙箱没开就该照跑：' + JSON.stringify(回))
    assert.ok(回?.编号, '该给编号')
    await 等跑完(回.编号)
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('等自检：沙箱没开时立刻给结论，不让命令干等', async () => {
  const 根 = join(tmpdir(), '长命-自检-固定3')
  mkdirSync(根, { recursive: true })
  try {
    const 环 = 造环(根, { 开: false, 执行器: '', 模式: 'workspace-write', 额外根: [] })
    const 结论 = await 等自检({ 环境: 环 })
    assert.equal(结论?.有结论, true)
    assert.equal(结论?.好, true)
  } finally { rmSync(根, { recursive: true, force: true }) }
})
