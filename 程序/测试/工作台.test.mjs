// 工作台页签模型测试（2026-12-25 · M0）
import test from 'node:test'
import assert from 'node:assert/strict'
import { 空态, 开页签, 关页签, 切页签, 更新页签, 存页签, 读页签, 种文, 页签上限 } from '../../小宿主/界面/src/工作台.js'

const 文 = (路径, 补 = {}) => ({ 类: '文件', 标题: 路径.split('/').pop(), 路径, 种: 'markdown', 文本: '# hi', 状态: '就绪', ...补 })

test('开页签：同路径只开一个，再开就聚焦；不同路径各占一个', () => {
  let 态 = 空态()
  态 = 开页签(态, 文('E:/a/一.md'))
  态 = 开页签(态, 文('E:/a/二.md'))
  assert.equal(态.页签们.length, 2)
  assert.equal(态.当前, 态.页签们[1].id)
  态 = 开页签(态, 文('E:/a/一.md'))
  assert.equal(态.页签们.length, 2, '同一路径不新增页签')
  assert.equal(态.当前, 态.页签们[0].id, '已存在的页签被聚焦')
})

test('关页签：关当前选中右边，没右边选左边；关非当前不动当前', () => {
  let 态 = 空态()
  态 = 开页签(态, 文('E:/a.md'))
  态 = 开页签(态, 文('E:/b.md'))
  态 = 开页签(态, 文('E:/c.md'))
  const [甲, 乙, 丙] = 态.页签们.map((x) => x.id)
  态 = 切页签(态, 甲)
  态 = 关页签(态, 甲)
  assert.equal(态.当前, 乙, '关掉最左边，选右边的邻')
  态 = 关页签(态, 丙)
  assert.equal(态.当前, 乙, '关掉非当前页签，当前不变')
  态 = 关页签(态, 乙)
  assert.equal(态.当前, null)
  assert.equal(态.页签们.length, 0)
})

test('页签上限 8：超出淘汰最久没用的一个，不淘汰刚开的', () => {
  let 态 = 空态()
  for (let i = 0; i < 页签上限; i += 1) 态 = 开页签(态, 文('E:/' + i + '.md'))
  const 一号 = 态.页签们[0].id
  态 = 切页签(态, 一号)
  态 = 开页签(态, 文('E:/新.md'))
  assert.equal(态.页签们.length, 页签上限)
  assert.ok(态.页签们.some((x) => x.id === 一号), '刚用过的那个留着')
  assert.ok(!态.页签们.some((x) => x.路径 === 'E:/1.md'), '最久没用的那个被淘汰')
  assert.equal(态.页签们.find((x) => x.id === 态.当前)?.路径, 'E:/新.md')
})

test('存页签：只存骨架（不带正文/种），读回来还能用；坏数据返回 null', () => {
  let 态 = 空态()
  态 = 开页签(态, 文('E:/a.md', { 来源: '长命' }))
  const 串 = 存页签(态)
  const 物 = JSON.parse(串)
  assert.equal(物.页签们.length, 1)
  assert.equal(物.页签们[0].路径, 'E:/a.md')
  assert.equal(物.页签们[0].种, undefined, '种不落盘，恢复时再拉')
  assert.equal(物.页签们[0].文本, undefined, '正文不落盘')
  const 回 = 读页签(串)
  assert.equal(回.页签们.length, 1)
  assert.equal(回.当前, 态.当前)
  assert.equal(读页签('{坏 json'), null)
  assert.equal(读页签(''), null)
  assert.equal(读页签('{"页签们":[]}'), null, '空表当没有')
})

test('更新页签：只改指定那个；种文 给头里徽标用', () => {
  let 态 = 空态()
  态 = 开页签(态, 文('E:/a.md'))
  const id = 态.当前
  态 = 更新页签(态, id, { 状态: '失败', 错误: '打不开' })
  assert.equal(态.页签们[0].状态, '失败')
  assert.equal(种文(态.页签们[0]), 'Markdown')
  assert.equal(种文({ 类: '文件', 种: 'image' }), '图片')
  assert.equal(种文({ 类: '文件', 种: 'pdf' }), 'PDF')
  assert.equal(种文({ 类: '文件', 种: 'docx' }), 'Word')
  assert.equal(种文({ 类: '文件', 种: 'xlsx' }), '表格')
  assert.equal(种文({ 类: '文件', 种: 'pptx' }), '幻灯片')
  assert.equal(种文({ 类: '文件', 种: 'audio' }), '音频')
  assert.equal(种文({ 类: '文件', 种: 'video' }), '视频')
  assert.equal(种文({ 类: '文件', 种: 'binary' }), '文件')
  assert.equal(种文({ 类: '浏览器', 地址: 'https://x' }), '浏览器')
  assert.equal(种文({ 类: '审查' }), '审查')
  assert.equal(种文(null), '')
})
