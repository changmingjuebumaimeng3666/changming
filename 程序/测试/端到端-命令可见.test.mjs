// 端到端：命令看得见、也叫得停（2026-12-22）
//
// 用户的两条痛点：跑命令时界面是个黑盒；按停止停不下来。
// 这条链路容易「单测全过、真机是哑巴」——工具服务把上下文传到执行体了，
// 但中间还隔着宿主那层包装器，包装器一丢参数，进度就上不了页面、停止也传不进命令。
// 所以这条测的是**真起宿主、真发 HTTP、真跑一条命令**：
//   · 进度事件真的出现在 SSE 里（页面那行灰字的数据源）；
//   · 结果上写着成功/失败、退出码、用了多少秒；
//   · 按停止之后命令真的被杀掉、这一轮很快收尾；
//   · 收尾之后账本里没有悬空的工具调用（悬空会让下一次请求被接口拒、压缩压不动）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 用宿主, 读事件 } from './端到端-公共.mjs'

const 读命令 = (文本) => {
  const 事件们 = []
  for (const 块 of String(文本 ?? '').split('\n\n')) {
    for (const 件 of 读事件(块)) 事件们.push(件)
  }
  return 事件们
}

test('端到端：命令的进度真的推到页面、结果写着成功和耗时', async () => {
  await 用宿主((上下) => {
    if (上下.序号 === 0) {
      return { 工具: [{ 名: 'run_command', 参数: JSON.stringify({ command: 'Start-Sleep -Seconds 4; Write-Output 长命命令通了' }) }] }
    }
    return { 正文: '命令跑完了。' }
  }, async (宿主) => {
    const 果 = await 宿主.流('/chat', { messages: [{ role: 'user', content: '跑一下那条命令' }] }, 90000)
    assert.equal(果.状态, 200, '这一轮没起来')
    const 事件们 = 读命令(果.文本)

    // 1. 进度事件真的到了 SSE（这是本轮修的主线：宿主那层以前把上下文丢了）
    const 进度们 = 事件们.filter((e) => e.kind === 'tool进度')
    assert.ok(进度们.length >= 1, 'SSE 里一条进度都没有——页面上的那行灰字不会有数据：' + 果.文本.slice(0, 400))
    assert.equal(进度们[0].名, 'run_command')
    const 最大秒 = Math.max(...进度们.map((e) => Number(e.秒) || 0))
    assert.ok(最大秒 >= 1, '进度带秒数：' + JSON.stringify(进度们))

    // 2. 结果卡上写着成功和耗时
    const 结果们 = 事件们.filter((e) => e.kind === 'tool结果')
    assert.ok(结果们.length >= 1, '没有工具结果')
    const 出 = String(结果们[结果们.length - 1].出 ?? '')
    assert.ok(出.includes('长命命令通了'), '命令的输出没回来：' + 出.slice(0, 300))
    assert.ok(/成功|失败/.test(出), '结果上没写成功还是失败：' + 出.slice(0, 300))
    assert.ok(/用了\s*\d+\s*秒/.test(出), '结果上没写用了多少秒：' + 出.slice(0, 300))

    // 3. 第二轮正文出来了（工具跑完，模型接着说话）
    assert.ok(果.文本.includes('命令跑完了'), '没拿到第二轮正文')
  })
})

test('端到端：按停止，命令真的被杀、这一轮很快收尾、账本不留悬空', async () => {
  await 用宿主((上下) => {
    if (上下.序号 === 0) {
      return { 工具: [{ 名: 'run_command', 参数: JSON.stringify({ command: 'Start-Sleep -Seconds 120; Write-Output 这条不该出现' }) }] }
    }
    return { 正文: '不该走到这里。' }
  }, async (宿主) => {
    // 自己开流：等看到工具卡再按停止，模拟用户看着命令跑起来才动手
    const 答 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '跑一条长命令' }] })
    const 读 = 答.body.getReader()
    const 解 = new TextDecoder()
    let 文本 = ''
    let 停了 = false
    const 起 = Date.now()
    while (Date.now() - 起 < 60000) {
      const { done, value } = await 读.read()
      if (done) break
      文本 += 解.decode(value, { stream: true })
      if (!停了 && 文本.includes('"kind":"tool"')) {
        停了 = true
        await 宿主.发('/stop', {})
      }
      if (stopped_ok(文本)) break
    }
    const 用时 = Date.now() - 起

    assert.ok(用时 < 40000, '按了停止还等了 ' + Math.round(用时 / 1000) + ' 秒——命令没被掐断')
    assert.ok(文本.includes('你叫停'), '这一轮没收住：' + 文本.slice(-400))
    // 命令自己的输出里不许有那句标记（参数回显里当然有，那不算跑完了）
    const 结果们 = 读命令(文本).filter((e) => e.kind === 'tool结果')
    assert.ok(结果们.length >= 1, '没有工具结果')
    const 出 = String(结果们[结果们.length - 1].出 ?? '')
    assert.ok(出.includes('你叫停'), '结果上没写被叫停：' + 出.slice(0, 300))
    assert.ok(!出.includes('这条不该出现'), '命令自己跑完了才停——不是掐断：' + 出.slice(0, 300))

    // 账本里不许有悬空的工具调用：带着悬空调用的请求会被接口 400 拒掉，压缩也压不动
    const 再 = await 宿主.流('/chat', { messages: [{ role: 'user', content: '还在吗' }] }, 60000)
    assert.equal(再.状态, 200, '叫停之后下一轮发不出去')
    const 请求们 = 宿主.模型请求们
    assert.ok(请求们.length >= 2, '模型没被叫第二次')
    const 消息们 = 请求们[请求们.length - 1].消息?.messages ?? []
    const 悬空 = []
    for (let i = 0; i < 消息们.length; i += 1) {
      const 调 = 消息们[i]?.tool_calls
      if (!Array.isArray(调) || 调.length === 0) continue
      for (const c of 调) {
        const 有 = 消息们.slice(i + 1).some((m) => m?.role === 'tool' && m?.tool_call_id === c?.id)
        if (!有) 悬空.push(c?.id)
      }
    }
    assert.deepEqual(悬空, [], '账本里留了悬空的工具调用：' + 悬空.join(','))
  })
})

/** 文本里看到「你叫停了」就算这一轮收住了。 */
function stopped_ok(文本) {
  return String(文本 ?? '').includes('你叫停了')
}
