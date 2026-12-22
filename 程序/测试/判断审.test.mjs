// 判断库：后台蒸的当候选，主脑亲自审（2026-12-22）
//
// 为什么：后台是旁观者，它从裸句里推出来的结论不是主脑的判断。
// 现在后台只产 candidate，主脑在场时看到待审清单，用 review_judgment 逐条定夺。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { appendJudgments, readJudgments, 审判断, 候选清单, 待审候选 } from '../dsh-study/lib/判断库.js'
import { hydratePersona } from '../dsh-study/lib/人格.js'
import { 原生会话 } from '../核心/会话.js'
import { 跑一轮 } from '../核心/一轮.js'

function 造家() {
  const 根 = mkdtempSync(join(tmpdir(), '判断审-'))
  const 茅房 = join(根, '茅房')
  return { 根, 茅房 }
}

test('后台蒸的判断只能当候选，主脑自记的才直接生效', () => {
  const { 根, 茅房 } = 造家()
  try {
    appendJudgments(茅房, [{ content: '后台蒸的那条', kind: 'rule', 过程: '旁观者推的情境' }], '书房候选', 'candidate')
    appendJudgments(茅房, [{ content: '主脑自己记的那条', kind: 'rule', 过程: '我记得的那件事' }], '主脑自记', 'active')
    const 候选 = readJudgments(茅房, { status: 'candidate' })
    const 生效 = readJudgments(茅房, { status: 'active' })
    assert.equal(候选.length, 1, '后台那条是候选')
    assert.equal(生效.length, 1, '主脑那条直接生效')
    assert.equal(生效[0].content, '主脑自己记的那条')
    assert.equal(候选[0].source, '书房候选', '候选记着是谁蒸的')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('审判断：收了就生效，弃了就作废', () => {
  const { 根, 茅房 } = 造家()
  try {
    appendJudgments(茅房, [{ content: '动手前先问一句拿什么尺子量', kind: 'rule', 过程: '旁观者推的情境' }], '书房候选', 'candidate')
    const 候选 = 待审候选(茅房)
    assert.equal(候选.length, 1)

    const 收 = 审判断(茅房, 候选[0].id, '收')
    assert.equal(收.ok, true)
    assert.equal(收.status, 'active')
    assert.equal(readJudgments(茅房, { status: 'active' }).length, 1, '收完就生效了')
    assert.equal(readJudgments(茅房, { status: 'candidate' }).length, 0, '不再留在候选里')

    appendJudgments(茅房, [{ content: '第二条候选', kind: 'taste' }], '书房候选', 'candidate')
    const 弃 = 审判断(茅房, 待审候选(茅房)[0].id, '弃')
    assert.equal(弃.status, 'rejected')
    assert.equal(readJudgments(茅房, { status: 'active' }).length, 1, '弃的不生效')
    assert.equal(readJudgments(茅房, { status: 'rejected' }).length, 1)
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('审判断：id 抄错了，用内容开头也能定位', () => {
  const { 根, 茅房 } = 造家()
  try {
    appendJudgments(茅房, [{ content: '先看清楚再动手', kind: 'rule' }], '书房候选', 'candidate')
    const 果 = 审判断(茅房, '123456', '收', '先看清楚')
    assert.equal(果.ok, true, '靠内容开头找到了')
    assert.equal(readJudgments(茅房, { status: 'active' }).length, 1)
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('审判断：收的时候主脑可以把自己的情境写上，替换后台推的那段', () => {
  const { 根, 茅房 } = 造家()
  try {
    appendJudgments(茅房, [{ content: '他生气的时候别硬来', kind: 'rule', 过程: '旁观者推的情境' }], '书房候选', 'candidate')
    const 候选 = 待审候选(茅房)[0]
    const 果 = 审判断(茅房, 候选.id, '收', '', '那天他说别硬来，我就退了半步')
    assert.equal(果.ok, true)
    const 行 = readJudgments(茅房, { status: 'active' })[0]
    assert.equal(行.过程, '那天他说别硬来，我就退了半步', '情境换成主脑自己回想的那段')
    assert.equal(行.审者, '主脑')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('审判断：已经生效的不能重复审', () => {
  const { 根, 茅房 } = 造家()
  try {
    appendJudgments(茅房, [{ content: '一条已经生效的', kind: 'rule' }], '主脑自记', 'active')
    const 果 = 审判断(茅房, readJudgments(茅房, { status: 'active' })[0].id, '收')
    assert.equal(果.ok, false, '不报错，原样拒掉')
    assert.ok(String(果.理由).includes('已经不是候选'))
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('候选清单：给主脑看的，说清这不是它自己的判断', () => {
  const { 根, 茅房 } = 造家()
  try {
    assert.equal(候选清单(茅房), '', '没有候选时是空的')
    appendJudgments(茅房, [{ content: '候选那句话', kind: 'rule', 过程: '旁观者推的情境' }], '书房候选', 'candidate')
    const 清单 = 候选清单(茅房)
    assert.ok(清单.includes('候选那句话'), '清单里有那句话')
    assert.ok(清单.includes('id='), '清单里有 id，工具好定位')
    assert.ok(清单.includes('不是你自己的判断'), '说清了这是旁观者推的')
    assert.ok(清单.includes('review_judgment'), '告诉它用哪个工具审')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('一轮：待审候选无条件注给主脑，不看「该不该翻旧账」那道闸', async () => {
  const { 根, 茅房 } = 造家()
  try {
    appendJudgments(茅房, [{ content: '一条等着审的', kind: 'rule' }], '书房候选', 'candidate')
    const 会 = new 原生会话('注入')
    let 请求 = null
    await 跑一轮({ session: 会, tools: null }, {
      你说: '今天天气不错',
      调模型: async (msgs) => { 请求 = msgs; return { content: '好。' } },
      判模型: async () => '',
      选项: { archiveRoot: 茅房, personaHydrate: false, 水合宽限毫秒: 300, 天摘要: false },
      log: () => {},
    })
    const 文 = JSON.stringify(请求)
    assert.ok(文.includes('一条等着审的'), '候选注进去了')
    assert.ok(文.includes('待审候选'), '带着待审清单的抬头')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('人格水合：候选不再塞进水合里（那是水合背后那道闸管不着的事）', async () => {
  const { 根, 茅房 } = 造家()
  try {
    appendJudgments(茅房, [{ content: '一条等着审的', kind: 'rule' }], '书房候选', 'candidate')
    const 会 = new 原生会话('水合')
    会.append('user/message', { message: { content: [{ type: 'text', text: '我们接着上次说吧' }] } })
    const 块 = await hydratePersona(会, { archiveRoot: 茅房, personaHydrate: true }, () => {}, null)
    assert.ok(块 === null || !String(块).includes('一条等着审的'), '水合里没有候选清单')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})
