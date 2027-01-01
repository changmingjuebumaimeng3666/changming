// 端到端：临时实例（2027-01-01）
//
// 验的是真东西：起一个临时实例（家、配置、钱包都在临时目录），跑一轮，
// 然后看真家（长命根下的 家）一个字节有没有变。
//
// 这条测试的全部意义就一句：**临时实例真的不碰真家**。
// 碰了就是白做——隔离是后面一切（无头、并行、多实例）的地基。
//
// 假模型跑在本测试进程里，临时实例通过环境变量指过去：不联网、不花钱。

import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, mkdtempSync, readdirSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { 造假模型, 长命根 } from './端到端-公共.mjs'
import { 起临时实例, 派生配置, 读生产配置 } from '../工具/临时实例.mjs'

const 真家 = resolve(长命根, '家')

/** 起一个假模型，给临时实例指过去。 */
async function 起假模型(剧本 = [{ 正文: '干完了。' }]) {
  const 假 = 造假模型(剧本)
  await new Promise((做) => 假.server.listen(0, '127.0.0.1', 做))
  const 端口 = 假.server.address().port
  return {
    端口,
    请求们: 假.请求们,
    环境: { DEEPSEEK_BASE_URL: `http://127.0.0.1:${端口}/v1`, DEEPSEEK_API_KEY: 'test-key-not-real' },
    关: async () => { await new Promise((做) => 假.server.close(() => 做())) },
  }
}

/** 快照一个目录：相对路径 + 大小 + 改了没改。用来比对「有没有被碰」。 */
function 快照(根) {
  const 出 = new Map()
  if (!existsSync(根)) return 出
  const 走 = (目) => {
    let 项们 = []
    try { 项们 = readdirSync(目, { withFileTypes: true }) } catch { return }
    for (const 项 of 项们) {
      const 全 = join(目, 项.name)
      if (项.isDirectory()) 走(全)
      else {
        try {
          const s = statSync(全)
          出.set(全.slice(根.length), s.size + ':' + s.mtimeMs)
        } catch { /* 读不到就当没有 */ }
      }
    }
  }
  走(根)
  return 出
}

/** 比对两个快照，返回变了哪些。 */
function 变了(前, 后) {
  const 差 = []
  for (const [k, v] of 后) {
    if (前.get(k) !== v) 差.push('多了或变了：' + k)
  }
  for (const k of 前.keys()) {
    if (!后.has(k)) 差.push('没了：' + k)
  }
  return 差
}

/** 生产宿主在不在跑？在跑的话它自己也会写真家（心跳、审计），比对就不作数了。 */
async function 生产在跑() {
  try {
    const 答 = await fetch('http://127.0.0.1:8123/health')
    return 答.status < 500
  } catch {
    return false
  }
}

test('临时实例：派生的配置里没有生产路径，模型段照抄生产', () => {
  const 临时家 = mkdtempSync(join(tmpdir(), '临时实例-'))
  const 配 = 派生配置({ 家目录: 临时家, 端口: 8131 })
  const 生产 = 读生产配置()
  assert.equal(配.端口, 8131, '端口改了')
  assert.ok(String(配.记忆根).startsWith(临时家), '记忆根在临时家')
  assert.ok(String(配.地盘).startsWith(临时家), '地盘在临时家')
  assert.ok(String(配.允许根) === 临时家, '允许根就是临时家')
  for (const 根 of [...(配.可写根 ?? []), ...(配.沙箱额外根 ?? [])]) {
    assert.ok(String(根).startsWith(临时家), '可写根/沙箱额外根也得在临时家：' + 根)
  }
  assert.equal(配.心跳开关, false, '隔离实例不自己醒')
  // 模型段照抄生产（真模型真接口）
  assert.deepEqual(配.模型接口, 生产.模型接口, '模型接口清单照抄生产')
  assert.equal(配.思考, 生产.思考, '思考开关照抄')
})

