// 摘要候选链（2026-12-27）：摘要机候选 → 主脑收/改/弃 → 下一轮过账。
// 弃稿可打回重写一次；两次弃稿保留原文等人工；两次审稿无效才转述兜底；
// 待压的区间快照一变，旧稿作废，不能硬套。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 原生会话 } from '../核心/会话.js'
import { 推进摘要候选, 压一轮挂账, 取待压, 取压缩态, 应用待压, 核对待压 } from '../核心/压缩.js'

function 造会话() {
  const 会 = new 原生会话('候选链')
  会.append('user/message', { message: { content: [{ type: 'text', text: '老老老' + 'x'.repeat(120) }] } })
  会.append('assistant/message', { message: { content: [{ type: 'text', text: '旧旧旧' + 'y'.repeat(120) }] } })
  会.append('user/message', { message: { content: [{ type: 'text', text: '前前前' + 'z'.repeat(120) }] } })
  会.append('assistant/message', { message: { content: [{ type: 'text', text: '中中中' + 'w'.repeat(120) }] } })
  会.append('user/message', { message: { content: [{ type: 'text', text: '新新新' + 'v'.repeat(120) }] } })
  return 会
}

function 造选项(archiveRoot) {
  return {
    archiveRoot, 手动: true, thresholdTokens: 0, retainTokens: 10,
    minKeepTokens: 32, maxSingleCutTokens: 96, keepRecentHours: 0, minKeepRecentHours: 1,
    summaryBlock: true, snapshotEnabled: false, personaHydrate: false, 天摘要: false, foldEnabled: false,
  }
}

test('主脑第一次弃稿：摘要机按弃稿理由重写，第二次主脑收了才过账', async () => {
  const 临时 = mkdtempSync(join(tmpdir(), '摘要候选-弃改收-'))
  try {
    const 选项 = 造选项(join(临时, '家', '记忆', '茅房'))
    const 会 = 造会话()
    const 机们 = []
    let 审数 = 0
    const 机 = async (系统, 用户文) => {
      机们.push({ 系统, 用户文 })
      return 机们.length === 1 ? '第一版短句\n\n' + '甲'.repeat(800) : '第二版短句\n\n' + '乙'.repeat(800)
    }
    const 审 = async (会话, 范围, 候选) => {
      审数 += 1
      assert.ok(!JSON.stringify(范围).includes('新新新'), '审稿范围不含当前新话')
      if (候选.short === '第一版短句') return { 决断: '弃', 理由: '写成眼前的事了，对不上原段' }
      return { 决断: '收' }
    }
    const 果 = await 推进摘要候选(会, 选项, () => {}, 机, 审)
    assert.equal(果?.待压, true)
    assert.equal(果?.摘要稿, true)
    assert.equal(果?.终态, null)
    assert.equal(机们.length, 2, '摘要机写了两版候选')
    assert.ok(机们[1].用户文.includes('【主脑弃稿意见】'), '第二版带着主脑的弃稿意见')
    assert.ok(机们[1].用户文.includes('写成眼前的事了'))
    assert.ok(!机们[0].用户文.includes('新新新'), '摘要机样本不含当前新话')
    assert.equal(审数, 2)
    const 待 = 取待压(会)
    assert.equal(待.candidate.轮次, 2)
    assert.equal(待.candidate.short, '第二版短句')
    assert.equal(待.review.轮次, 2)
    assert.equal(待.review.决断, '收')
    assert.equal(待.候选数, 2)
    assert.equal(待.审稿数, 2)
    assert.equal(待.定稿, true)
    assert.equal(取压缩态(会).阶段, '已定稿')
    const 过账 = await 应用待压(会, 选项, () => {}, null)
    assert.ok(过账?.file)
    assert.ok(existsSync(过账.path))
    const 表文 = JSON.stringify(会.surfaceEvents())
    assert.ok(表文.includes('乙'.repeat(20)), '表层换成第二版定稿')
    assert.ok(!表文.includes('甲'.repeat(20)), '第一版弃稿没进表层')
  } finally {
    rmSync(临时, { recursive: true, force: true })
  }
})

