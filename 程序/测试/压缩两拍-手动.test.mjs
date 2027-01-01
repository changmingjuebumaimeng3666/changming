// 手动收也走两拍（2026-12-25，2026-12-27 改分层）：
// 点了先挂账，摘要机只读原段写候选，主脑带最新稳定段只审原段和候选，下一轮开头才过账。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 原生会话 } from '../核心/会话.js'
import { 压一轮, 取待压, 取压缩态, 应用待压 } from '../核心/压缩.js'
import { 注册压缩 } from '../../小宿主/宿主/路由/压缩.js'
import { 注册会话 } from '../../小宿主/宿主/路由/会话.js'

function 桩表() {
  const 登记表 = []
  return {
    登记: (路, 处理) => 登记表.push([路, 处理]),
    找: (路) => (登记表.find(([p]) => p === 路) ?? [])[1] ?? null,
  }
}
function 桩响应() {
  const r = { 码: 0, 体: '', writeHead: (码) => { r.码 = 码 }, end: (b) => { r.体 = String(b ?? '') }, write: () => {} }
  return r
}
function 造会话() {
  const 会 = new 原生会话('手动两拍')
  会.append('user/message', { message: { content: [{ type: 'text', text: '老老老' + 'x'.repeat(120) }] } })
  会.append('assistant/message', { message: { content: [{ type: 'text', text: '旧旧旧' + 'y'.repeat(120) }] } })
  会.append('user/message', { message: { content: [{ type: 'text', text: '前前前' + 'z'.repeat(120) }] } })
  会.append('assistant/message', { message: { content: [{ type: 'text', text: '中中中' + 'w'.repeat(120) }] } })
  会.append('user/message', { message: { content: [{ type: 'text', text: '新新新' + 'v'.repeat(120) }] } })
  return 会
}
const 等 = (ms) => new Promise((r) => setTimeout(r, ms))

