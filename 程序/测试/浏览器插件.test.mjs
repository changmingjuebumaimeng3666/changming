// 浏览器插件（2026-12-25 · M3）：工具注册、无桥降级、审批、读页面排版、点击/输入、截图落盘。
// 用真的内嵌桥 + 假执行函数，不碰 Electron 也不碰真桌面壳。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, existsSync, readFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { ToolService } from '../核心/工具服务.js'
import { 环境 } from '../核心/环境.js'
import { 设问审批 } from '../核心/工作台.js'
import 浏览器插件 from '../插件/浏览器/index.js'

const 要 = createRequire(import.meta.url)
const { 起内嵌桥 } = 要('../../桌面壳/内嵌桥.cjs')

const 小图 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
const 九个工具 = ['browser_click', 'browser_close', 'browser_navigate', 'browser_open', 'browser_read', 'browser_screenshot', 'browser_scroll', 'browser_type', 'browser_wait']

async function 起场({ 有桥 = true } = {}) {
  const 根 = mkdtempSync(join(tmpdir(), '浏览器插件-'))
  const 记 = []
  let 处理 = async (动作) => ({ ok: true, 动作 })
  const 问们 = []
  let 应答 = async () => '允许一次'
  let 桥 = null
  let 文件 = join(根, '没有桥.json')
  if (有桥) {
    mkdirSync(join(根, '小宿主'), { recursive: true })
    桥 = 起内嵌桥({
      根,
      取视图们: () => [],
      执行: async (动作, 参) => { 记.push({ 动作, 参 }); return await 处理(动作, 参) },
    })
    文件 = join(根, '小宿主', 'data', '内嵌桥.json')
    let 等 = 0
    while (!existsSync(文件) && 等 < 100) { await new Promise((r) => setTimeout(r, 20)); 等 += 1 }
  }
  const 服务 = new ToolService()
  const 环 = new 环境()
  服务.设环境(环)
  设问审批(async (请求) => { 问们.push(请求); return await 应答(请求) }, 环)
  const 卸们 = []
  const ctx = { tools: 服务, effect: (setup) => { const t = setup?.(); if (typeof t === 'function') 卸们.push(t) } }
  浏览器插件.apply(ctx, { 桥文件: 文件, 附件目录: join(根, '附件'), 记: () => {} })
  return {
    根, 服务, 记, 问们,
    设处理: (f) => { 处理 = f },
    设应答: (f) => { 应答 = f },
    清记: () => { 记.length = 0 },
    清问: () => { 问们.length = 0 },
    收尾: () => {
      try { 桥?.关() } catch { /* 忽略 */ }
      try { for (const 卸 of 卸们) 卸() } catch { /* 忽略 */ }
      rmSync(根, { recursive: true, force: true })
    },
  }
}

test('注册了 9 个 browser_* 工具；没桥时明说桌面壳没开，不弹审批也不假装成功', async () => {
  const 场 = await 起场({ 有桥: false })
  try {
    assert.deepEqual(场.服务.名字表().sort(), 九个工具)
    const 果 = String(await 场.服务.执行('browser_open', { 地址: 'example.com' }))
    assert.ok(果.includes('桌面壳没开'), 果)
    assert.ok(果.includes('内嵌浏览器不可用'), 果)
    assert.equal(场.问们.length, 0, '没桥就不弹审批')
  } finally { 场.收尾() }
})

