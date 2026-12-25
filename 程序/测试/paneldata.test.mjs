// 下属接口（2026-12-24）
// 前端三个面板（子智能体/项目/技能）的数据源。钉住的是「前端拿到什么」，
// 不是「内部怎么实现」——内部换了实现，前端契约不能跟着变。
//
// 为什么这几个接口要有测试：它们是前端唯一的数据入口，
// 形状一变前端就白屏或空列表，而前端是后面才写的、当时未必立刻发现。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { 路由表 } from '../../小宿主/宿主/路由表.js'
const 这目录 = dirname(fileURLToPath(import.meta.url))
import { 注册下属 } from '../../小宿主/宿主/路由/下属.js'
import { 取角色管理器, 重置角色管理器 } from '../../小宿主/宿主/角色.js'
import { 取项目管理器, 重置项目管理器 } from '../../小宿主/宿主/项目.js'
import { 列项目数据 } from '../核心/项目库.js'
import { 列技能 } from '../核心/技能.js'

/** 起一套临时家目录：家\记忆\{茅房,角色型,项目,技能}。 */
function 造家() {
  const 家 = mkdtempSync(join(tmpdir(), '下属-'))
  const 记忆 = join(家, '记忆')
  const archiveRoot = join(记忆, '茅房')
  const 角色根 = join(记忆, '角色型')
  const 项目根 = join(记忆, '项目')
  mkdirSync(archiveRoot, { recursive: true })
  mkdirSync(角色根, { recursive: true })
  mkdirSync(项目根, { recursive: true })
  return { 家, archiveRoot, 角色根, 项目根 }
}

/** 把路由表装上，返一个能调的处理函数。 */
function 装路由(archiveRoot) {
  const 表 = new 路由表()
  注册下属(表, { archiveRoot })
  return async (路径, 查询 = '') => {
    const 处理 = 表.找(路径)
    if (!处理) return { ok: false, 错误: '路由没找到：' + 路径 }
    let 出的 = ''
    const res = { writeHead() {}, end(体) { 出的 = 体 } }
    const url = { searchParams: new URLSearchParams(查询) }
    await 处理({ method: 'GET' }, res, url)
    try { return JSON.parse(出的) } catch { return { ok: false, 错误: '不是 JSON：' + 出的 } }
  }
}

test('路由都登记上了：四个只读接口 + 读一份技能', async () => {
  const 家 = 造家()
  try {
    const 表 = new 路由表()
    注册下属(表, { archiveRoot: 家.archiveRoot })
    const 路径们 = 表.路径们()
    for (const p of ['/agents', '/projects', '/skills', '/skill', '/agent/log']) {
      assert.ok(路径们.includes(p), '少了路由：' + p)
    }
  } finally {
    rmSync(家.家, { recursive: true, force: true })
  }
})

test('/agents 列出角色：名、状态、施工记录页数', async () => {
  const 家 = 造家()
  try {
    // 造一个角色：有角色卡 + 一页施工记录
    const 库根 = join(家.角色根, '前端')
    mkdirSync(join(库根, '施工'), { recursive: true })
    writeFileSync(join(库根, '角色卡.md'), '# 前端\n职责：写界面。\n', 'utf8')
    writeFileSync(join(库根, '施工', '20260101-1200-干活.md'), '## 干活\n\n### 结果\n干完了。\n', 'utf8')

    重置角色管理器()
    取角色管理器().设家当({ 角色根: 家.角色根 })
    取角色管理器().扫盘恢复()

    const 调 = 装路由(家.archiveRoot)
    const r = await 调('/agents')
    assert.equal(r.ok, true)
    assert.equal(r.角色们.length, 1)
    const 角 = r.角色们[0]
    assert.equal(角.名, '前端')
    assert.equal(角.状态, '冻结')          // 扫盘恢复出来的一律是冻结，不在启动时偷跑
    assert.equal(角.施工记录页数, 1)
    assert.equal(角.有角色卡, true)
  } finally {
    重置角色管理器()
    rmSync(家.家, { recursive: true, force: true })
  }
})

test('扫盘恢复：盘上有角色卡就认，没角色卡不认', async () => {
  const 家 = 造家()
  try {
    // 一个有角色卡，一个只有空目录
    mkdirSync(join(家.角色根, '有卡'), { recursive: true })
    writeFileSync(join(家.角色根, '有卡', '角色卡.md'), '# 有卡\n', 'utf8')
    mkdirSync(join(家.角色根, '没卡'), { recursive: true })

    重置角色管理器()
    取角色管理器().设家当({ 角色根: 家.角色根 })
    const r = 取角色管理器().扫盘恢复()
    assert.equal(r.恢复, 1)
    const 角色们 = 取角色管理器().列角色数据()
    assert.equal(角色们.length, 1)
    assert.equal(角色们[0].名, '有卡')
  } finally {
    重置角色管理器()
    rmSync(家.家, { recursive: true, force: true })
  }
})

test('/agent/log 能读到施工记录全文；不存在的角色报错', async () => {
  const 家 = 造家()
  try {
    const 库根 = join(家.角色根, '前端')
    mkdirSync(join(库根, '施工'), { recursive: true })
    writeFileSync(join(库根, '角色卡.md'), '# 前端\n', 'utf8')
    writeFileSync(join(库根, '施工', '20260101-1200-干活.md'), '## 干活\n\n### 结果\n原样这句话。\n', 'utf8')

    重置角色管理器()
    取角色管理器().设家当({ 角色根: 家.角色根 })
    取角色管理器().扫盘恢复()

    const 调 = 装路由(家.archiveRoot)
    const r = await 调('/agent/log', '名=前端')
    assert.equal(r.ok, true)
    assert.equal(r.记录们.length, 1)
    assert.ok(String(r.记录们[0].内容).includes('原样这句话。'))

    const 没有 = await 调('/agent/log', '名=压根没有')
    assert.equal(没有.ok, false)
    assert.ok(String(没有.错误).includes('没有这个角色'))
  } finally {
    重置角色管理器()
    rmSync(家.家, { recursive: true, force: true })
  }
})

