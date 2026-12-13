// 首启自举测试（2026-12-13）
//
// 规矩：只在系统临时目录里做，真家一个字节都不碰。
// 测四件事：空目录能自己建起来、搬盘了会重设、环境变量管的根不重设、已有的不重复建。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { 首启整家, 按程序算根 } from '../../小宿主/宿主/首启.js'

function 临时根() {
  const 临 = mkdtempSync(join(tmpdir(), '长命-首启-'))
  const 程序根 = join(临, '长命')
  mkdirSync(程序根, { recursive: true })
  return { 临, 程序根 }
}

test('空目录：家、茅房、人格、工作篮、日志、临时、会话都建出来', () => {
  const { 临, 程序根 } = 临时根()
  try {
    const { 报告 } = 首启整家({
      位置: { 记忆根: join(程序根, '家', '记忆'), 地盘: join(程序根, '工作篮') },
      程序根,
      会话目录: join(程序根, '小宿主', 'sessions'),
    })
    for (const 相 of [['家', '记忆'], ['家', '记忆', '茅房'], ['家', '记忆', '人格'], ['工作篮'], ['家', '自留地', '日志'], ['临时'], ['小宿主', 'sessions']]) {
      assert.ok(existsSync(join(程序根, ...相)), '没建出来：' + 相.join('/'))
    }
    assert.deepEqual(报告.失败, [], '有目录建不出来')
    assert.equal(报告.搬家, false, '配置本来就指着这儿，不该报搬家')
  } finally { rmSync(临, { recursive: true, force: true }) }
})

test('搬盘了：配置指的根没了，按当前目录重设，旧值留档', () => {
  const { 临, 程序根 } = 临时根()
  try {
    // 家就在程序旁边（搬过来的时候一起搬的）
    mkdirSync(join(程序根, '家', '记忆'), { recursive: true })
    const { 报告, 位置 } = 首启整家({
      位置: { 记忆根: 'D:/老地方/家/记忆', 地盘: 'D:/老地方/工作篮' },
      程序根,
      会话目录: join(程序根, '小宿主', 'sessions'),
    })
    assert.equal(报告.搬家, true, '该报搬家')
    assert.equal(位置.记忆根, join(程序根, '家', '记忆'), '新位置该指向程序旁边')
    assert.match(报告.提示, /按当前目录重设路径/)
    assert.ok(existsSync(join(程序根, '家', '记忆', '茅房')), '茅房该建出来')
  } finally { rmSync(临, { recursive: true, force: true }) }
})

test('环境变量管的根：不重设（否则演练会写进真家）', () => {
  const { 临, 程序根 } = 临时根()
  try {
    const { 报告, 位置 } = 首启整家({
      位置: { 记忆根: join(临, '演练', '家', '记忆'), 地盘: join(临, '演练', '工作篮') },
      程序根,
      会话目录: join(临, '演练', 'sessions'),
      环境覆盖: ['记忆根'],
    })
    assert.equal(报告.搬家, false, '环境管的根不该被重设')
    assert.equal(位置.记忆根, join(临, '演练', '家', '记忆'), '位置不该变')
    assert.ok(existsSync(join(临, '演练', '家', '记忆', '茅房')), '该照建不误')
  } finally { rmSync(临, { recursive: true, force: true }) }
})

test('已经有的：不重复建，只记「保持」', () => {
  const { 临, 程序根 } = 临时根()
  try {
    mkdirSync(join(程序根, '家', '记忆'), { recursive: true })
    const { 报告 } = 首启整家({
      位置: { 记忆根: join(程序根, '家', '记忆'), 地盘: join(程序根, '工作篮') },
      程序根,
      会话目录: join(程序根, '小宿主', 'sessions'),
    })
    assert.ok(报告.保持.includes(join(程序根, '家', '记忆')), '已有的该记「保持」')
    assert.ok(!报告.建了.includes(join(程序根, '家', '记忆')), '已有的不该再「建」一次')
  } finally { rmSync(临, { recursive: true, force: true }) }
})

test('clone 到别处：老地方的父目录碰巧还在，也照样重设（2026-12-13 修的洞）', () => {
  const { 临, 程序根 } = 临时根()
  try {
    // 造一台「别人机器」：E:\长命\家 在（父目录在），但 E:\长命\家\记忆 没建
    const 老地方 = join(临, '老机器', '长命', '家')
    mkdirSync(老地方, { recursive: true })
    const { 报告, 位置 } = 首启整家({
      位置: { 记忆根: join(老地方, '记忆'), 地盘: join(临, '老机器', '长命', '工作篮') },
      程序根,
      会话目录: join(程序根, '小宿主', 'sessions'),
    })
    assert.equal(报告.搬家, true, '不在程序根底下就该重设')
    assert.equal(位置.记忆根, join(程序根, '家', '记忆'), '该指向 clone 目录旁边的家')
    assert.ok(existsSync(join(程序根, '家', '记忆', '茅房')), '茅房该建出来')
  } finally { rmSync(临, { recursive: true, force: true }) }
})

test('在程序根底下：只建目录，不改配置', () => {
  const { 临, 程序根 } = 临时根()
  try {
    const { 报告, 位置 } = 首启整家({
      位置: { 记忆根: join(程序根, '家', '记忆'), 地盘: join(程序根, '工作篮') },
      程序根,
      会话目录: join(程序根, '小宿主', 'sessions'),
    })
    assert.equal(报告.搬家, false, '就在底下，不该报搬家')
    assert.equal(位置.记忆根, join(程序根, '家', '记忆'), '位置不该变')
  } finally { rmSync(临, { recursive: true, force: true }) }
})
test('按程序算根：六个键都对着程序所在目录', () => {
  const 根 = resolve('D:/长命')
  const 算的 = 按程序算根(根)
  assert.equal(算的.记忆根, join(根, '家', '记忆'))
  assert.equal(算的.地盘, join(根, '工作篮'))
  assert.equal(算的.允许根, 根)
  assert.equal(算的.可写根.length, 4)
  assert.equal(算的.沙箱额外根.length, 4)
})