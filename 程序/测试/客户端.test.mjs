// 客户端（2027-01-01）——长命的「SDK」：外面程序怎么调长命。
//
// 验的是真模块：程序\核心\客户端.js 对着一个假宿主说话。
// 假宿主只实现程序要用的那几个口（/chat SSE、/approve、/answer、/stop、/health、/run/latest），
// 记录下它收到了什么——这样能断言「审批默认拒」这类规矩真的守着。

import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { 接一轮, 健康, 最近运行, 会话们, 切会话, 解帧 } from '../核心/客户端.js'

/** 起一个假宿主。剧本：{ 忙: true } / { 超预算: true } / { 卡住: true } / 默认。 */
async function 起假宿主(剧本 = {}) {
  const 收到 = { 批准: [], 回答: [], 停止: 0, 聊天: 0 }
  const 连接们 = []
  const server = createServer(async (req, res) => {
    const 体 = await new Promise((决) => {
      let 文 = ''
      req.on('data', (块) => { 文 += String(块) })
      req.on('end', () => 决(文))
    })
    const 路径 = String(req.url ?? '')
    if (路径.startsWith('/chat')) {
      收到.聊天 += 1
      if (剧本.忙 === true) {
        res.writeHead(409, { 'content-type': 'application/json' })
        res.end(JSON.stringify({ ok: false, 忙: true, 退出码: 7, 错误: '上一轮还在跑' }))
        return
      }
      if (剧本.超预算 === true) {
        res.writeHead(429, { 'content-type': 'application/json' })
        res.end(JSON.stringify({ ok: false, 退出码: 3, 错误: '今天花超了', 花费: { 已花: 9, 上限: 8 } }))
        return
      }
      res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8' })
      if (剧本.卡住 !== true) {
        res.write('data: ' + JSON.stringify({ kind: 'text', delta: '干' }) + '\n\n')
        res.write('data: ' + JSON.stringify({ kind: 'text', delta: '完了。' }) + '\n\n')
      }
      if (剧本.审批 !== false) {
        res.write('data: ' + JSON.stringify({ kind: 'approval', id: 'a1', 工具: '写文件' }) + '\n\n')
      }
      if (剧本.提问 === true) {
        res.write('data: ' + JSON.stringify({ kind: 'ask', id: 'q1', 问题: '用哪个？' }) + '\n\n')
      }
      if (剧本.卡住 === true) {
        setTimeout(() => { try { res.end() } catch { /* 已经断了 */ } }, 5000)
        return
      }
      res.write('data: [DONE]\n\n')
      res.end()
      return
    }
    if (路径.startsWith('/approve')) {
      收到.批准.push(JSON.parse(体 || '{}'))
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ ok: true }))
      return
    }
    if (路径.startsWith('/answer')) {
      收到.回答.push(JSON.parse(体 || '{}'))
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ ok: true }))
      return
    }
    if (路径.startsWith('/stop')) {
      收到.停止 += 1
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ ok: true, 说明: '停了' }))
      return
    }
    if (路径.startsWith('/health')) {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ ok: true, 说明: '都好', 授权档: { 档: '工作区' } }))
      return
    }
    if (路径.startsWith('/run/latest')) {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ ok: true, 运行: { 运行号: 'run-1', 状态: '完成', 退出码: 0 } }))
      return
    }
    if (路径.startsWith('/sessions')) {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ 会话们: [{ 号: 'kernel-2027-01-01', 条: 3 }], 当前号: 'kernel-2027-01-01' }))
      return
    }
    if (路径.startsWith('/switch')) {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ ok: true, 号: JSON.parse(体 || '{}').号 ?? '' }))
      return
    }
    res.writeHead(404, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ ok: false }))
  })
  server.on('connection', (套) => { 连接们.push(套) })
  await new Promise((做) => server.listen(0, '127.0.0.1', 做))
  const 基址 = 'http://127.0.0.1:' + server.address().port
  return {
    基址,
    收到,
    关: async () => {
      for (const 套 of 连接们) { try { 套.destroy() } catch { /* 已经断了 */ } }
      await new Promise((做) => server.close(() => 做()))
    },
  }
}