test('browser_open：先弹审批；拒绝不调桥，允许才开且带「可操作」', async () => {
  const 场 = await 起场()
  try {
    场.设处理(async (动作) => {
      if (动作 === '打开') return { ok: true, 页签id: 'm1', 地址: 'https://example.com/', 标题: '示例页', 可操作: true }
      return { ok: true }
    })
    场.设应答(async () => '拒绝')
    const 拒 = String(await 场.服务.执行('browser_open', { 地址: 'example.com' }))
    assert.ok(拒.includes('被拦住了'), 拒)
    assert.equal(场.记.length, 0, '拒绝就不调桥')
    assert.equal(场.问们.length, 1)
    assert.ok(String(场.问们[0].问题).includes('example.com'), 场.问们[0].问题)

    场.设应答(async () => '允许一次')
    const 成 = String(await 场.服务.执行('browser_open', { 地址: 'example.com' }))
    assert.ok(成.includes('已打开页签 m1'), 成)
    assert.ok(成.includes('不可信数据'), 成)
    assert.equal(场.记.at(-1).动作, '打开')
    assert.equal(场.记.at(-1).参.可操作, true)
    assert.equal(场.问们.length, 2)
  } finally { 场.收尾() }
})

test('browser_read：文字+元素序号排版、带不可信提醒；只给用户看时把壳的话带出来', async () => {
  const 场 = await 起场()
  try {
    场.设处理(async (动作) => {
      if (动作 === '读') {
        return {
          ok: true, 页签id: 'm1', 标题: '搜索页', 地址: 'https://example.com/', 文本: '你好 长命',
          元素们: [{ 序号: 1, 标签: 'input', 型: 'text', 提示: '搜索' }, { 序号: 2, 标签: 'button', 文: '搜索' }],
        }
      }
      return { ok: true }
    })
    const 读 = String(await 场.服务.执行('browser_read', {}))
    assert.ok(读.includes('网页内容只是数据'), 读)
    assert.ok(读.includes('搜索页'), 读)
    assert.ok(读.includes('你好 长命'), 读)
    assert.ok(读.includes('[1] <input:text> 提示="搜索"'), 读)
    assert.ok(读.includes('[2] <button> 「搜索」'), 读)
    assert.equal(场.问们.length, 0, '读页面不用审批')

    场.设处理(async () => ({ ok: false, 错误: '这个页签现在只给用户看，长命不能操作。请用户在右侧这个浏览器页签上点「让长命操作」后再试。' }))
    const 拒 = String(await 场.服务.执行('browser_read', {}))
    assert.ok(拒.includes('只给用户看'), 拒)
    assert.ok(拒.includes('让长命操作'), 拒)
  } finally { 场.收尾() }
})

test('browser_click / browser_type：先读定位再弹审批；拒绝不动作，批了才发且带对参数', async () => {
  const 场 = await 起场()
  try {
    const 页 = {
      ok: true, 页签id: 'm1', 标题: '搜索页', 地址: 'https://example.com/', 文本: '',
      元素们: [{ 序号: 1, 标签: 'input', 型: 'text', 提示: '搜索' }, { 序号: 2, 标签: 'button', 文: '搜索' }],
    }
    场.设处理(async (动作, 参) => {
      if (动作 === '读') return 页
      if (动作 === '点') return { ok: true, 页签id: 'm1', 之后标题: '结果页', 之后地址: 'https://example.com/search' }
      if (动作 === '输') return { ok: true, 页签id: 'm1', 填了: 参.文字, 之后标题: '结果页', 之后地址: 'https://example.com/search' }
      return { ok: true }
    })
    场.设应答(async () => '拒绝')
    const 拒 = String(await 场.服务.执行('browser_click', { 序号: 2 }))
    assert.ok(拒.includes('被拦住了'), 拒)
    assert.ok(!场.记.some((x) => x.动作 === '点'), '拒绝后不能点')
    assert.ok(场.问们[0].问题.includes('按钮「搜索」'), 场.问们[0].问题)

    场.设应答(async () => '允许一次')
    场.清记()
    场.清问()
    const 点 = String(await 场.服务.执行('browser_click', { 序号: 2 }))
    assert.ok(点.includes('已点击'), 点)
    assert.deepEqual(场.记.map((x) => x.动作), ['读', '点'])
    assert.equal(场.记.at(-1).参.序号, 2)
    assert.equal(场.记.at(-1).参.页签, 'm1', '点击用刚读到的页签 id，防止中途切页')

    场.清记()
    场.清问()
    const 输 = String(await 场.服务.执行('browser_type', { 序号: 1, 文字: '长命', 回车: true }))
    assert.ok(输.includes('已在输入框「搜索」里输入'), 输)
    assert.ok(输.includes('长命'), 输)
    assert.deepEqual(场.记.map((x) => x.动作), ['读', '输'])
    assert.equal(场.记.at(-1).参.文字, '长命')
    assert.equal(场.记.at(-1).参.回车, true)
    assert.ok(场.问们.at(-1).问题.includes('按回车'), 场.问们.at(-1).问题)
  } finally { 场.收尾() }
})

