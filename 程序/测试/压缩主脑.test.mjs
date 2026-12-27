// 压缩摘要两层（2026-12-27）：
// 摘要机只读被压那一段写候选；主脑只读同一段原文和候选，判收 / 改 / 弃。
// 两边都看不见当前对话和段外的话，不会再拿眼前的事去套旧段。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 原生会话 } from '../核心/会话.js'
import { 造片段请求 } from '../核心/配平.js'
import { 写摘要候选, 写摘要, writeCompaction } from '../核心/压缩.js'
import { 跑一轮 } from '../核心/一轮.js'
import { 造主脑审摘要 } from '../核心/主脑摘要.js'

/** 一段有工具、有思考的会话。0 号在片段外，1–4 号在片段内。 */
function 造会话() {
  const 会 = new 原生会话('主脑摘要')
  会.append('user/message', { message: { content: [{ type: 'text', text: '外外外' + 'x'.repeat(120) }] } })
  会.append('assistant/message', {
    message: { content: [{ type: 'text', text: '内内内' + 'y'.repeat(120) }], tool_calls: [{ id: 'c1', type: 'function', function: { name: 'x', arguments: '{}' } }] },
    reasoning: '思考痕迹',
  })
  会.append('tool/result', { callId: 'c1', message: { content: [{ type: 'text', text: '工具结果标记' + 'z'.repeat(120) }] } })
  会.append('user/message', { message: { content: [{ type: 'text', text: '内内内' + 'w'.repeat(120) }] } })
  会.append('user/message', { message: { content: [{ type: 'text', text: '如今正在聊：晚饭吃什么' }] } })
  return 会
}

const 候选文 = () => '候选短句\n\n' + '候选正文'.repeat(200)

