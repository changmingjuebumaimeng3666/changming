// 工作台页签模型测试（2026-12-25 · M0）
import test from 'node:test'
import assert from 'node:assert/strict'
import { 空态, 开页签, 收长命页签, 关页签, 切页签, 更新页签, 存页签, 读页签, 种文, 页签上限 } from '../../小宿主/界面/src/工作台.js'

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

test('收长命页签：用壳给的 id，默认聚焦；锁住当前页签时不抢焦点；同 id 更新不重复', () => {
  let 态 = 空态()
  态 = 开页签(态, 文('E:/a.md'))
  const 原当前 = 态.当前
  态 = 收长命页签(态, { id: 'm1', 类: '浏览器', 标题: '搜索', 地址: 'https://example.com', 来源: '长命' })
  assert.equal(态.页签们.length, 2)
  assert.equal(态.当前, 'm1', '默认聚焦长命开的页签')
  assert.equal(态.页签们.find((x) => x.id === 'm1')?.来源, '长命')
  assert.equal(态.页签们.find((x) => x.id === 'm1')?.类, '浏览器')

  态 = 更新页签(态, 'm1', { 锁: true })
  态 = 收长命页签(态, { id: 'm2', 类: '浏览器', 标题: '第二个', 地址: 'https://example.org', 来源: '长命' }, { 不抢: true })
  assert.equal(态.当前, 'm1', '锁住时当前页签不被抢走')
  assert.ok(态.页签们.some((x) => x.id === 'm2'), '页签还是要加进去')

  态 = 收长命页签(态, { id: 'm2', 类: '浏览器', 标题: '变了', 地址: 'https://example.org/x', 来源: '长命' }, { 不抢: true })
  assert.equal(态.页签们.filter((x) => x.id === 'm2').length, 1, '同 id 不重复')
  assert.equal(态.页签们.find((x) => x.id === 'm2')?.标题, '变了')

  for (let i = 0; i < 10; i += 1) {
    态 = 收长命页签(态, { id: 'n' + i, 类: '浏览器', 标题: 'n' + i, 地址: 'https://n' + i + '.test', 来源: '长命' })
  }
  assert.equal(态.页签们.length, 页签上限)
  assert.ok(态.页签们.some((x) => x.id === 'n9'))
  assert.ok(!态.页签们.some((x) => x.id === 原当前), '最久没用的被淘汰')
})

test('审查页签：按路径+基准去重；两版对比的旧/新路径能落盘', () => {
  let 态 = 空态()
  const 审 = (路径, 基准, 补 = {}) => ({ 类: '审查', 标题: '改动', 路径, 基准, ...补 })
  态 = 开页签(态, 审('E:/a.txt', 'HEAD'))
  态 = 开页签(态, 审('E:/a.txt', 'HEAD~1'))
  assert.equal(态.页签们.length, 2, '路径相同但基准不同各开一个')
  态 = 开页签(态, 审('E:/a.txt', 'HEAD'))
  assert.equal(态.页签们.length, 2, '同路径同基准不重复开')
  assert.equal(态.当前, 态.页签们[0].id, '重复打开会聚焦已有审查页签')
  态 = 开页签(态, 审('E:/旧.txt → E:/新.txt', '两版', { 旧路径: 'E:/旧.txt', 新路径: 'E:/新.txt' }))
  const 存 = 存页签(态)
  assert.ok(存.includes('基准'), '基准要落盘')
  const 回 = 读页签(存)
  const 两 = 回.页签们.find((x) => x.基准 === '两版')
  assert.ok(两 !== undefined, '两版审查页签还在')
  assert.equal(两.类, '审查')
  assert.equal(两.旧路径, 'E:/旧.txt')
  assert.equal(两.新路径, 'E:/新.txt')
})
