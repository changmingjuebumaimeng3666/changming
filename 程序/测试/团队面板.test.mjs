// 团队面板的四只手（2026-12-24）
// 钉住：/agents 带主脑 + 角色的模型/接口/在跑（钥匙不许露出去）；
// /agent/act 的冻结/启用/换模型/改名真改到角色管理器；成功才记进会话账本，没成不记。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 路由表 } from '../../小宿主/宿主/路由表.js'
import { 注册下属 } from '../../小宿主/宿主/路由/下属.js'
import { 取角色管理器, 重置角色管理器 } from '../../小宿主/宿主/角色.js'

function 造家() {
  const 家 = mkdtempSync(join(tmpdir(), '团队面板-'))
  const 记忆 = join(家, '记忆')
  const 角色根 = join(记忆, '角色型')
  mkdirSync(角色根, { recursive: true })
  return { 家, archiveRoot: join(记忆, '茅房'), 角色根 }
}

/** 装路由：读配置/取根/会话都是桩，记下来的账本行放 记 里。 */
function 装路由(家, 记 = [], 依赖 = {}) {
  const 表 = new 路由表()
  const 会话 = { append: (类型, 数据) => { 记.push({ 类型, 数据 }) } }
  注册下属(表, {
    archiveRoot: 家.archiveRoot,
    取会话: () => 会话,
    存账本: () => { 记.push({ 存: true }) },
    位置: { 允许根: 'E:/长命' },
    读配置: () => ({ model: 'deepseek-flash', 接口: 'deepseek', 思考: true, 钥匙: '不该露出去' }),
    取根: () => ({ tools: { 名字表: () => ['a', 'b', 'c'] } }),
    readBody: async (req) => req?.体 ?? {},
    ...依赖,
  })
  return async (路径, { 方法 = 'GET', 体 = null, 查询 = '' } = {}) => {
    const 处理 = 表.找(路径)
    if (!处理) return { ok: false, 错误: '路由没找到：' + 路径 }
    let 出的 = ''
    const res = { writeHead() {}, end: (b) => { 出的 = b } }
    await 处理({ method: 方法, 体 }, res, { searchParams: new URLSearchParams(查询) })
    try { return JSON.parse(出的) } catch { return { ok: false, 错误: '不是 JSON：' + 出的 } }
  }
}

/** 造一个角色（角色卡 + 一页施工记录），走扫盘恢复认回来。 */
function 造角色(家, 名, 卡文) {
  const 库根 = join(家.角色根, 名)
  mkdirSync(join(库根, '施工'), { recursive: true })
  writeFileSync(join(库根, '角色卡.md'), 卡文 ?? ('# ' + 名 + '\n职责：干活\n'), 'utf8')
  writeFileSync(join(库根, '施工', '20260101-1200-干活.md'), '## 干活\n\n### 结果\n干完了。\n', 'utf8')
}

test('/agents：带主脑（模型/接口/允许根/工具数），钥匙不露出去', async () => {
  const 家 = 造家()
  重置角色管理器()
  try {
    造角色(家, '前端', '# 前端\n默认模型：minimax\n接口：minimax\n')
    取角色管理器().设家当({ 角色根: 家.角色根 })
    取角色管理器().扫盘恢复()
    const 调 = 装路由(家)
    const r = await 调('/agents')
    assert.equal(r.ok, true)
    assert.equal(r.主脑.模型, 'deepseek-flash')
    assert.equal(r.主脑.接口, 'deepseek')
    assert.deepEqual(r.主脑.允许根, ['E:/长命'])
    assert.equal(r.主脑.工具数, 3)
    assert.ok(!JSON.stringify(r).includes('不该露出去'), '主脑那把钥匙不许出现在面板数据里')
    const 角 = r.角色们[0]
    assert.equal(角.模型, 'minimax', '角色卡写的默认模型要报出来')
    assert.equal(角.接口, 'minimax', '角色卡写的接口要报出来')
    assert.equal(角.在跑, false)
  } finally {
    重置角色管理器()
    rmSync(家.家, { recursive: true, force: true })
  }
})

