// 效果图切块（2026-12-24）：正文里的 html/svg 围栏要能被认出来，交给沙箱卡片画。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 切效果图, 包svg文档 } from '../../小宿主/界面/src/效果图.js'

const 围 = '\`\`\`'

test('切效果图：html / svg 围栏切成图段，其余是文字段', () => {
  const 文 = '前面\n' + 围 + 'html\n<div>你好</div>\n' + 围 + '\n中间\n' + 围 + 'SVG\n<svg></svg>\n' + 围 + '\n后面'
  const 段们 = 切效果图(文)
  assert.deepEqual(段们.map((x) => x.类), ['文', '图', '文', '图', '文'])
  assert.equal(段们[1].种, 'html')
  assert.equal(段们[1].码, '<div>你好</div>\n')
  assert.equal(段们[3].种, 'svg')
  assert.equal(段们[3].码, '<svg></svg>\n')
})

test('切效果图：没有效果图围栏时原样一段文字（js 围栏不算）', () => {
  const 文 = '普通文字\n' + 围 + 'js\n1 + 1\n' + 围
  const 段们 = 切效果图(文)
  assert.equal(段们.length, 1)
  assert.equal(段们[0].类, '文')
  assert.equal(段们[0].文, 文)
})

test('切效果图：空输入给一段空文字', () => {
  assert.deepEqual(切效果图(''), [{ 类: '文', 文: '' }])
})

test('包svg文档：把 svg 套进白底居中的 HTML 文档', () => {
  const 文 = 包svg文档('<svg></svg>')
  assert.ok(文.startsWith('<!doctype html>'))
  assert.ok(文.includes('<svg></svg>'))
})
