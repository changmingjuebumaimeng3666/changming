// 人格链：后台不再蒸，改由主脑心跳时自己写（2026-12-22）
//
// 为什么：后台蒸出来的人格链是旁观者从文字里推出来的，不是主脑自己的。
// 主脑在场时自己写的那份才是它的。所以这条后台通路必须默认关死，
// 而且主脑得有办法用现成的文件工具写人格目录——不许为它另开一把钥匙。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, existsSync, readFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

// 从测试文件自身位置推仓库根——不写死 E:/长命，换盘 / CI 都能跑
const 程序根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

test('后台人格蒸馏默认关：只有开关显式打开才跑', () => {
  // 直接读源码断言那处调用的闸——它埋在 dsh-study 的压缩事件里，
  // 单元测试跑不到整条插件链，钉住源码这一处最实在。
  const 文 = readFileSync(join(程序根, '程序', 'dsh-study', 'index.js'), 'utf8')
  assert.ok(文.includes('m.personaChainDistill === true'), '人格链后台蒸馏必须显式开关才跑')
  const 位 = 文.indexOf('m.personaChainDistill === true')
  const 后 = 文.slice(位, 位 + 200)
  assert.ok(后.includes('checkAndRePersona'), '开关里面必须包着 checkAndRePersona')
  const 前 = 文.slice(Math.max(0, 位 - 200), 位)
  assert.ok(!前.includes('checkAndRePersona'), '开关外面不能有裸调用')
})

test('主脑用现成 write_file 就能写人格目录（不用新工具）', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '人格链-'))
  const 地盘 = join(根, '工作篮')
  const 人格 = join(根, '家', '记忆', '人格')
  mkdirSync(人格, { recursive: true })
  mkdirSync(地盘, { recursive: true })
  try {
    const wt = await import(pathToFileURL(join(程序根, '程序', '核心', '工作台.js')).href)
    wt.设地盘(地盘)
    // 跟 核心/工具.js 的「同步额外根」一致：人格目录进额外根，文件工具写得了；
    // 同时进沙箱禁写，命令不许碰（宪法护栏不能因为主脑要写人格就松掉）。
    wt.设额外根([人格])
    wt.设沙箱禁写([人格])

    const 目标 = join(人格, '我.md')
    const r = await wt.干活({ 做: 'write', 路径: 目标, 内容: '我是谁，我自己写。' })
    assert.ok(!r.错误, '写人格目录不该报错：' + String(r.错误))
    assert.ok(existsSync(目标), '文件真落盘了')
    assert.equal(readFileSync(目标, 'utf8'), '我是谁，我自己写。')

    // 再写一次（主脑改自己那份），也要通
    const r2 = await wt.干活({ 做: 'write', 路径: 目标, 内容: '改了。' })
    assert.ok(!r2.错误, '二次写不该报错：' + String(r2.错误))
    assert.equal(readFileSync(目标, 'utf8'), '改了。')

    // 目录外还是得拒——人格目录能写不等于什么都能写
    const 外 = join(根, '别处', 'x.md')
    const r3 = await wt.干活({ 做: 'write', 路径: 外, 内容: '不该写成功' })
    assert.ok(String(r3.错误).includes('越界'), '人格目录外要被拒')
    assert.equal(existsSync(外), false)
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('压缩硬线是 55 万（用户 2026-12-22 定的）', () => {
  const 文 = readFileSync(join(程序根, '小宿主', 'server.js'), 'utf8')
  assert.ok(文.includes('thresholdTokens: 550000'), '硬线要是 55 万')
  assert.ok(!文.includes('thresholdTokens: 650000'), '别还留着 65 万')
  assert.ok(文.includes('softTokens: 500000'), '软线跟着挪到 50 万')
})