test('临时实例：起一个跑一轮，真家一个字节没变', async () => {
  // 生产宿主在自己跑的话，它自己也会写真家（心跳、审计），这条比对就不作数——
  // 这时候就跳过，不装作验过了。
  if (await 生产在跑()) {
    console.log('[跳过] 生产宿主正在跑，真家本来就在变，比对不作数')
    return
  }
  const 前 = 快照(真家)
  const 临时家 = mkdtempSync(join(tmpdir(), '临时实例-'))
  const 临时钱包 = mkdtempSync(join(tmpdir(), '临时钱包-'))
  const 假 = await 起假模型()
  let 临时 = null
  try {
    临时 = await 起临时实例({ 家目录: 临时家, 钱包根: 临时钱包, 环境: 假.环境 })
    const 答 = await fetch('http://127.0.0.1:' + 临时.端口 + '/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: '说句话' }] }),
    })
    const 文 = await 答.text()
    assert.equal(答.status, 200, '临时实例答了：\n' + 文.slice(-400))
    assert.ok(文.includes('data:'), '是 SSE：\n' + 文.slice(0, 300))
    assert.ok(假.请求们.length > 0, '假模型真被调了（不是空转）')
    // 临时家自己该有东西：会话、日志、运行记录
    assert.ok(existsSync(join(临时家, 'sessions')), '临时家有会话目录')
    assert.ok(existsSync(join(临时家, 'logs')), '临时家有日志目录')
    // 钱包另指了：花费记在临时钱包，不在真家
    assert.ok(existsSync(join(临时钱包, '自留地', '日志')), '临时钱包记着花费')
    const 差 = 变了(前, 快照(真家))
    assert.deepEqual(差, [], '真家被碰了：\n' + 差.join('\n'))
  } finally {
    if (临时 !== null) await 临时.关()
    await 假.关()
  }
})

test('临时实例：跑一轮.mjs --家 自起一个实例，跑完收工，退出码照旧', async () => {
  const 临时家 = mkdtempSync(join(tmpdir(), '临时实例-'))
  const 临时钱包 = mkdtempSync(join(tmpdir(), '临时钱包-'))
  const 假 = await 起假模型()
  const 工具 = join(长命根, '程序', '工具', '跑一轮.mjs')
  try {
    const 出 = await new Promise((决) => {
      const 子 = spawn(process.execPath, [工具, '--任务', '说句话', '--家', 临时家, '--钱包', 临时钱包, '--json'], {
        encoding: 'utf8',
        env: { ...process.env, ...假.环境 },
      })
      let 标准输出 = ''
      let 标准错误 = ''
      子.stdout.on('data', (块) => { 标准输出 += String(块) })
      子.stderr.on('data', (块) => { 标准错误 += String(块) })
      const 钟 = setTimeout(() => { try { 子.kill('SIGKILL') } catch { /* 已经退了 */ }; 决({ 码: null, 标准输出, 标准错误, 超时: true }) }, 120000)
      子.on('close', (码) => { clearTimeout(钟); 决({ 码, 标准输出, 标准错误, 超时: false }) })
    })
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '退出码是 0：\n' + 出.标准错误.slice(-600))
    const 体 = JSON.parse(String(出.标准输出))
    assert.equal(体.退出码, 0, '结果里的退出码也是 0')
    assert.ok(String(体.答复 ?? '').includes('干完了'), '答复带回来了')
    // 无头模式（2027-01-01）：stdout 里只有结果（这次是 --json 的摘要），
    // 宿主启动那一路的日志全在 stderr——不混进结果里。
    assert.equal(JSON.parse(String(出.标准输出)).答复, '干完了。', 'stdout 只有结果：\n' + 出.标准输出)
    assert.ok(String(出.标准错误).trim() !== '', '过程走 stderr')
    assert.ok(existsSync(join(临时家, '宿主', '配置.json')), '临时家有自己那份配置')
    // 跑完不留孤儿：端口应该已经空了（起第二个就撞端口）
    const 起第二个 = await 起临时实例({ 家目录: 临时家, 钱包根: 临时钱包, 环境: 假.环境 })
    assert.notEqual(起第二个.端口, 0, '能再起一个（说明前一个收干净了）')
    await 起第二个.关()
  } finally {
    await 假.关()
  }
})
