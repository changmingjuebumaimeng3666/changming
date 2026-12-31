// 检查点 · 真实部分失败（2026-12-31）
// 这条测的是《长命·检查点优化方案》里 P0-2 点名的那个缺口：
// 「failures 收集逻辑若退化，没人发现」——以前所有部分失败都靠注入假结果，
// 真机上从没跑过「十项成九项」到底长什么样。
//
// 怎么造出稳定的部分失败（2026-12-31 在本机实测过）：
//   用 icacls 给某个目录加一条「只禁写、不禁读」的拒绝 ACE：
//     icacls <目录> /deny <当前用户>:(OI)(CI)(WD)
//   · 读照旧（WD 只禁写数据，不禁读）→ 退回前的复核读得到目标文件，不会先被拦成 409；
//   · 写被禁 → 写回阶段的 copyFileSync（临时文件就落在目标同目录）失败 → 进 failures；
//   · 另一个文件在没被禁的目录里 → 照常退成。
//   于是「部分失败」是端到端真发生的，不是注入的。
//
// 只在 Windows 上跑；别的平台直接跳过（这机器就是 Windows，但别把测试写死）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { 造检查点 } from '../核心/检查点.js'

const 是Win = process.platform === 'win32'
const 我 = (process.env.USERDOMAIN ?? '') + '\\' + (process.env.USERNAME ?? '')

/** 给目录加一条「只禁写」的拒绝 ACE；返回能不能加（加不上就退回去）。 */
function 禁写(目录) {
  try {
    execFileSync('icacls', [目录, '/deny', 我 + ':(OI)(CI)(WD)'], { stdio: 'ignore', windowsHide: true })
    return true
  } catch {
    return false
  }
}
/** 把拒绝 ACE 摘掉（测试结束必须摘，否则临时目录删不掉）。 */
function 解禁写(目录) {
  try { execFileSync('icacls', [目录, '/remove:d', 我], { stdio: 'ignore', windowsHide: true }) } catch (e) { /* 摘不掉就靠整目录强删 */ }
}

test('真实部分失败：一个目录被禁写时，退回只成一半，失败项说清是哪个文件、什么原因', { skip: 是Win ? false : '只在 Windows 上跑（要 icacls）' }, async () => {
  const 根 = mkdtempSync(join(tmpdir(), '检查点败-'))
  const 篮 = join(根, '工作篮')
  const 好目录 = join(篮, '好')
  const 坏目录 = join(篮, '坏')
  mkdirSync(好目录, { recursive: true })
  mkdirSync(坏目录, { recursive: true })
  const 好文件 = join(好目录, '好文件.txt')
  const 坏文件 = join(坏目录, '坏文件.txt')
  writeFileSync(好文件, '好文件原文', 'utf8')
  writeFileSync(坏文件, '坏文件原文', 'utf8')

  try {
    const 检 = 造检查点({ 工作篮: 篮, 允许根: 篮 })

    // 手动圈定两个文件，各存一份前像
    const 点 = await 检.手动打点({ 名称: '两文件', 路径们: [好文件, 坏文件], 来源: 'ui' })
    assert.equal(点.entries.length, 2, '两个文件都要进点')

    // 改坏它俩
    writeFileSync(好文件, '好文件改了', 'utf8')
    writeFileSync(坏文件, '坏文件改了', 'utf8')

    // 预览：两个都要有恢复动作
    const 预 = await 检.预览退(点.id)
    assert.ok(预.token, '预览要出令牌')
    assert.equal(预.actions.filter((a) => a.action === 'restore').length, 2, '预览要有两条恢复动作')

    // 现在把坏文件所在的目录禁写（只禁写、不断读）
    if (!禁写(坏目录)) return   // 这台机器不许改 ACL：跳过，不硬来
    let 退 = null
    try {
      // 确认退回：好文件退成，坏文件写不回去
      退 = await 检.确认退(预.token, { 同意: true })

      assert.equal(退.ok, false, '部分失败时顶层 ok 必须是假')
      assert.equal(退.restored, 1, '好的那一个要退成')
      assert.equal(退.failures.length, 1, '坏的��一个要进 failures：' + JSON.stringify(退))
      assert.equal(退.failures[0].path, 坏文件, '失败项要指名是哪个文件')
      assert.ok(String(退.failures[0].error ?? '').length > 0, '失败项要带原因')
      assert.match(String(退.message ?? ''), /未全部完成/)

      // 现场核对：好的真的退回去了，坏的真的还在（没被悄悄改掉）
      assert.equal(readFileSync(好文件, 'utf8'), '好文件原文', '好的那个要真退回去')
      assert.equal(readFileSync(坏文件, 'utf8'), '坏文件改了', '坏的那个没退成，文件不能被悄悄动')
    } finally {
      解禁写(坏目录)
    }

    // 退前自保点还在：坏的这次的内容被存下来了，可以再退一次
    const 安全 = await 检.取点(退.safetyId)
    assert.ok(安全, '退前自保点要留着')
    assert.equal(安全.entries.length, 2, '两个文件的退前内容都要存下来')

    // 解禁之后再退一次：坏的那个这次能退成（好的那个上一轮已经退回目标态，这轮是「不变」）
    const 再预 = await 检.预览退(点.id)
    const 再退 = await 检.确认退(再预.token, { 同意: true })
    assert.equal(再退.ok, true, '权限恢复后要能退成：' + JSON.stringify(再退))
    assert.equal(再退.restored, 1, '这轮只有坏的那个要退：' + JSON.stringify(再退))
    assert.equal(再退.failures.length, 0)
    assert.equal(readFileSync(坏文件, 'utf8'), '坏文件原文', '权限恢复后坏的那个也要真退回去')
  } finally {
    解禁写(坏目录)
    rmSync(根, { recursive: true, force: true })
  }
})
