// 记忆工具的回归测试（2026-12-12）
// 核心承诺：expand 只读、整段取回、带展开抬头；search 没给词要说人话。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 注册, 展开标记 } from '../核心/工具定义/工具-记忆.js'
import { 设家, 看家 } from '../核心/工具.js'

test('recall_memory：expand 按出处把整段原文取回来，带展开抬头', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '记忆工具-'))
  const 原家 = 看家()
  try {
    const 茅房 = join(根, '茅房')
    mkdirSync(join(茅房, '2026-12-12'), { recursive: true })
    writeFileSync(
      join(茅房, '2026-12-12', 'metabolism-x.jsonl'),
      JSON.stringify({
        seq: 7,
        type: 'user/message',
        time: Date.now(),
        data: { message: { content: [{ type: 'text', text: '那句原话在这里' }] } },
      }) + '\n',
      'utf8',
    )
    设家(茅房)

    const 记下 = []
    注册({ 注册: (定义, 执行) => { 记下.push({ 定义, 执行 }) } })
    // 2026-12-22：加了 note_judgment 和 review_judgment 两个工具，
    // 这里改成按名字找，以后再加工具不会又炸在这里。
    const 找 = (名) => 记下.find((x) => x.定义.name === 名)
    // 2026-12-27：再加 review_relationship、review_persona（候选层主脑审）。
    assert.equal(记下.length, 5, '五个工具：翻旧话、记下来、审两个候选')
    assert.ok(找('note_judgment') !== undefined, 'note_judgment 在')
    assert.ok(找('review_judgment') !== undefined, 'review_judgment 在')
    assert.ok(找('review_relationship') !== undefined, 'review_relationship 在')
    assert.ok(找('review_persona') !== undefined, 'review_persona 在')
    const { 定义, 执行 } = 找('recall_memory')
    assert.ok(定义 !== undefined, 'recall_memory 在')
    assert.ok(定义.parameters.properties.action, '工具定义里有 expand 动作')
    assert.ok(定义.parameters.properties.file, '工具定义里有出处文件名')

    const 出 = await 执行({ action: 'expand', day: '2026-12-12', file: 'metabolism-x.jsonl', fromSeq: 7, toSeq: 7 })
    assert.ok(String(出).startsWith(展开标记), '带展开抬头，一轮.js 靠它打「不压」记号')
    assert.ok(String(出).includes('那句原话在这里'), '原文真的取回来了')

    const 空 = await 执行({})
    assert.ok(String(空).includes('query'), 'search 没给词要说人话')
  } finally {
    设家(原家)
    rmSync(根, { recursive: true, force: true })
  }
})