test('客户端：接一轮收答复与事件，审批默认拒（fail-closed），提问回空', async () => {
  const 假 = await 起假宿主({ 提问: true })
  try {
    const 事件们 = []
    const 出 = await 接一轮({ 基址: 假.基址, 任务: '说句话', 逐事件: (件) => 事件们.push(件) })
    assert.equal(出.忙, false)
    assert.equal(出.超预算, false)
    assert.equal(出.答复, '干完了。', '答复拼起来了')
    assert.equal(出.超时, false)
    assert.ok(事件们.length >= 3, '事件都收到了：' + 事件们.length)
    assert.ok(事件们.some((件) => 件.kind === 'text'))
    assert.ok(事件们.some((件) => 件.kind === 'approval'))
    assert.equal(假.收到.批准.length, 1, '审批卡被答了')
    assert.equal(假.收到.批准[0].允许, false, '默认是拒（没人点头就没人放行）')
    assert.equal(假.收到.回答.length, 1, '提问卡被答了')
    assert.equal(假.收到.回答[0].答案, '', '提问默认回空串')
  } finally {
    await 假.关()
  }
})

test('客户端：允许=true 才放行这一次', async () => {
  const 假 = await 起假宿主({})
  try {
    await 接一轮({ 基址: 假.基址, 任务: '说句话', 允许: true })
    assert.equal(假.收到.批准[0].允许, true)
  } finally {
    await 假.关()
  }
})

test('客户端：宿主忙（409）→ 忙=true、退出码 7；超预算（429）→ 超预算=true、退出码 3', async () => {
  const 忙家 = await 起假宿主({ 忙: true })
  try {
    const 出 = await 接一轮({ 基址: 忙家.基址, 任务: '说句话' })
    assert.equal(出.忙, true)
    assert.equal(出.退出码, 7)
    assert.match(String(出.错), /上一轮还在跑/)
  } finally {
    await 忙家.关()
  }
  const 预算家 = await 起假宿主({ 超预算: true })
  try {
    const 出 = await 接一轮({ 基址: 预算家.基址, 任务: '说句话' })
    assert.equal(出.超预算, true)
    assert.equal(出.退出码, 3)
    assert.equal(Number(出.花费?.已花 ?? 0), 9, '花了多少也带回来')
    assert.match(String(出.错), /花超了/)
  } finally {
    await 预算家.关()
  }
})

test('客户端：超时 → 叫停那一轮（/stop 被调过），并说清是超时不是错', async () => {
  const 假 = await 起假宿主({ 卡住: true })
  try {
    const 出 = await 接一轮({ 基址: 假.基址, 任务: '说句话', 超时毫秒: 1200 })
    assert.equal(出.超时, true, '到点没跑完就是超时')
    assert.equal(出.错, '', '超时不冒充错（调用方按 超时 自己判）')
    assert.equal(假.收到.停止, 1, '超时了就叫停那一轮')
  } finally {
    await 假.关()
  }
})

test('客户端：宿主连不上就说连不上（不装作成功）', async () => {
  const 出 = await 接一轮({ 基址: 'http://127.0.0.1:65501', 任务: '说句话' })
  assert.equal(出.答复, '')
  assert.match(String(出.错), /连不上/)
})

test('客户端：健康、运行记录、会话列表都能读', async () => {
  const 假 = await 起假宿主({})
  try {
    const 健 = await 健康(假.基址)
    assert.equal(健.活, true)
    assert.equal(健.体.授权档.档, '工作区')
    const 记 = await 最近运行(假.基址)
    assert.equal(记.运行号, 'run-1')
    const 会 = await 会话们(假.基址)
    assert.equal(会.length, 1)
    assert.equal(会[0].号, 'kernel-2027-01-01')
    const 切 = await 切会话(假.基址, 'kernel-2027-01-01')
    assert.equal(切.体.ok, true)
  } finally {
    await 假.关()
  }
})

test('客户端：解帧跳过 [DONE] 与非 JSON 的帧', () => {
  const 帧们 = 解帧('data: ' + JSON.stringify({ kind: 'text', delta: 'a' }) + '\n\ndata: [DONE]\n\ndata: 不是JSON\n\n')
  assert.equal(帧们.length, 1)
  assert.equal(帧们[0].kind, 'text')
})