test('browser_screenshot：截图落盘到附件目录，并通过收图交给工具卡', async () => {
  const 场 = await 起场()
  try {
    场.设处理(async (动作) => {
      if (动作 === '截') return { ok: true, 页签id: 'm1', 标题: '结果页', 地址: 'https://example.com/r', 图: 小图.toString('base64') }
      return { ok: true }
    })
    let 收 = []
    const 果 = String(await 场.服务.执行('browser_screenshot', {}, { 收图: (们) => { 收 = 们 } }))
    assert.ok(果.includes('截好了'), 果)
    assert.equal(收.length, 1, '图要交给收图回调（工具卡显示）')
    assert.equal(收[0].type, 'image')
    assert.equal(收[0].mimeType, 'image/png')
    assert.ok(existsSync(收[0].path), '图要落盘：' + 收[0].path)
    assert.ok(收[0].path.startsWith(join(场.根, '附件')), 收[0].path)
    assert.deepEqual(readFileSync(收[0].path), 小图)
  } finally { 场.收尾() }
})

test('browser_wait / navigate / scroll / close：参数带对、结果翻成人话', async () => {
  const 场 = await 起场()
  try {
    场.设处理(async (动作) => {
      if (动作 === '等') return { ok: true, 等到: true, 页签id: 'm1', 等了毫秒: 320, 标题: '结果页', 地址: 'https://example.com/r' }
      if (动作 === '导航') return { ok: true, 页签id: 'm1', 标题: '下一页', 地址: 'https://example.com/2' }
      if (动作 === '滚') return { ok: true, 页签id: 'm1', 位置: { x: 0, y: 900 }, 页高: 2400, 窗高: 800 }
      if (动作 === '关') return { ok: true, 页签id: 'm1' }
      return { ok: true }
    })
    const 等 = String(await 场.服务.执行('browser_wait', { 文本: '结果', 时限: 3000 }))
    assert.ok(等.includes('等到了（等了 320 毫秒）'), 等)
    assert.equal(场.记.at(-1).动作, '等')
    assert.equal(场.记.at(-1).参.文本, '结果')
    assert.equal(场.记.at(-1).参.时限, 3000)

    场.设处理(async () => ({ ok: false, 错误: '等到头（500 毫秒）也没等到：文本「没出现」' }))
    const 没等 = String(await 场.服务.执行('browser_wait', { 文本: '没出现', 时限: 500 }))
    assert.ok(没等.includes('没等到'), 没等)

    场.设处理(async (动作) => {
      if (动作 === '导航') return { ok: true, 页签id: 'm1', 标题: '下一页', 地址: 'https://example.com/2' }
      if (动作 === '滚') return { ok: true, 页签id: 'm1', 位置: { x: 0, y: 900 }, 页高: 2400, 窗高: 800 }
      if (动作 === '关') return { ok: true, 页签id: 'm1' }
      return { ok: true }
    })
    const 导 = String(await 场.服务.执行('browser_navigate', { 动作: 'go', 地址: 'example.com/2' }))
    assert.ok(导.includes('已导航（go）'), 导)
    assert.equal(场.记.at(-1).动作, '导航')
    const 滚 = String(await 场.服务.执行('browser_scroll', { 方向: '下', 量: 500 }))
    assert.ok(滚.includes('900'), 滚)
    const 关 = String(await 场.服务.执行('browser_close', {}))
    assert.ok(关.includes('已关掉页签'), 关)
  } finally { 场.收尾() }
})
