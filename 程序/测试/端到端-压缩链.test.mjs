// 端到端：压缩链（2026-12-22）
//
// 用户的原话：「压缩这几条线有没有端到端？折叠链这些老机制没受影响吧？」
// 答：以前没有。这条测试把整条链子真跑一遍——
//   跑一轮 → 到线只挂账 → 摘要机只读原段写候选 → 主脑只审原段和候选（正文里出「审摘要」工具卡）→
//   下一轮开头过账：归档落盘 → 表层换成摘要块 → 主脑请求带着定稿摘要且不带老原文 →
//   折叠链把两块并成一层 → 账本原文一条不少。
// 全程走内核的真函数（跑一轮 / 压一轮 / 折叠一轮），不是桩。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

// 从测试文件自身位置推仓库根——不写死 E:/长命，换盘 / CI 都能跑
const 长命根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const 导 = async (相对) => import(pathToFileURL(join(长命根, 相对)).href)

const { 原生会话 } = await 导('程序/核心/会话.js')
const { 跑一轮 } = await 导('程序/核心/一轮.js')
const { 压一轮, 应用待压 } = await 导('程序/核心/压缩.js')
const { 折叠一轮 } = await 导('程序/核心/折叠.js')
const { 造请求 } = await 导('程序/核心/配平.js')

/** 一大段正文（要够大，压起来才有意义）。 */
const 胖 = '记'.repeat(140000)
const 候选稿 = '摘要候选短句\n\n' + '候选正文'.repeat(200)
const 审稿收 = '【决断】收\n【短句】\n【正文】\n【理由】'