test('/projects 列出项目：四行单一真值（目标/验收/状态/下一步）', async () => {
  const 家 = 造家()
  try {
    const 卡 = '# 改界面\n\n目标：把设置页修好\n验收：npm run check 全绿\n状态：干到第 3 步\n下一步：改那个抢类名的\n'
    mkdirSync(join(家.项目根, '改界面'), { recursive: true })
    writeFileSync(join(家.项目根, '改界面', '项目卡.md'), 卡, 'utf8')

    重置项目管理器()
    取项目管理器().设家当({ 项目根: 家.项目根 })

    const 调 = 装路由(家.archiveRoot)
    const r = await 调('/projects')
    assert.equal(r.ok, true)
    assert.equal(r.项目们.length, 1)
    const 项 = r.项目们[0]
    assert.equal(项.名, '改界面')
    assert.equal(项.目标, '把设置页修好')
    assert.equal(项.验收, 'npm run check 全绿')
    assert.equal(项.状态, '干到第 3 步')
    assert.equal(项.下一步, '改那个抢类名的')
  } finally {
    重置项目管理器()
    rmSync(家.家, { recursive: true, force: true })
  }
})

test('/skills 列出技能：名、说明、核对日、多少天没核', async () => {
  const 家 = 造家()
  try {
    mkdirSync(join(家.archiveRoot, '..', '技能'), { recursive: true })
    const 今 = new Date()
    const 今文 = 今.getFullYear() + '-' + String(今.getMonth() + 1).padStart(2, '0') + '-' + String(今.getDate()).padStart(2, '0')
    writeFileSync(join(家.archiveRoot, '..', '技能', '前端规范.md'), '# 前端规范\n\n类名一律带前缀。\n\n最后核对：' + 今文 + '\n', 'utf8')

    const 调 = 装路由(家.archiveRoot)
    const r = await 调('/skills')
    assert.equal(r.ok, true)
    assert.equal(r.技能们.length, 1)
    const s = r.技能们[0]
    assert.equal(s.名, '前端规范')
    assert.equal(s.说明, '类名一律带前缀。')
    assert.equal(s.核对日, 今文)
    assert.equal(s.天数, 0)
  } finally {
    rmSync(家.家, { recursive: true, force: true })
  }
})

test('技能超过 30 天没核对，天数要报出来（前端据此标红）', async () => {
  const 家 = 造家()
  try {
    mkdirSync(join(家.archiveRoot, '..', '技能'), { recursive: true })
    writeFileSync(join(家.archiveRoot, '..', '技能', '老技能.md'), '# 老技能\n\n说明在这。\n\n最后核对：2026-01-01\n', 'utf8')
    const { 技能们 } = 列技能(家.archiveRoot)
    assert.equal(技能们.length, 1)
    assert.ok(技能们[0].天数 > 30, '天数应该报出来，实际 ' + 技能们[0].天数)
  } finally {
    rmSync(家.家, { recursive: true, force: true })
  }
})

test('没有角色/项目/技能时不报错，返回空列表（前端要能直接渲染）', async () => {
  const 家 = 造家()
  try {
    重置角色管理器()
    重置项目管理器()
    取角色管理器().设家当({ 角色根: 家.角色根 })
    取项目管理器().设家当({ 项目根: 家.项目根 })

    const 调 = 装路由(家.archiveRoot)
    for (const p of ['/agents', '/projects', '/skills']) {
      const r = await 调(p)
      assert.equal(r.ok, true, p + ' 应该 ok')
      const 键 = p === '/agents' ? '角色们' : (p === '/projects' ? '项目们' : '技能们')
      assert.deepEqual(r[键], [], p + ' 应该返回空数组，不是报错')
    }
  } finally {
    重置角色管理器()
    重置项目管理器()
    rmSync(家.家, { recursive: true, force: true })
  }
})

// 这条是 2026-12-24 浏览器实测时踩出来的坑：
// 服务端拿 URL.pathname 做精确匹配，而中文路径在 URL 里是编码态
// （/agent/施工 → /agent/%E6%96%BD%E5%B7%A5），跟路由表里登记的原文对不上
// → 掉进老路由 → 页面报 not found。
// 所以登记的路径必须全 ASCII；要中文就放查询参数（?名=xxx，服务端会自动解码）。
test('所有路由路径都必须是 ASCII：中文路径会被 URL 编码，精确匹配必然落空', () => {
  const 路由目录 = join(这目录, '..', '..', '小宿主', '宿主', '路由')
  const 文件们 = readdirSync(路由目录).filter((f) => f.endsWith('.js'))
  const 毛病 = []
  for (const f of 文件们) {
    const 文本 = readFileSync(join(路由目录, f), 'utf8')
    for (const m of 文本.matchAll(/登记\(\s*'([^']+)'/g)) {
      const 有非ascii = Array.from(m[1]).some((c) => c.codePointAt(0) > 127)
      if (有非ascii) 毛病.push(f + ' → ' + m[1])
    }
  }
  assert.deepEqual(毛病, [], '路由路径不能有中文（中文放查询参数里）：' + 毛病.join('；'))
})
