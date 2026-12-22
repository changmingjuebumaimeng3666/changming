// 压缩时由主脑自己写摘要（2026-12-22）
//
// 背景：以前压缩那次调的是「判模型」这个第三方接口（压缩.js:411 → 一轮.js:374），
// 它拿到的是一段裸文本样本，写出来的是旁观者转述，还被提示词要求用「我说」冒充主脑。
// 现在改成：压缩那一刻，主脑带着自己的回合、工具轨迹和当时的思考，自己写这段摘要。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 原生会话 } from '../核心/会话.js'
import { 造片段请求 } from '../核心/配平.js'
import { 写摘要, writeCompaction } from '../核心/压缩.js'
import { 跑一轮 } from '../核心/一轮.js'
import { 造主脑写摘要 } from '../核心/主脑摘要.js'

/** 一段有工具、有思考的会话。0 号在片段外，1–3 号在片段内。 */
function 造会话() {
  const 会 = new 原生会话('主脑摘要')
  会.append('user/message', { message: { content: [{ type: 'text', text: '外外外' + 'x'.repeat(120) }] } })
  会.append('assistant/message', {
    message: { content: [{ type: 'text', text: '内内内' + 'y'.repeat(120) }], tool_calls: [{ id: 'c1', type: 'function', function: { name: 'x', arguments: '{}' } }] },
    reasoning: '思考痕迹',
  })
  会.append('tool/result', { callId: 'c1', message: { content: [{ type: 'text', text: '工具结果标记' + 'z'.repeat(120) }] } })
  会.append('user/message', { message: { content: [{ type: 'text', text: '内内内' + 'w'.repeat(120) }] } })
  return 会
}

test('造片段请求：只带那一段，自己的思考和工具结果都在', () => {
  const 会 = 造会话()
  const 消息 = 造片段请求(会, { startIdx: 1, endIdx: 3 }, '稳定段', '')
  const 文本 = JSON.stringify(消息)
  assert.ok(文本.includes('稳定段'), '系统段带上了')
  assert.ok(文本.includes('思考痕迹'), '自己当时的思考带上了')
  assert.ok(文本.includes('工具结果标记'), '工具回了什么带上了')
  assert.ok(文本.includes('内内内'), '片段内的对话带上了')
  assert.ok(!文本.includes('外外外'), '片段外那句没进来')
  assert.equal(消息.filter((m) => m.role === 'system').length, 1, '只有一个系统段')
  assert.equal(消息.filter((m) => m.role === 'tool').length, 1, '工具结果配着调用，没有成孤儿')
})

test('造片段请求：图只留路径，不读成 base64', () => {
  const 会 = new 原生会话('图')
  会.append('user/message', { message: { content: [{ type: 'image', path: 'E:/长命/工作篮/一张图.png' }] } })
  const 消息 = 造片段请求(会, { startIdx: 0, endIdx: 0 }, '', '')
  const 文本 = JSON.stringify(消息)
  assert.ok(文本.includes('一张图.png'), '留了路径')
  assert.ok(!文本.includes('base64'), '没读成 base64')
})

test('写摘要：主脑在场就用主脑那份，摘要机不用叫', async () => {
  const 会 = 造会话()
  let 摘要机被叫了 = false
  const 果 = await 写摘要(
    会, { startIdx: 1, endIdx: 3 }, {}, () => {},
    async () => { 摘要机被叫了 = true; return '摘要机那版' },
    async () => '主脑那版\n\n' + '正文'.repeat(200),
  )
  assert.equal(摘要机被叫了, false, '主脑在场，摘要机不该被叫')
  assert.equal(果.转述, false, '主脑写的不是转述')
  assert.equal(果.short, '主脑那版')
  assert.ok(果.long.includes('正文'), '正文是主脑写的那份')
})

test('写摘要：主脑挂了才降级给摘要机，并标成转述', async () => {
  const 会 = 造会话()
  let 摘要机被叫了 = false
  const 果 = await 写摘要(
    会, { startIdx: 1, endIdx: 3 }, {}, () => {},
    async () => { 摘要机被叫了 = true; return '摘要机那版\n\n' + '正文'.repeat(200) },
    async () => { throw new Error('主脑挂了') },
  )
  assert.equal(摘要机被叫了, true, '主脑挂了才轮到摘要机')
  assert.equal(果.转述, true, '摘要机写的必须标成转述')
  assert.equal(果.short, '摘要机那版')
})

test('写摘要：主脑写得太短就降级，不硬收', async () => {
  const 会 = 造会话()
  const 果 = await 写摘要(
    会, { startIdx: 1, endIdx: 3 }, {}, () => {},
    async () => '摘要机那版\n\n' + '正文'.repeat(200),
    async () => '太短了',
  )
  assert.equal(果.转述, true, '不合格的落回摘要机，并标成转述')
  assert.equal(果.short, '摘要机那版')
})

