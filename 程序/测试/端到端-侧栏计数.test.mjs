// 端到端：侧栏的「对话/记忆」要数的是当前会话的账本（2027-01-01 修）
//
// 病根（两处，叠在一起）：
//   一、宿主启动时默认开 kernel-<今天>——空账本。老会话（_当前.json 指着的那个）被冷落。
//      侧栏的数取的是当前会话，当前会话是空的，于是是 0。
//   二、侧栏的数只在挂载时取一次，永不刷新——切了会话也不跟着变。
// 这条测试锁住第一处（宿主侧）：开机回到上次那个会话，计数跟那本账对上。
// 第二处（界面侧）在 状态仓.test.mjs 里锁（起轮询）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 起宿主 } from './端到端-公共.mjs'

/** 摆一份"昨天聊过"的现场：一本老账本 + 指着它的指针。 */
function 摆老账本() {
  const 临时 = mkdtempSync(join(tmpdir(), '端到端-计数-'))
  const 会话目录 = join(临时, 'sessions')
  mkdirSync(会话目录, { recursive: true })
  const 事件们 = [
    { seq: 1, type: 'user/message', data: { message: { content: [{ type: 'text', text: '你好' }] } }, time: 1767225600000 },
    { seq: 2, type: 'assistant/message', data: { message: { content: [{ type: 'text', text: '我在' }] } }, time: 1767225601000 },
  ]
  writeFileSync(join(会话目录, 'c-seed.jsonl'), 事件们.map((e) => JSON.stringify(e)).join('\n') + '\n', 'utf8')
  writeFileSync(join(会话目录, '_当前.json'), JSON.stringify({ 号: 'c-seed' }), 'utf8')
  return 临时
}

test('端到端：开机回到上次那个会话，侧栏的数就是那本账的数', async () => {
  const 宿主 = await 起宿主({ 根: 摆老账本() })
  try {
    const 数 = await (await 宿主.取('/counts')).json()
    assert.equal(数.ok, true)
    assert.equal(数.会话号, 'c-seed', '开机就该回到上次那个会话，实际是：' + 数.会话号)
    assert.equal(数.数.对话, 2, '账本两条，对话就该是 2，实际：' + 数.数.对话)
    assert.equal(数.数.记忆, 2, '表层两个节点，记忆就该是 2，实际：' + 数.数.记忆)

    // 同一个宿主里，/counts 和 /stats 得说同一件事（以前两边对不上）。
    const 统计 = await (await 宿主.取('/stats')).json()
    assert.equal(统计.账本, 数.数.对话, '/stats 的账本跟 /counts 的对话对不上')
    assert.equal(统计.表层, 数.数.记忆, '/stats 的表层跟 /counts 的记忆对不上')
  } finally {
    await 宿主.关()
  }
})

test('端到端：切了会话，计数跟着换；切回来，数字回来了', async () => {
  const 宿主 = await 起宿主({ 根: 摆老账本() })
  try {
    const 前 = await (await 宿主.取('/counts')).json()
    assert.equal(前.会话号, 'c-seed', '开机就该回到上次那个会话')

    const 新 = await (await 宿主.发('/new', {})).json()
    assert.equal(新.ok, true, '新会话开不出来：' + JSON.stringify(新))
    const 后 = await (await 宿主.取('/counts')).json()
    assert.notEqual(后.会话号, 'c-seed', '新会话就该是别的号')
    assert.equal(后.数.对话, 0, '新会话的账本是空的')

    const 回 = await (await 宿主.发('/switch', { 号: 'c-seed' })).json()
    assert.equal(回.ok, true, '切不回去：' + JSON.stringify(回))
    const 又 = await (await 宿主.取('/counts')).json()
    assert.equal(又.会话号, 'c-seed')
    assert.equal(又.数.对话, 2, '切回来还是那两条')
  } finally {
    await 宿主.关()
  }
})

test('端到端：待办文件还没有，不当成错写进 静默.log', async () => {
  const 临时 = 摆老账本()
  const 宿主 = await 起宿主({ 根: 临时 })
  try {
    await 宿主.取('/counts')
    const 静默路 = join(临时, 'logs', '静默.log')
    const 文 = existsSync(静默路) ? readFileSync(静默路, 'utf8') : ''
    assert.ok(!文.includes('待办.json'), '待办.json 还没有是常态，不该刷 ENOENT：\n' + 文.slice(0, 400))
  } finally {
    await 宿主.关()
  }
})
