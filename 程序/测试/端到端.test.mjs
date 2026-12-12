// 端到端冒烟（2026-12-12）
// 为什么要它：装配层的单元测试都跑在桩状态上——它们保证「接线不缺键」，
// 保证不了「真起得来、真能跑一轮、账本真的写出来了」。12-10 那两次错就是这么漏过去的。
//
// 这条测试起的是真的 小宿主/server.js（子进程）：
//   · 家、工作篮、允许根、会话目录 全指向临时目录——真账本、真茅房一个都不碰；
//   · 心跳关掉（心跳会真跑一轮对话）、沙箱关掉（不碰容器）；
//   · 模型指向本机一个假端点，返回固定 SSE——所以 DeepSeek 余额 0 消耗；
//   · 跑完断言：/health 说真话、/models 形状对、/chat 真回了正文、/history 有这一轮、
//     账本文件真落盘（在临时目录里）。
// 断言不过 → 非零退出码。

import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, mkdirSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'

const 长命根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

/** 假模型端点：DeepSeek 那套字段（reasoning_content / content），适配器读得懂。 */
function 造假模型() {
  return createServer((req, res) => {
    const 路径 = String(req.url ?? '')
    if (路径.includes('/models')) {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ data: [{ id: 'fake-flash' }] }))
      return
    }
    if (路径.includes('/chat/completions')) {
      res.writeHead(200, { 'content-type': 'text/event-stream' })
      res.write('data: ' + JSON.stringify({ choices: [{ delta: { reasoning_content: '先看一眼。' } }] }) + '\n\n')
      res.write('data: ' + JSON.stringify({ choices: [{ delta: { content: '端到端通了。' } }] }) + '\n\n')
      res.write('data: [DONE]\n\n')
      res.end()
      return
    }
    res.writeHead(404, { 'content-type': 'application/json' })
    res.end('{}')
  })
}

async function 等起来(端口, 超时毫秒 = 40000) {
  const 死线 = Date.now() + 超时毫秒
  while (Date.now() < 死线) {
    try {
      const r = await fetch(`http://127.0.0.1:${端口}/health`)
      if (r.status < 500) return true
    } catch { /* 还没起来 */ }
    await new Promise((r) => setTimeout(r, 300))
  }
  return false
}

/** 递归找 *.jsonl（账本落盘） */
function 找账本(目录) {
  const 出 = []
  let 们 = []
  try { 们 = readdirSync(目录, { withFileTypes: true }) } catch { return 出 }
  for (const 项 of 们) {
    const 全 = join(目录, 项.name)
    if (项.isDirectory()) 出.push(...找账本(全))
    else if (项.name.endsWith('.jsonl')) 出.push(全)
  }
  return 出
}

test('端到端：真起宿主、真跑一轮、账本真落盘', async () => {
  const 临时 = mkdtempSync(join(tmpdir(), '端到端-'))
  const 记忆 = join(临时, '家', '记忆')
  const 地盘 = join(临时, '工作篮')
  for (const d of [记忆, 地盘, join(临时, '临时'), join(临时, 'logs'), join(临时, 'sessions')]) mkdirSync(d, { recursive: true })

  const 假模型 = 造假模型()
  await new Promise((r) => 假模型.listen(0, '127.0.0.1', r))
  const 假端口 = 假模型.address().port
  const 端口 = 21000 + Math.floor(Math.random() * 4000)

  const 子 = spawn(process.execPath, [join(长命根, '小宿主', 'server.js')], {
    cwd: join(长命根, '小宿主'),
    env: {
      ...process.env,
      PORT: String(端口),
      DSH_MEM_ROOT: 记忆,
      DSH_WORK_ROOT: 地盘,
      DSH_ALLOW_ROOT: 临时,
      DSH_SESSIONS: join(临时, 'sessions'),
      DSH_LOG_DIR: join(临时, 'logs'),
      DSH_HEARTBEAT: '0',
      DSH_SANDBOX: '0',
      DEEPSEEK_BASE_URL: `http://127.0.0.1:${假端口}/v1`,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let 日志 = ''
  子.stdout.on('data', (d) => { 日志 += String(d) })
  子.stderr.on('data', (d) => { 日志 += String(d) })

  try {
    const 起来了 = await 等起来(端口)
    assert.ok(起来了, '宿主没起来。输出：\n' + 日志.slice(-2500))

    // 1. 探活说真话
    const 健康 = await fetch(`http://127.0.0.1:${端口}/health`)
    assert.equal(健康.status, 200)
    const 健康体 = await 健康.json()
    assert.ok(健康体 && typeof 健康体 === 'object')

    // 2. 模型清单
    const 模型 = await fetch(`http://127.0.0.1:${端口}/models`)
    assert.equal(模型.status, 200)
    const 模型体 = await 模型.json()
    assert.ok(Array.isArray(模型体.models))

    // 3. 真跑一轮：模型那边是假端点，不花钱
    const 答 = await fetch(`http://127.0.0.1:${端口}/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: '在吗' }] }),
    })
    assert.equal(答.status, 200)
    const 全文 = await 答.text()
    assert.ok(全文.includes('端到端通了'), '没收到模型正文，实际收到：' + 全文.slice(0, 400))

    // 4. 历史里有这一轮
    const 史 = await fetch(`http://127.0.0.1:${端口}/history`)
    const 史体 = await 史.json()
    assert.ok(Array.isArray(史体.messages) && 史体.messages.length >= 1, '历史里没有这一轮')

    // 5. 账本真落盘（在临时目录里，不在真家）
    const 账们 = 找账本(临时)
    assert.ok(账们.length >= 1, '账本文件没落盘，临时目录：' + 临时)
  } finally {
    try { 子.kill() } catch { /* 已经退了 */ }
    await new Promise((r) => setTimeout(r, 400))
    try { 子.kill('SIGKILL') } catch { /* 已经退了 */ }
    await new Promise((r) => 假模型.close(() => r()))
    rmSync(临时, { recursive: true, force: true })
  }
})