test('主脑两次弃稿：进入终态保留原文，不过账；能看见阶段和理由', async () => {
  const 临时 = mkdtempSync(join(tmpdir(), '摘要候选-终态-'))
  try {
    const 选项 = 造选项(join(临时, '家', '记忆', '茅房'))
    const 会 = 造会话()
    let 机数 = 0
    let 审数 = 0
    const 机 = async () => { 机数 += 1; return '候选短句\n\n' + '稿'.repeat(800) }
    const 审 = async () => { 审数 += 1; return { 决断: '弃', 理由: '原段说的不是这件事' } }
    const 果 = await 推进摘要候选(会, 选项, () => {}, 机, 审)
    assert.equal(果?.待压, true)
    assert.equal(果?.摘要稿, false)
    assert.equal(果?.终态, '弃稿')
    assert.equal(机数, 2, '弃稿后只重写一次')
    assert.equal(审数, 2, '主脑弃了两次')
    const 待 = 取待压(会)
    assert.equal(待.终态弃稿, true)
    assert.equal(待.定稿, false)
    assert.equal(待.review.理由, '原段说的不是这件事')
    const 态 = 取压缩态(会)
    assert.equal(态.阶段, '弃稿终态')
    assert.equal(态.摘要稿, false)
    const 过账 = await 应用待压(会, 选项, () => {}, null)
    assert.equal(过账, null, '弃稿终态不过账')
    const 表层 = JSON.stringify(会.surfaceEvents())
    assert.ok(表层.includes('老老老') && 表层.includes('新新新'), '原文一条没动')
    assert.ok(!表层.includes('稿稿稿'), '候选没进表层')
    assert.ok(!会.allEvents().some((e) => e.type === 'compaction/start' || e.type === 'compaction/summary'))
  } finally {
    rmSync(临时, { recursive: true, force: true })
  }
})

test('主脑审稿两次无效：摘要机转述兜底，定稿必须标转述', async () => {
  const 临时 = mkdtempSync(join(tmpdir(), '摘要候选-兜底-'))
  try {
    const 选项 = 造选项(join(临时, '家', '记忆', '茅房'))
    const 会 = 造会话()
    let 机数 = 0
    let 审数 = 0
    const 机 = async () => { 机数 += 1; return '兜底短句\n\n' + '兜'.repeat(800) }
    const 审 = async () => { 审数 += 1; return null }
    const 果 = await 推进摘要候选(会, 选项, () => {}, 机, 审)
    assert.equal(果?.待压, true)
    assert.equal(果?.摘要稿, true)
    assert.equal(果?.转述, true, '兜底是转述')
    assert.equal(审数, 2, '主脑审了两次都无效')
    assert.equal(机数, 2, '一次写候选 + 一次写转述兜底')
    const 待 = 取待压(会)
    assert.equal(待.review.决断, '兜底')
    assert.equal(待.review.写者, '摘要机')
    assert.equal(待.review.审者, '兜底')
    assert.equal(待.review.转述, true)
    const 过账 = await 应用待压(会, 选项, () => {}, null)
    assert.ok(过账?.file)
    const 表层 = JSON.stringify(会.surfaceEvents())
    assert.ok(表层.includes('事后转述'), '表层摘要带转述免责抬头')
  } finally {
    rmSync(临时, { recursive: true, force: true })
  }
})

test('待压区间快照变了：核不过，旧稿作废，不能硬套', async () => {
  const 临时 = mkdtempSync(join(tmpdir(), '摘要候选-快照-'))
  try {
    const 选项 = 造选项(join(临时, '家', '记忆', '茅房'))
    const 会 = 造会话()
    const 挂 = 压一轮挂账(会, 选项, () => {})
    assert.equal(挂?.待压, true)
    const p = 取待压(会).pending
    const 中 = 会.surface.nodes[p.startIdx + 1]
    会.append('user/message', { message: { content: [{ type: 'text', text: '外来插入，换了中间一条' }] } }, { surfaceOp: { op: 'replace', startSeq: 中, endSeq: 中 } })
    const 核 = 核对待压(会, p)
    assert.equal(核.ok, false)
    assert.equal(核.原因, '区间内容已变')
    const 过账 = await 应用待压(会, 选项, () => {}, null)
    assert.equal(过账, null, '旧稿不能套到变了的内容上')
    const 落 = 会.allEvents().filter((e) => e.type === 'compaction/pending-dropped')
    assert.equal(落.length, 1)
    assert.ok(String(落[0].data?.原因).includes('区间内容已变'))
    assert.ok(!会.allEvents().some((e) => e.type === 'compaction/summary'))
  } finally {
    rmSync(临时, { recursive: true, force: true })
  }
})