test('造片段请求：只带那一段，自己的思考和工具结果都在', () => {
  const 会 = 造会话()
  const 消息 = 造片段请求(会, { startIdx: 1, endIdx: 3 }, '稳定段', '')
  const 文本 = JSON.stringify(消息)
  assert.ok(文本.includes('稳定段'), '系统段带上了')
  assert.ok(文本.includes('思考痕迹'), '自己当时的思考带上了')
  assert.ok(文本.includes('工具结果标记'), '工具回了什么带上了')
  assert.ok(文本.includes('内内内'), '片段内的对话带上了')
  assert.ok(!文本.includes('外外外'), '片段外那句没进来')
  assert.ok(!文本.includes('晚饭吃什么'), '当前对话没进来')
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

test('摘要机写候选：只读被压那一段，看不见段外和当前对话', async () => {
  const 会 = 造会话()
  let 收到 = null
  const 果 = await 写摘要候选(会, { startIdx: 1, endIdx: 3 }, {}, () => {}, async (系统, 用户文) => {
    收到 = { 系统, 用户文 }
    return 候选文()
  })
  assert.ok(果 && 果.long.length >= 700, '写出足够长的候选')
  assert.equal(果.short, '候选短句')
  assert.equal(果.转述, false, '候选稿不是转述兜底')
  assert.ok(收到.系统.includes('摘要候选稿'), '带的是摘要机写候选的提示词')
  assert.ok(收到.用户文.includes('内内内'), '原段内容在样本里')
  assert.ok(!收到.用户文.includes('外外外'), '段外前文没进样本')
  assert.ok(!收到.用户文.includes('晚饭吃什么'), '当前对话没进样本')
})

test('主脑审摘要：只看原段和候选，判收；不给工具；有可见的审摘要卡片', async () => {
  const 会 = 造会话()
  const 记 = []
  let 收到 = null
  const 审 = 造主脑审摘要({
    调模型静: async (msgs, tools) => {
      收到 = { msgs, tools }
      return { content: '【决断】收\n【短句】\n【正文】\n【理由】' }
    },
    稳定: '稳定段',
    archiveRoot: '',
    通知: (事件) => 记.push(事件),
  })
  const 范围 = { start: 会.surface.nodes[1], end: 会.surface.nodes[3], startIdx: 1, endIdx: 3 }
  const 果 = await 审(会, 范围, { short: '候选短句', long: '候选正文'.repeat(200) }, {}, () => {})
  assert.equal(果?.决断, '收')
  assert.ok(收到 !== null, '静默通道被叫了')
  const 全 = JSON.stringify(收到.msgs)
  assert.ok(全.includes('内内内'), '要摘的那段在')
  assert.ok(全.includes('思考痕迹'), '当时的思考在')
  assert.ok(全.includes('工具结果标记'), '工具结果在')
  assert.ok(全.includes('候选正文'), '候选稿在')
  assert.ok(全.includes('稳定段'), '稳定段在')
  assert.ok(!全.includes('外外外'), '范围外的前文没进来')
  assert.ok(!全.includes('晚饭吃什么'), '当前对话没进来')
  assert.ok(!全.includes('【摘要范围开始'), '不再靠系统标记圈范围')
  assert.ok(!全.includes('摘要范围结束'), '不再靠系统标记圈范围')
  assert.deepEqual(收到.tools, [], '不给工具')
  const 指令 = String(收到.msgs.at(-1).content)
  assert.ok(指令.includes('审一篇摘要候选稿'), '带的是审摘要的提示词')
  assert.equal(记.length, 2, '一张卡：开始 + 结果')
  assert.equal(记[0].kind, 'tool')
  assert.equal(记[0].名, '审摘要')
  assert.equal(记[1].kind, 'tool结果')
  assert.ok(记[1].出.includes('【决断】收'), '卡上看得见它的决断')
})

test('主脑审摘要：可以改稿；挂了返回 null 且卡上写明失败', async () => {
  const 会 = 造会话()
  const 范围 = { start: 会.surface.nodes[1], end: 会.surface.nodes[3], startIdx: 1, endIdx: 3 }
  const 改 = 造主脑审摘要({
    调模型静: async () => ({ content: '【决断】改\n【短句】改后的短句\n【正文】' + '改稿正文'.repeat(200) + '\n【理由】补回漏掉的决定' }),
    稳定: '', archiveRoot: '',
  })
  const 果 = await 改(会, 范围, { short: '候选短句', long: '候选正文'.repeat(200) }, {}, () => {})
  assert.equal(果?.决断, '改')
  assert.equal(果?.短句, '改后的短句')
  assert.ok(果?.正文.includes('改稿正文'))

  const 记 = []
  const 坏 = 造主脑审摘要({
    调模型静: async () => { throw new Error('模型挂了') },
    稳定: '', archiveRoot: '',
    通知: (事件) => 记.push(事件),
  })
  const 空 = await 坏(会, 范围, { short: '候选短句', long: '候选正文'.repeat(200) }, {}, () => {})
  assert.equal(空, null)
  assert.equal(记.length, 2)
  assert.equal(记[1].失败, true)
  assert.ok(记[1].出.includes('模型挂了'))
})

test('写摘要兜底：标成转述', async () => {
  const 会 = 造会话()
  let 收到 = null
  const 果 = await 写摘要(会, { startIdx: 1, endIdx: 3 }, {}, () => {}, async (系统, 用户文) => {
    收到 = { 系统, 用户文 }
    return '摘要机那版\n\n' + '正文'.repeat(400)
  })
  assert.equal(果.转述, true, '兜底稿必须标成转述')
  assert.equal(果.short, '摘要机那版')
  assert.ok(收到.用户文.includes('内内内'))
  assert.ok(!收到.用户文.includes('晚饭吃什么'))
})

test('写回上下文：普通定稿用普通抬头，转述的那份必须带免责', () => {
  const 根 = mkdtempSync(join(tmpdir(), '压缩-抬头-'))
  try {
    const 茅房 = join(根, '茅房')
    const 选项 = { archiveRoot: 茅房, snapshotEnabled: false }

    const 会一 = new 原生会话('抬头一')
    会一.append('user/message', { message: { content: [{ type: 'text', text: '原文一' }] } })
    const 节一 = 会一.surface.nodes
    writeCompaction(会一, { start: 节一[0], end: 节一[0], startIdx: 0, endIdx: 0, tokens: 5 }, 选项, { short: '一句', long: '正文一。', 转述: false }, () => {})
    const 文一 = JSON.stringify(会一.surfaceEvents())
    assert.ok(文一.includes('这一段已压缩成摘要，当背景读'), '定稿用普通抬头')
    assert.ok(!文一.includes('事后转述'), '定稿不带免责')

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

test('跑一轮：到线只挂账、摘要机写候选、主脑只审原段，下一轮开头才过账', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '一轮-主脑审摘要-'))
  try {
    const 茅房 = join(根, '茅房')
    const 会 = new 原生会话('端到端')
    const 记 = { 静默们: [], 通知们: [], 请求们: [], 摘要机们: [] }
    const 胖 = '记'.repeat(140000)
    const ctx = { session: 会, tools: null }
    let 主回数 = 0
    const 跑 = async (说) => 跑一轮(ctx, {
      你说: 说,
      调模型: async (msgs) => {
        记.请求们.push(msgs)
        主回数 += 1
        return { content: '第' + 主回数 + '轮回话' }
      },
      调模型静: async (msgs, tools) => {
        记.静默们.push({ msgs, tools })
        return { content: '【决断】收\n【短句】\n【正文】\n【理由】' }
      },
      判模型: async (系统, 用户文) => {
        记.摘要机们.push({ 系统, 用户文 })
        return 候选文()
      },
      选项: {
        archiveRoot: 茅房, 手动: true, thresholdTokens: 0, retainTokens: 1000,
        minKeepTokens: 100, maxSingleCutTokens: 120000, keepRecentHours: 0, minKeepRecentHours: 1,
        summaryBlock: true, snapshotEnabled: false, personaHydrate: false, 天摘要: false,
      },
      log: () => {},
      通知: (事件) => 记.通知们.push(事件),
    })

    await 跑('第一段：' + 胖)
    assert.equal(记.摘要机们.length, 0, '第一轮还没到能挑段的时候')
    const 二 = await 跑('第二段：' + 胖)
    assert.equal(二.压果?.待压, true, '第二轮到线只挂账：' + JSON.stringify(二.压果))
    assert.equal(二.压果?.摘要稿, true, '主脑审稿定稿了')
    assert.equal(二.压果?.file, undefined, '这一轮还不写归档、不动表层')
    assert.ok(JSON.stringify(会.surfaceEvents()).includes('第一段：记记'), '到线后表层原文还在')
    assert.ok(!会.allEvents().some((e) => e.type === 'compaction/start'), '这一轮还没有开始替换表层')

    assert.equal(记.摘要机们.length, 1, '摘要机写了一次候选')
    const 机 = 记.摘要机们[0]
    assert.ok(机.系统.includes('摘要候选稿'), '摘要机提示词')
    assert.ok(机.用户文.includes('第一段：'), '候选样本含被压段')
    assert.ok(!机.用户文.includes('第二段：'), '候选样本不含当前新话')
    assert.equal(记.静默们.length, 1, '主脑只审了一次')
    const 次 = 记.静默们[0]
    assert.deepEqual(次.tools, [], '不给工具')
    const 审文 = JSON.stringify(次.msgs)
    assert.ok(审文.includes('第一段：'), '审稿看见被压段')
    assert.ok(审文.includes('候选正文'), '审稿看见候选稿')
    assert.ok(!审文.includes('第二段：'), '审稿没看见当前新话')
    assert.ok(!审文.includes('第二轮回话'), '审稿没看见本轮回复')
    assert.ok(!审文.includes('第2轮回话'), '审稿没看见本轮回复')
    assert.ok(!审文.includes('【摘要范围开始'), '不再有范围标记')
    const 指令 = String(次.msgs.at(-1).content)
    assert.ok(指令.includes('审一篇摘要候选稿'), '末尾带的是审摘要提示词')
    const 卡们 = 记.通知们.filter((e) => e.kind === 'tool' && e.名 === '审摘要')
    assert.equal(卡们.length, 1, '正文里该出一张「审摘要」工具卡')

    const 类们 = 会.allEvents().map((e) => e.type)
    assert.ok(类们.includes('compaction/pending'), '待压记在账本')
    assert.ok(类们.includes('compaction/summary-candidate'), '候选记在账本')
    assert.ok(类们.includes('compaction/summary-review'), '审稿记在账本')
    const 表文 = JSON.stringify(会.surfaceEvents())
    assert.ok(!表文.includes('compaction/pending'), '待压不许进表层')
    assert.ok(!表文.includes('compaction/summary-candidate'), '候选不许进表层')

    const 三 = await 跑('第三段：' + 胖)
    assert.ok(三.压果?.file, '第三轮开头才过账：' + JSON.stringify(三.压果))
    assert.ok(existsSync(三.压果.path), '归档文件落盘了：' + 三.压果.path)
    const 过账后 = JSON.stringify(会.surfaceEvents())
    assert.ok(!过账后.includes('第一段：记记'), '过账后表层老原文被换掉')
    assert.ok(过账后.includes('候选正文'), '表层里是定稿的摘要正文')
    assert.ok(过账后.includes(三.压果.compactionId + '.jsonl'), '表层里有归档指针')
    assert.ok(!过账后.includes('事后转述'), '定稿不是转述')
    assert.ok(JSON.stringify(会.allEvents()).includes('第一段：'), '账本原文一条不少')
    const 主请求 = JSON.stringify(记.请求们.at(-1))
    assert.ok(!主请求.includes('第一段：记记'), '过账后的主对话请求不再带那段老原文')
    assert.ok(主请求.includes('候选正文'), '过账后的主对话请求带着定稿摘要')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})
