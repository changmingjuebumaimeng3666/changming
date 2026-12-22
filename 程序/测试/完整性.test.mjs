// 完整性漂移检查测试（2026-12-22）
// 为什么要有：栽一（代码目录被标 Low）、栽二（工作篮 SID 被洗掉）都出在「低完整性状态没有唯一真值」。
// 这里把 判完整性()（纯函数）和 预期清单() 的形状钉死，不让清单悄悄漏项、漏方向。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 判完整性, 预期清单, 代码目录们, 查完整性漂移 } from '../核心/完整性.js'

test('完整性：预期清单形状（该Medium/该Low/例外Low 都非空）', () => {
  const 清单 = 预期清单()
  assert.ok(Array.isArray(清单.该Medium) && 清单.该Medium.length >= 4, '该Medium 要有代码目录 + 启动器')
  assert.ok(Array.isArray(清单.该Low) && 清单.该Low.length >= 3, '该Low 要有工作篮/自留地/logs/临时')
  assert.ok(Array.isArray(清单.例外Low) && 清单.例外Low.length >= 1, '例外Low 要有插件node')
})

test('完整性：代码目录清单非空且都是绝对路径', () => {
  const 们 = 代码目录们()
  assert.ok(们.length >= 3, '代码目录至少 3 个')
  for (const p of 们) assert.ok(/^[A-Za-z]:[\\/]/.test(p), '要是绝对路径：' + p)
})

test('完整性：该 Medium 却被标 Low，算漂移', () => {
  assert.ok(判完整性('Medium', 'Mandatory Label\\Low Mandatory Level:(NW)') !== null)
})

test('完整性：正常 Medium，不算漂移', () => {
  assert.equal(判完整性('Medium', 'Mandatory Label\\Medium Mandatory Level:(NW)'), null)
})

test('完整性：Low + 能力 SID，不算漂移', () => {
  const 文 = 'S-1-4-1209898710-1928165448-1353394585-173353950:(OI)(CI)(F)\nMandatory Label\\Low Mandatory Level:(OI)(CI)(NW)'
  assert.equal(判完整性('Low', 文), null)
})

test('完整性：该 Low 却是 Medium，算漂移', () => {
  assert.ok(判完整性('Low', 'Mandatory Label\\Medium Mandatory Level:(NW)') !== null)
})

test('完整性：Low 但没能力 SID，算漂移（栽二）', () => {
  assert.ok(判完整性('Low', 'BUILTIN\\Administrators:(F)\nMandatory Label\\Low Mandatory Level:(OI)(CI)(NW)') !== null)
})

test('完整性：查完整性漂移返回数组（真机跑一遍不炸）', () => {
  assert.ok(Array.isArray(查完整性漂移()))
})