test('写回上下文：主脑写的用普通抬头，转述的那份必须带免责', () => {
  const 根 = mkdtempSync(join(tmpdir(), '压缩-抬头-'))
  try {
    const 茅房 = join(根, '茅房')
    const 选项 = { archiveRoot: 茅房, snapshotEnabled: false }

    const 会一 = new 原生会话('抬头一')
    会一.append('user/message', { message: { content: [{ type: 'text', text: '原文一' }] } })
    const 节一 = 会一.surface.nodes
    writeCompaction(会一, { start: 节一[0], end: 节一[0], startIdx: 0, endIdx: 0, tokens: 5 }, 选项, { short: '一句', long: '正文一。', 转述: false }, () => {})
    const 文一 = JSON.stringify(会一.surfaceEvents())
    assert.ok(文一.includes('这一段已压缩成摘要，当背景读'), '主脑写的用普通抬头')
    assert.ok(!文一.includes('事后转述'), '主脑写的不是转述，不带免责')

    const 会二 = new 原生会话('抬头二')
    会二.append('user/message', { message: { content: [{ type: 'text', text: '原文二' }] } })
    const 节二 = 会二.surface.nodes
    writeCompaction(会二, { start: 节二[0], end: 节二[0], startIdx: 0, endIdx: 0, tokens: 5 }, 选项, { short: '一句', long: '正文二。', 转述: true }, () => {})
    const 文二 = JSON.stringify(会二.surfaceEvents())
    assert.ok(文二.includes('事后转述'), '转述的那份必须写清楚是转述')
    assert.ok(文二.includes('不是当时的原话'), '免责话说全')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('跑一轮：压缩那一刻把「主脑自己写摘要」这条路接上了', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '一轮-主脑摘要-'))
  try {
    const 茅房 = join(根, '茅房')
    const 会 = new 原生会话('端到端')
    const 记 = { 静默被叫: 0, 请求: null, 工具: null, 主脑回调: null }
    const ctx = {
      session: 会,
      tools: null,
      compaction: {
        压对话: async (会话, 选项, log, 写摘要, 主脑写摘要) => {
          记.主脑回调 = 主脑写摘要
          return null
        },
      },
    }
    const 调模型静 = async (msgs, tools) => {
      记.静默被叫 += 1
      记.请求 = msgs
      记.工具 = tools
      return { content: '主脑写的摘要\n\n' + '正文'.repeat(200) }
    }
    await 跑一轮(ctx, {
      你说: '你好',
      调模型: async () => ({ content: '我在。' }),
      调模型静,
      判模型: async () => '',
      选项: { archiveRoot: 茅房, personaHydrate: false, 水合宽限毫秒: 300, 天摘要: false },
      log: () => {},
    })
    assert.equal(typeof 记.主脑回调, 'function', '主脑写摘要的回调传到了压缩服务')

    const 范围 = { startIdx: 0, endIdx: 会.surface.nodes.length - 1 }
    const 文 = await 记.主脑回调(会, 范围, {}, () => {}, '')
    assert.equal(记.静默被叫, 1, '走的是静默通道，没有往聊天流推')
    assert.ok(文.includes('主脑写的摘要'), '拿的是主脑那版')
    assert.deepEqual(记.工具, [], '不给工具，摘要不许调工具')
    const 指令 = String(记.请求[记.请求.length - 1].content)
    assert.ok(指令.includes('你在给自己刚经历过的那段对话写'), '带的是主脑那版提示词')
    assert.ok(JSON.stringify(记.请求).includes('我在'), '片段里有主脑自己说过的话')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('写摘要：正文里出一张「写摘要」的工具卡，写了什么看得见', async () => {
  const 记 = []
  const 主脑写摘要 = 造主脑写摘要({
    调模型静: async () => ({ content: '主脑那版\n\n' + '正文'.repeat(200) }),
    稳定: '稳定段',
    archiveRoot: '',
    通知: (事件) => 记.push(事件),
  })
  const 会 = 造会话()
  const 文 = await 主脑写摘要(会, { startIdx: 1, endIdx: 3 }, {}, () => {})
  assert.ok(文.includes('主脑那版'), '拿到的是主脑写的那份')
  assert.equal(记.length, 2, '一张卡：开始 + 结果')
  assert.equal(记[0].kind, 'tool')
  assert.equal(记[0].名, '写摘要')
  assert.equal(记[1].kind, 'tool结果')
  assert.ok(记[1].出.includes('主脑那版'), '卡上看得见它写了什么')
})

test('写摘要：主脑挂了，卡上要写明失败，不装没事发生', async () => {
  const 记 = []
  const 主脑写摘要 = 造主脑写摘要({
    调模型静: async () => { throw new Error('模型挂了') },
    稳定: '稳定段',
    archiveRoot: '',
    通知: (事件) => 记.push(事件),
  })
  const 会 = 造会话()
  const 文 = await 主脑写摘要(会, { startIdx: 1, endIdx: 3 }, {}, () => {})
  assert.equal(文, null, '拿不到摘要，降级')
  assert.equal(记.length, 2)
  assert.equal(记[1].失败, true, '卡上标了失败')
  assert.ok(记[1].出.includes('模型挂了'), '卡上写明为什么')
})
