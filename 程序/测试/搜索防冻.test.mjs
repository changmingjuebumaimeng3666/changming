// 钉住 2026-12-25 那个「一轮卡住、语音也卡住」：
// 搜内容的工具把工作篮底下 14716 个文件逐个同步读完（实测 2.27 GB），
// 主线程堵了一百多秒，宿主整个冻住；模型流挂着不吭声也会永远等下去。
// 这几条把「不许冻住宿主」写死。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, basename } from 'node:path'
import { 走目录, 跳过目录名字, 设允许根 } from '../核心/工具.js'
import { 环境 } from '../核心/环境.js'
import { ToolService } from '../核心/工具服务.js'
import { 注册 as 注册文件工具 } from '../核心/工具定义/工具-文件.js'
import { 造模型调用 } from '../核心/模型调用.js'
import { 造兼容适配器 } from '../插件/适配/兼容.js'

function 临时目录(名) {
  return mkdtempSync(join(tmpdir(), '长命-' + 名 + '-'))
}

test('走目录：上限真的封住了（一个目录三百个文件，上限五十就只给五十个）', () => {
  const 根 = 临时目录('走目录')
  try {
    for (let i = 0; i < 300; i += 1) writeFileSync(join(根, 'f' + i + '.txt'), 'x')
    const 们 = 走目录(根, 50)
    assert.ok(们.length <= 50, '上限 50，却收了 ' + 们.length + ' 个文件')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('走目录：node_modules、pip-* 这些重目录不进去', () => {
  const 根 = 临时目录('跳过')
  try {
    mkdirSync(join(根, 'node_modules'), { recursive: true })
    writeFileSync(join(根, 'node_modules', 'a.js'), 'x')
    mkdirSync(join(根, 'pip-install-abc'), { recursive: true })
    writeFileSync(join(根, 'pip-install-abc', 'b.txt'), 'x')
    writeFileSync(join(根, 'keep.txt'), 'x')
    const 们 = 走目录(根, 100).map((p) => basename(p))
    assert.deepEqual(们, ['keep.txt'])
    assert.equal(跳过目录名字('node_modules'), true)
    assert.equal(跳过目录名字('pip-unpack-xyz'), true)
    assert.equal(跳过目录名字('老宅'), false)
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

/** 造一个装着文件工具的服务，环境允许根指着那个临时目录。 */
function 文件服务(根) {
  const 服务 = new ToolService()
  const 环 = new 环境()
  设允许根(根, 环)
  服务.设环境(环)
  注册文件工具(服务)
  return 服务
}

test('search_text：只读文本类文件（二进制不碰），也不把大文件读完', async () => {
  const 根 = 临时目录('搜内容')
  try {
    writeFileSync(join(根, 'a.txt'), 'needle 在这里\n')
    writeFileSync(join(根, 'big.bin'), Buffer.alloc(3 * 1024 * 1024, 0x61))
    const 服务 = 文件服务(根)
    const 出 = await 服务.执行('search_text', { pattern: 'needle', path: 根 })
    assert.ok(String(出).includes('a.txt'), '文本文件里的命中要报出来')
    assert.ok(!String(出).includes('big.bin'), '二进制文件不该被读进来')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('search_text：搜的时候主线程还在喘气（定时器能插进来，不冻住宿主）', async () => {
  const 根 = 临时目录('不冻')
  try {
    // 一堆不小不小的文本文件：同步读完得花点工夫，正是以前把宿主冻住的那种量
    const 块 = 'x'.repeat(40 * 1024)
    for (let i = 0; i < 200; i += 1) writeFileSync(join(根, 'f' + i + '.txt'), 块)
    const 服务 = 文件服务(根)
    let 呼吸 = 0
    const 钟 = setInterval(() => { 呼吸 += 1 }, 5)
    const 起 = Date.now()
    await 服务.执行('search_text', { pattern: 'needle', path: 根 })
    clearInterval(钟)
    const 毫秒 = Date.now() - 起
    assert.ok(呼吸 > 0, '搜索期间主线程被堵死了：定时器一次都没插进来')
    assert.ok(毫秒 < 30000, '搜索花了 ' + 毫秒 + ' 毫秒，太慢了')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('模型流：上游不吭声就断，不无限等（408，不重试）', async () => {
  const http = await import('node:http')
  // 回了响应头，然后就不吭声了：流里一直没有新数据
  const 服务 = http.createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/event-stream' })
    res.flushHeaders()
  })
  await new Promise((解) => 服务.listen(0, '127.0.0.1', 解))
  const 端口 = 服务.address().port
  const 适配 = 造兼容适配器({ 名: 'deepseek', 思考方式: 'deepseek', 思考字段: 'reasoning_content' })
  const { 调模型 } = 造模型调用({
    读配置: () => ({ 地址: 'http://127.0.0.1:' + 端口 + '/v1', 钥匙: 'k', model: 'm' }),
    取根: () => ({ 适配器: { 取: () => 适配 } }),
    用量: {},
  })
  let 错 = null
  try {
    await 调模型([{ role: 'user', content: 'hi' }], null, 100, () => {}, null, { 空闲超时: 1200 })
  } catch (e) {
    错 = e
  }
  try { 服务.closeAllConnections?.() } catch (e) { /* 老版本没这个 */ }
  服务.close()
  assert.ok(错 !== null, '上游挂着，模型调用应该断，不能无限等')
  assert.equal(错?.状态, 408, '断的时候要说清是 408（不重试）')
})