test('/agent/act：换模型改角色卡，成功才记账', async () => {
  const 家 = 造家()
  重置角色管理器()
  try {
    造角色(家, '前端', '# 前端\n职责：写界面\n')
    取角色管理器().设家当({ 角色根: 家.角色根 })
    取角色管理器().扫盘恢复()
    const 记 = []
    const 调 = 装路由(家, 记)

    const r1 = await 调('/agent/act', { 方法: 'POST', 体: { 名: '前端', 动作: '换模型', 值: 'deepseek-v4-pro' } })
    assert.equal(r1.ok, true, JSON.stringify(r1))
    const 卡 = readFileSync(join(家.角色根, '前端', '角色卡.md'), 'utf8')
    assert.ok(卡.includes('默认模型：deepseek-v4-pro'), '角色卡写上了新模型')
    assert.ok(卡.includes('职责：写界面'), '原来是正文没被动过')
    const 账 = 记.find((x) => x.类型 === 'user/message')
    assert.ok(账 !== undefined, '成功要记一笔')
    assert.equal(账.数据.来源, '团队', '谁改的：团队')
    assert.ok(账.数据.message.content[0].text.includes('deepseek-v4-pro'), '改了什么要写清楚')
    assert.ok(记.some((x) => x.存 === true), '记完要落盘（存账本）')

    // 清成「跟主脑」：那行要去掉
    const r2 = await 调('/agent/act', { 方法: 'POST', 体: { 名: '前端', 动作: '换模型', 值: '' } })
    assert.equal(r2.ok, true, JSON.stringify(r2))
    const 卡2 = readFileSync(join(家.角色根, '前端', '角色卡.md'), 'utf8')
    assert.ok(!卡2.includes('默认模型：'), '清空后角色卡里不再有默认模型那行')
  } finally {
    重置角色管理器()
    rmSync(家.家, { recursive: true, force: true })
  }
})

test('/agent/act：冻结、启用真改状态；改名真移目录并改角色卡标题', async () => {
  const 家 = 造家()
  重置角色管理器()
  try {
    造角色(家, '前端')
    取角色管理器().设家当({ 角色根: 家.角色根 })
    取角色管理器().扫盘恢复()
    const 记 = []
    const 调 = 装路由(家, 记)

    const 启 = await 调('/agent/act', { 方法: 'POST', 体: { 名: '前端', 动作: '启用' } })
    assert.equal(启.ok, true, JSON.stringify(启))
    assert.equal(取角色管理器().列角色数据()[0].状态, '启用')
    const 冻 = await 调('/agent/act', { 方法: 'POST', 体: { 名: '前端', 动作: '冻结' } })
    assert.equal(冻.ok, true, JSON.stringify(冻))
    assert.equal(取角色管理器().列角色数据()[0].状态, '冻结')

    const 改 = await 调('/agent/act', { 方法: 'POST', 体: { 名: '前端', 动作: '改名', 值: '前端组' } })
    assert.equal(改.ok, true, JSON.stringify(改))
    assert.ok(existsSync(join(家.角色根, '前端组', '角色卡.md')), '目录移过去了')
    assert.ok(!existsSync(join(家.角色根, '前端')), '老目录不在了')
    const 卡 = readFileSync(join(家.角色根, '前端组', '角色卡.md'), 'utf8')
    assert.ok(卡.startsWith('# 前端组'), '角色卡标题跟着改')
    const 们 = 取角色管理器().列角色数据()
    assert.equal(们[0].名, '前端组')
    assert.equal(们[0].施工记录页数, 1, '施工记录跟着走')

    // 没成（重名）不记账
    const 前 = 记.length
    造角色(家, '后端')
    取角色管理器().扫盘恢复()
    const 重 = await 调('/agent/act', { 方法: 'POST', 体: { 名: '后端', 动作: '改名', 值: '前端组' } })
    assert.equal(重.ok, false, '重名要拒')
    assert.equal(记.length, 前, '没成不记账')
  } finally {
    重置角色管理器()
    rmSync(家.家, { recursive: true, force: true })
  }
})

test('/agent/act：不认的动作 400；只认 POST；没给角色名 400', async () => {
  const 家 = 造家()
  try {
    const 调 = 装路由(家)
    assert.equal((await 调('/agent/act', { 方法: 'GET' })).ok, false)
    assert.equal((await 调('/agent/act', { 方法: 'POST', 体: { 动作: '冻结' } })).ok, false)
    assert.equal((await 调('/agent/act', { 方法: 'POST', 体: { 名: '前端', 动作: '瞎写' } })).ok, false)
  } finally {
    rmSync(家.家, { recursive: true, force: true })
  }
})

test('/agents：宿主没给主脑依赖时照样能列（主脑块给默认值，不炸）', async () => {
  const 家 = 造家()
  重置角色管理器()
  try {
    const 表 = new 路由表()
    注册下属(表, { archiveRoot: 家.archiveRoot })
    let 出的 = ''
    await 表.找('/agents')({ method: 'GET' }, { writeHead() {}, end: (b) => { 出的 = b } })
    const r = JSON.parse(出的)
    assert.equal(r.ok, true)
    assert.equal(r.主脑.模型, '')
    assert.deepEqual(r.主脑.允许根, [])
  } finally {
    重置角色管理器()
    rmSync(家.家, { recursive: true, force: true })
  }
})