test('端到端：压一轮真收一段 —— 卡片可见、归档落盘、表层换摘要、账本原文不丢', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '端到端-压缩-'))
  const 茅房 = join(根, '茅房')
  try {
    const 会 = new 原生会话('压缩链')
    const 记 = []
    const 模型请求们 = []
    const ctx = {
      session: 会,
      tools: null,
      compaction: {
        压对话: (会话2, 选项, log, 写摘要, 主脑写摘要) => 压一轮(会话2, 选项, log, 写摘要, 主脑写摘要),
      },
    }
    const 选项 = {
      archiveRoot: 茅房,
      手动: true,           // 手动收段：不等到线，按「一次最多切多少」收
      thresholdTokens: 0,
      retainTokens: 1000,
      minKeepTokens: 100,
      maxSingleCutTokens: 120000,
      keepRecentHours: 0,   // 时间闸关着（跟宿主一样）
      minKeepRecentHours: 1,
      summaryBlock: true,
      snapshotEnabled: false,
      personaHydrate: false,
      天摘要: false,
    }
    const 跑 = async (说) => 跑一轮(ctx, {
      你说: 说,
      调模型: async (msgs) => { 模型请求们.push(msgs); return { content: '我在。' } },
      调模型静: async () => ({ content: 审稿收 }),
      判模型: async () => 候选稿,
      选项,
      log: () => {},
      通知: (事件) => 记.push(事件),
    })

    const 第一 = await 跑('第一段：' + 胖)
    assert.equal(第一.压果, null, '第一轮节点太少，挑不出段——这是对的')

    const 第二 = await 跑('第二段：' + 胖)
    assert.equal(第二.压果?.待压, true, '第二轮该到线挂账：' + JSON.stringify(第二.压果))
    assert.equal(第二.压果?.摘要稿, true, '主脑审稿定稿了')
    assert.equal(第二.压果?.file, undefined, '到线这一轮不许立即压、立即归档')
    assert.ok(JSON.stringify(会.surfaceEvents()).includes('第一段：记记'), '到线这一轮表层原文一个字不动')
    assert.ok(!会.allEvents().some((e) => e.type === 'compaction/start'), '到线这一轮还没开始替换表层')

    // 1. 摘要这件事在流里看得见：一张「审摘要」工具卡 + 写了什么（第二轮写的）
    const 卡们 = 记.filter((e) => e.kind === 'tool' && e.名 === '审摘要')
    assert.equal(卡们.length, 1, '正文里该出一张「审摘要」工具卡：' + JSON.stringify(记.map((e) => e.kind)))
    const 卡上 = 记.filter((e) => e.kind === 'tool结果' && e.名 === '审摘要')
    assert.ok(卡上.length >= 1, '卡上该有结果')
    assert.ok(String(卡上[0].出 ?? '').includes('【决断】收'), '卡上看得见审稿结论：' + String(卡上[0].出 ?? '').slice(0, 200))

    // 2. 下一轮开头过账：这时才归档落盘、表层换摘要
    const 第三 = await 跑('第三段：' + 胖)
    assert.ok(第三.压果?.file, '第三轮开头才过账：' + JSON.stringify(第三.压果))
    assert.ok(existsSync(第三.压果.path), '归档文件真落盘了：' + 第三.压果.path)
    const 归档文 = readFileSync(第三.压果.path, 'utf8')
    assert.ok(归档文.includes('第一段：'), '归档里没有老原文')

    // 3. 表层里老原文换成了摘要块；账本里原文一条不少
    const 表层文 = JSON.stringify(会.surfaceEvents())
    assert.ok(!表层文.includes('第一段：记记'), '表层里还留着老原文：压了个寂寞')
    assert.ok(表层文.includes('候选正文'), '表层里没有摘要块正文')
    assert.ok(表层文.includes(第三.压果.compactionId + '.jsonl'), '表层里没有归档指针')
    assert.ok(!表层文.includes('事后转述'), '主脑写的那份不是转述，不该带免责抬头')
    assert.ok(JSON.stringify(会.allEvents()).includes('第一段：'), '账本里原文丢了——这是底线')

    // 4. 下一轮的请求干净：没有老原文，没有悬空的工具调用
    const 主请求文 = JSON.stringify(模型请求们.at(-1))
    assert.ok(!主请求文.includes('第一段：记记'), '第三轮主对话请求还在带已经被压的老原文')
    assert.ok(主请求文.includes('候选正文'), '第三轮主对话请求没带上上一轮定稿的摘要')
    const 请求 = 造请求(会, '', false, '')
    const 请求文 = JSON.stringify(请求)
    assert.ok(!请求文.includes('第一段：记记'), '下一轮还在带老原文')
    for (let i = 0; i < 请求.length; i += 1) {
      const 调 = 请求[i]?.tool_calls
      if (!Array.isArray(调) || 调.length === 0) continue
      for (const c of 调) {
        const 有 = 请求.slice(i + 1).some((m) => m?.role === 'tool' && m?.tool_call_id === c?.id)
        assert.ok(有, '请求里有悬空的工具调用：' + c?.id)
      }
    }
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('端到端：折叠链在真压出来的摘要块上还能折一层', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '端到端-折叠-'))
  const 茅房 = join(根, '茅房')
  try {
    const 会 = new 原生会话('折叠链')
    const 记 = []
    const ctx = {
      session: 会, tools: null,
      compaction: { 压对话: (会话2, 选项, log, 写摘要, 主脑写摘要) => 压一轮(会话2, 选项, log, 写摘要, 主脑写摘要) },
    }
    const 选项 = {
      archiveRoot: 茅房, 手动: true, thresholdTokens: 0, retainTokens: 1000,
      minKeepTokens: 100, maxSingleCutTokens: 120000,
      keepRecentHours: 0, minKeepRecentHours: 1,
      summaryBlock: true, snapshotEnabled: false, personaHydrate: false, 天摘要: false,
    }
    const 跑 = async (说) => 跑一轮(ctx, {
      你说: 说,
      调模型: async () => ({ content: '我在。' }),
      调模型静: async () => ({ content: 审稿收 }),
      判模型: async () => 候选稿,
      选项, log: () => {}, 通知: (事件) => 记.push(事件),
    })
    await 跑('第一段：' + 胖)
    await 跑('第二段：' + 胖)
    const 第三 = await 跑('第三段：' + 胖)
    assert.ok(第三.压果?.file, '第三轮开头过账第一块')
    const 第四 = await 跑('第四段：' + 胖)
    assert.ok(第四.压果?.file, '第四轮开头过账第二块')

    // 登记册里得有块，折叠才有东西可折
    const 登记册文件 = join(根, '代谢日志', '摘要块注册.json')
    assert.ok(existsSync(登记册文件), '登记册没写出来：' + 登记册文件)
    const 登记 = JSON.parse(readFileSync(登记册文件, 'utf8'))
    assert.ok(登记.length >= 2, '至少要两块才折得起来，实际 ' + 登记.length)

    // 折叠有两道自然闸：七天内的新块不动、要两块以上。
    // 这里把登记册里的时间改成八天前（模拟老块），预算调小，别的都不动。
    const 老的 = 登记.map((r) => ({ ...r, at: Date.now() - 8 * 86400000 }))
    writeFileSync(登记册文件, JSON.stringify(老的, null, 2), 'utf8')

    const 折 = await 折叠一轮(会, { archiveRoot: 茅房, summaryRegistryFile: 登记册文件, summaryBudgetTokens: 1 }, () => {}, async () => '字'.repeat(450))
    assert.equal(折?.折了, true, '折叠链没折：' + JSON.stringify(折))
    assert.equal(折?.兜底, false, '字数合格，不该走兜底')
    assert.equal(折?.从层, 1)
    assert.equal(折?.到层, 2)

    // 折完：表层里是折过的块，账本里原文一条不少
    const 表层文 = JSON.stringify(会.surfaceEvents())
    assert.ok(表层文.includes('summary-block'), '表层里没有折过的块')
    assert.ok(JSON.stringify(会.allEvents()).includes('第一段：'), '折完账本里原文丢了')
    assert.ok(!表层文.includes('第一段：记记'), '折完表层里还留着老原文')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('端到端：时间闸说关着就是真关着 —— 手动收段收得动新内容', async () => {
  // 2026-12-22 修的坑：keepRecentHours=0 时那个 for 循环一次都不进，
  // 接着又把 minKeepRecentHours 塞进去——「闸关着」实际变成「挡最近一小时」。
  // 结果就是：手动点收段，一小时内说过的话永远挑不出段，看着像压不动。
  const 根 = mkdtempSync(join(tmpdir(), '端到端-时间闸-'))
  const 茅房 = join(根, '茅房')
  try {
    const 会 = new 原生会话('时间闸')
    会.append('user/message', { message: { content: [{ type: 'text', text: '新内容：' + 胖 }] } })
    会.append('assistant/message', { message: { content: [{ type: 'text', text: '回一句。' }] } })
    会.append('user/message', { message: { content: [{ type: 'text', text: '再一段：' + 胖 }] } })
    会.append('assistant/message', { message: { content: [{ type: 'text', text: '再回一句。' }] } })
    const 选项 = {
      archiveRoot: 茅房, 手动: true, thresholdTokens: 0, retainTokens: 1000,
      minKeepTokens: 80000, maxSingleCutTokens: 120000,   // 跟宿主一样
      keepRecentHours: 0, minKeepRecentHours: 1,           // 跟宿主一样：时间闸关着
      summaryBlock: true, snapshotEnabled: false,
    }
    const 果 = await 压一轮(会, 选项, () => {}, async () => 候选稿, async () => ({ 决断: '收' }))
    assert.ok(果?.待压 && 果?.摘要稿, '时间闸关着就该收得动并定稿：结果 ' + JSON.stringify(果))
    const 过账 = await 应用待压(会, 选项, () => {}, null)
    assert.ok(过账?.file, '下一轮开头过账：结果 ' + JSON.stringify(过账))
    assert.ok(existsSync(过账.path), '归档没落盘')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('端到端：自动挂账认这一轮刚回来的真数，不拿压缩前的旧水位连挂两笔', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '端到端-水位-'))
  const 茅房 = join(根, '茅房')
  try {
    const 会 = new 原生会话('水位')
    // 起点得有两段以上才挑得出段（pickRange 要求切点至少过第一刀）。
    会.append('user/message', { message: { content: [{ type: 'text', text: '旧事一。' + '旧'.repeat(80) }] } })
    会.append('assistant/message', { message: { content: [{ type: 'text', text: '旧答一。' + '答'.repeat(80) }] } })
    let 真 = 0
    let 主调用次 = 0
    const ctx = {
      session: 会, tools: null,
      compaction: { 压对话: (会话2, 选项, log, 写摘要, 主脑写摘要) => 压一轮(会话2, 选项, log, 写摘要, 主脑写摘要) },
    }
    const 选项 = {
      archiveRoot: 茅房, 手动: false, thresholdTokens: 1500, retainTokens: 1,
      minKeepTokens: 100, maxSingleCutTokens: 120000,
      keepRecentHours: 0, minKeepRecentHours: 1,
      summaryBlock: true, snapshotEnabled: false, personaHydrate: false, 天摘要: false,
      get 实测提示() { return 真 },
    }
    const 跑 = async (说) => 跑一轮(ctx, {
      你说: 说,
      调模型: async () => {
        主调用次 += 1
        真 = 主调用次 === 1 ? 3000 : 1200
        return { content: '我在。' }
      },
      调模型静: async () => ({ content: 审稿收 }),
      判模型: async () => 候选稿,
      选项, log: () => {}, 通知: () => {},
    })
    const 第一 = await 跑('第一段：' + 胖)
    assert.equal(第一.压果?.待压, true, '第一轮到线先挂账：' + JSON.stringify(第一.压果))

    const 第二 = await 跑('第二段：' + 胖)
    assert.ok(第二.压果?.file, '第二轮开头该过账：' + JSON.stringify(第二.压果))
    assert.ok(JSON.stringify(会.surfaceEvents()).includes('候选正文'), '表层该带上定稿的摘要')
    const 挂账们 = 会.allEvents().filter((e) => e.type === 'compaction/pending')
    assert.equal(挂账们.length, 1, '压完这一轮真数已降到线下，不该拿旧水位再挂一笔：' + 挂账们.length)
    assert.ok(JSON.stringify(会.surfaceEvents()).includes('第二段：记记'), '第二段原文该留在表层，还没到线')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})
