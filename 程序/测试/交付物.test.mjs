// 交付物解析测试（2026-12-24）
import test from 'node:test'
import assert from 'node:assert/strict'
import { 抠交付们, 看型, 尾名 } from '../../小宿主/界面/src/交付物.js'

test('尾名：Windows 与 POSIX 路径都取最后一段', () => {
  assert.equal(尾名('E:\\长命\\工作篮\\成品.png'), '成品.png')
  assert.equal(尾名('/tmp/a/b.md'), 'b.md')
  assert.equal(尾名(''), '')
})

test('看型：图片/SVG/网页/文档/其他分开', () => {
  assert.equal(看型('a.PNG'), '图')
  assert.equal(看型('a.webp'), '图')
  assert.equal(看型('a.svg'), 'svg')
  assert.equal(看型('a.html'), '网页')
  assert.equal(看型('a.md'), '文')
  assert.equal(看型('a.zip'), '件')
  assert.equal(看型('没有后缀'), '件')
})

test('抠交付们：从 present 的参和结果抠出文件、说明、类型', () => {
  const parts = [
    { type: 'think', text: '该交付了' },
    { type: 'text', text: '做好了' },
    {
      type: 'tool',
      名: 'present',
      参: JSON.stringify({ files: [
        { path: 'E:\\长命\\工作篮\\成品.png', description: '成品图' },
        { path: 'E:\\长命\\工作篮\\交付测试.md', description: '随手写的文档' },
      ] }),
      出: '- E:\\长命\\工作篮\\成品.png（12 KB）：成品图\n- E:\\长命\\工作篮\\交付测试.md（0 KB）：随手写的文档\n\n（页面上这几份会出一张交付卡，用户点得开。）',
      态: '完了',
    },
  ]
  const 们 = 抠交付们(parts)
  assert.equal(们.length, 2)
  assert.equal(们[0].路径, 'E:\\长命\\工作篮\\成品.png')
  assert.equal(们[0].名, '成品.png')
  assert.equal(们[0].型, '图')
  assert.equal(们[0].说明, '成品图')
  assert.equal(们[0].缺失, false)
  assert.equal(们[1].型, '文')
  assert.equal(们[1].说明, '随手写的文档')
})

test('抠交付们：参数缺了就从结果文本兜底抠；找不到的标缺失；同路径去重', () => {
  const parts = [
    { type: 'tool', 名: 'present', 参: '{坏掉的 json', 出: '- D:\\x\\a.md（1 KB）\n- D:\\x\\没了.png（找不到这个文件）\n- D:\\x\\a.md（1 KB）' },
    { type: 'tool', 名: 'present', 参: JSON.stringify({ files: [{ path: 'D:\\x\\a.md' }] }), 出: '- D:\\x\\a.md（1 KB）' },
  ]
  const 们 = 抠交付们(parts)
  assert.equal(们.length, 2, '同一路径只留一份（三条里重复的 a.md 去掉）')
  assert.equal(们[0].名, 'a.md')
  assert.equal(们[1].名, '没了.png')
  assert.equal(们[1].缺失, true)
})

test('抠交付们：没有 present 就没有交付物', () => {
  assert.deepEqual(抠交付们([{ type: 'tool', 名: 'read_file', 参: '{}', 出: '' }, { type: 'text', text: '交付测试.md' }]), [])
  assert.deepEqual(抠交付们(null), [])
})
