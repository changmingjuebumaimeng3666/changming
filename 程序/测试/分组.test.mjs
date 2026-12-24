// 过程按工具归组（2026-12-24）
//
// 一轮跑下来几十个单行卡铺满屏，看着就是一长串噪音。
// 收口的办法：连续同名的工具合成一组，组头一句人话概括（「读了 3 个文件」）。
// 这条钉住：合并规则（只并连续的同名）、组标题、组状态、副题。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 算分组, 组标题, 组副题, 组状态, 工具说法 } from '../../小宿主/界面/src/分组.js'

const 工具 = (名, 参 = '{}', 态 = '完成', 失败 = false) => ({ type: 'tool', 名, 参, 出: '', 态, 失败 })
const 想 = (文) => ({ type: 'think', text: 文 })

test('连续同名：合成一组', () => {
  const 组们 = 算分组([
    工具('read_file', '{"path":"a.js"}'),
    工具('read_file', '{"path":"b.js"}'),
    工具('read_file', '{"path":"c.js"}'),
  ])
  assert.equal(组们.length, 1, '三个 read_file 该是一组')
  assert.equal(组们[0].类型, '工具')
  assert.equal(组们[0].名, 'read_file')
  assert.equal(组们[0].数, 3)
  assert.equal(组们[0].块们.length, 3)
  assert.equal(组们[0].标题, '读了 3 个文件')
})

test('不同名：各是一组', () => {
  const 组们 = 算分组([
    工具('read_file', '{"path":"a.js"}'),
    工具('edit_file', '{"path":"a.js"}'),
  ])
  assert.equal(组们.length, 2)
  assert.equal(组们[0].标题, '读了 1 个文件')
  assert.equal(组们[1].标题, '改了 1 处')
})

test('同名但不连续：不合并（中间那件事本来就是另一件事）', () => {
  const 组们 = 算分组([
    工具('read_file', '{"path":"a.js"}'),
    工具('edit_file', '{"path":"b.js"}'),
    工具('read_file', '{"path":"c.js"}'),
  ])
  assert.equal(组们.length, 3, '中间的 edit_file 把两段 read_file 隔开了，不该并成一句')
  assert.equal(组们[0].数, 1)
  assert.equal(组们[2].数, 1)
})

test('思考块各自一组：它本来就是一行一行的东西，收了就没信息了', () => {
  const 组们 = 算分组([想('想一想'), 想('再想想')])
  assert.equal(组们.length, 2)
  assert.equal(组们[0].类型, '思考')
  assert.equal(组们[1].类型, '思考')
})

test('组状态：有人在跑就算跑着，有人失败就算失败，不然完成', () => {
  assert.equal(组状态([工具('read_file', '{}', '完成')]), '完成')
  assert.equal(组状态([工具('read_file', '{}', '跑着')]), '跑着')
  assert.equal(组状态([工具('read_file', '{}', '完成'), 工具('read_file', '{}', '跑着')]), '跑着')
  assert.equal(组状态([工具('read_file', '{}', '完成', true)]), '失败')
  assert.equal(组状态([工具('read_file', '{}', '完成'), 工具('read_file', '{}', '完成', true)]), '失败')
})

test('组标题：表里有说法用说法，没有就用工具名自己', () => {
  assert.equal(组标题('read_file', 3), '读了 3 个文件')
  assert.equal(组标题('run_command', 1), '跑了 1 条命令')
  assert.equal(组标题('某个没登记的工具', 1), '某个没登记的工具')
  assert.equal(组标题('某个没登记的工具', 4), '某个没登记的工具 ×4')
  assert.equal(工具说法('read_file').动, '读了')
  assert.equal(工具说法('某个没登记的工具'), null)
})

test('组副题：前两个的参数摘要', () => {
  assert.equal(组副题([工具('read_file', '{"path":"a.js"}')]), 'a.js')
  assert.equal(
    组副题([工具('read_file', '{"path":"a.js"}'), 工具('read_file', '{"path":"b.js"}'), 工具('read_file', '{"path":"c.js"}')]),
    'a.js、b.js',
    '最多给两个，第三个就不写了'
  )
  assert.equal(组副题([]), '')
})

test('空输入不报错', () => {
  assert.deepEqual(算分组([]), [])
  assert.deepEqual(算分组(null), [])
  assert.deepEqual(算分组(undefined), [])
})