test('手动 /compact：摘要机写候选、主脑带最新稳定段审稿，状态可查，下一轮开头才替换表层', async () => {
  const 临时 = mkdtempSync(join(tmpdir(), '长命-手动两拍-'))
  try {
    const archiveRoot = join(临时, '家', '记忆', '茅房')
    const 会 = 造会话()
    const 选项 = {
      archiveRoot, 家根: join(临时, '家', '记忆'), 地盘: join(临时, '地盘'), 工作篮: join(临时, '地盘'),
      summaryBlock: true, snapshotEnabled: false, personaHydrate: false, 天摘要: false, foldEnabled: false,
      retainTokens: 10, minKeepTokens: 32, maxSingleCutTokens: 96, keepRecentHours: 0, minKeepRecentHours: 1,
    }
    const 事件们 = []
    let 收到 = null
    let 判次数 = 0
    let 抓到选项 = null
    const 表 = 桩表()
    let 摘要机次数 = 0
    let 摘要机文 = ''
    const 依赖 = {
      取会话: () => 会,
      取选项: () => 选项,
      判模型: (系统, 用户文) => { 判次数 += 1; 摘要机次数 += 1; 摘要机文 = 用户文; return '摘要机候选\n\n' + '机'.repeat(800) },
      压一轮: (s, o, log, callModel, 审稿) => { 抓到选项 = o; return 压一轮(s, o, log, callModel, 审稿) },
      计量: () => ({}),
      存账本: () => {},
      取轮状态: () => ({ 有轮在跑: false, 开始于: 0 }),
      // 2027-01-01：锁改成带令牌的——占锁领号，放锁凭号。
      占轮锁: () => ({ 令牌: 1 }),
      放轮锁: () => true,
      取上次提示: () => 0,
      发出去: (e) => 事件们.push(e),
      调模型稳: async (msgs, tools) => {
        收到 = { msgs, tools }
        return { content: '【决断】改\n【短句】主脑手动版\n【正文】' + '正文'.repeat(400) + '\n【理由】把主脑自己的口吻留下来' }
      },
      取根: () => ({ persona: { 读画像: () => ({ 宪法: '宪法正文不能丢', 其余: '' }) }, tools: { 用法: () => '工具用法正文' } }),
    }
    注册压缩(表, 依赖)
    const 应 = 桩响应()
    await 表.找('/compact')({ url: '/compact', method: 'POST' }, 应)
    assert.equal(JSON.parse(应.体).开始, true)
    for (let i = 0; i < 60; i += 1) {
      const r = 桩响应()
      await 表.找('/compact/status')({ url: '/compact/status' }, r)
      if (JSON.parse(r.体).在收 === false) break
      await 等(20)
    }
    const 态应 = 桩响应()
    await 表.找('/compact/status')({ url: '/compact/status' }, 态应)
    const 状态 = JSON.parse(态应.体)
    assert.equal(抓到选项?.两拍, true, '手动路由也要两拍')
    assert.equal(判次数, 1, '摘要机只写了一次候选')
    assert.ok(摘要机文.includes('老老老'), '候选样本来自被压原段')
    assert.ok(!摘要机文.includes('新新新'), '候选样本不含当前新话')
    assert.ok(收到 !== null, '主脑审稿静默通道被叫了')
    const 请求文 = JSON.stringify(收到.msgs)
    assert.ok(请求文.includes('宪法正文不能丢'), '主脑带上了最新宪法稳定段（不是空的/上一轮残留）')
    assert.ok(请求文.includes('工具用法正文'), '主脑带上了最新工具用法')
    assert.ok(请求文.includes('老老老'), '审稿看见被压原段')
    assert.ok(请求文.includes('机'.repeat(100)), '审稿看见摘要机候选')
    assert.ok(!请求文.includes('新新新'), '审稿没看见当前新话')
    assert.ok(!请求文.includes('【摘要范围开始'), '不再靠系统标记圈范围')
    assert.ok(!会.allEvents().some((e) => e.type === 'compaction/start'), '这一轮只挂账，还没替换表层')
    const 待 = 取待压(会)
    assert.ok(待 !== null && 待.candidate !== null && 待.review !== null, '账本里有待压、候选和审稿')
    assert.equal(待.定稿, true, '已定稿')
    assert.equal(待.review.决断, '改', '主脑改了稿')
    assert.equal(待.review.转述, false, '不是转述')
    assert.equal(待.review.定稿短, '主脑手动版')
    assert.equal(待.review.写者, '主脑')
    assert.equal(待.review.审者, '主脑')
    assert.ok(JSON.stringify(会.surfaceEvents()).includes('老老老'), '表层原文还在')
    assert.equal(状态.在收, false)
    assert.equal(状态.上次.状态, '稿好')
    assert.equal(状态.压缩态?.阶段, '已定稿')
    assert.equal(状态.压缩态?.摘要稿, true)
    assert.equal(状态.压缩态?.写者, '主脑')
    assert.equal(状态.压缩态?.审者, '主脑')
    assert.ok(事件们.some((e) => e.kind === 'compact' && e.阶段 === '摘要稿' && e.压缩态?.摘要稿 === true), '广播了摘要稿状态')
    // /history 也要带压缩态，刷新页面看得见
    const 会话表 = 桩表()
    注册会话(会话表, {
      SESSIONS: 临时, 取当前号: () => 'c1', 读会话元: () => ({}), 写会话元: () => {}, 取会话: () => 会,
      dayStr: () => '2026-12-25', 开会话: async () => {}, readBody: async () => ({}), 存账本: () => {}, 取轮状态: () => ({}),
    })
    const 史应 = 桩响应()
    await 会话表.找('/history')({ url: '/history' }, 史应)
    const 史 = JSON.parse(史应.体)
    assert.equal(史.压缩态?.待压, true, '/history 带压缩态')
    assert.equal(史.压缩态?.起, 待.pending.start)
    // 下一轮开头过账：摘要稿替换表层、文件落盘、状态清空
    const 过账 = await 应用待压(会, 选项, () => {}, null)
    assert.ok(过账?.file, '下一轮开头应用成功，有归档文件')
    assert.equal(取压缩态(会), null, '过账后待压状态清空')
    const 表文 = JSON.stringify(会.surfaceEvents())
    assert.ok(表文.includes('正文正文'), '表层换成了主脑写的摘要')
    assert.ok(!表文.includes('老老老'), '被压原文离开表层')
  } finally {
    rmSync(临时, { recursive: true, force: true })
  }
})
