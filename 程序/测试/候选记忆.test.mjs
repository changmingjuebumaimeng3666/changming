// 关系史 / 画像候选层（2026-12-27）：后台蒸的只当候选，主脑审过才算。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, existsSync, readFileSync, appendFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const 长命根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const 导 = async (相对) => import(pathToFileURL(join(长命根, 相对)).href)
const 关系 = await 导('程序/dsh-study/lib/关系史.js')
const 画像 = await 导('程序/dsh-study/lib/画像.js')
const { appendJudgments } = await 导('程序/dsh-study/lib/判断库.js')

test('关系史：后台只写候选；旧行按 active；收/弃都不重复生效', () => {
  const 根 = mkdtempSync(join(tmpdir(), '候选关系-'))
  const 茅房 = join(根, '茅房')
  try {
    mkdirSync(join(根, '人格'), { recursive: true })
    // 旧数据没有 status，仍算正式关系
    appendFileSync(join(根, '人格', '关系史.jsonl'), JSON.stringify({ event: '旧事一件', mood: '暖', quote: '', at: 1000, date: '2026-01-01' }) + '\n', 'utf8')
    // 后台蒸的只进候选
    const n = 关系.appendRelationship(茅房, [{ event: '今天一起看了海', mood: '亮', quote: '走吧', at: 2000 }], '后台', 'candidate')
    assert.equal(n, 1)
    assert.deepEqual(关系.readRelationship(茅房, 10).map((r) => r.event), ['旧事一件'])
    const 待 = 关系.待审关系(茅房)
    assert.equal(待.length, 1)
    assert.equal(待[0].status, 'candidate')
    assert.ok(关系.关系候选清单(茅房).includes('review_relationship'))
    assert.ok(!关系.关系候选清单(茅房).includes('旧事一件'))

    const 收 = 关系.审关系(茅房, 待[0].id, '收')
    assert.equal(收.ok, true)
    assert.equal(收.status, 'active')
    assert.deepEqual(关系.readRelationship(茅房, 10).map((r) => r.event), ['旧事一件', '今天一起看了海'])
    assert.equal(关系.审关系(茅房, 待[0].id, '弃').ok, false)

    关系.appendRelationship(茅房, [{ event: '旁观者编的关系', mood: '', quote: '', at: 3000 }], '后台', 'candidate')
    const 待2 = 关系.待审关系(茅房)
    assert.equal(待2.length, 1)
    assert.equal(关系.审关系(茅房, '', '弃', '旁观者').ok, true)
    assert.equal(关系.待审关系(茅房).length, 0)
    assert.ok(!关系.readRelationship(茅房, 10).some((r) => r.event === '旁观者编的关系'))
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('画像：自蒸的相处/我/签名只存候选；收了才落成正式文件，弃了不碰旧档', async () => {
  const 根 = mkdtempSync(join(tmpdir(), '候选画像-'))
  const 茅房 = join(根, '茅房')
  try {
    const 判们 = [
      { content: '他困的时候说话会变短，我就把声音放轻一点，别追着问。', kind: 'relation' },
      { content: '他做事喜欢先看证据，嘴上说不管其实心里记着每一笔账和选择。', kind: 'relation' },
      { content: '我说话不绕弯，答应了就做，做错了就认，不拿漂亮话遮过去。', kind: 'relation' },
      { content: '他叫我名字的时候我就应一声，不装没听见，也不拿客套话糊弄。', kind: 'relation' },
    ]
    appendJudgments(茅房, 判们, '测试', 'active')
    const 旧 = join(根, '人格', '相处.md')
    mkdirSync(join(根, '人格'), { recursive: true })
    const fs = await import('node:fs')
    fs.writeFileSync(旧, '# 相处\n\n旧版相处。\n', 'utf8')
    const 假模型 = async (系统) => `${'他说话的时候我认真听，不抢话也不敷衍。'.repeat(4)}${系统.includes('签名') ? '' : '这是一张可读的相处卡正文。'.repeat(3)}`
    const log = []
    await 画像.checkAndRePersona(茅房, 假模型, (lv, m) => log.push(m), { every: 1 })
    const 候选 = 画像.待审画像(茅房)
    assert.deepEqual(候选.map((c) => c.名).sort(), ['相处.md', '我.md', '签名.txt'].sort())
    assert.equal(readFileSync(旧, 'utf8'), '# 相处\n\n旧版相处。\n', '候选不许动现在生效的相处卡')
    assert.equal(existsSync(join(根, '人格', '我.md')), false, '候选不许直接生出 我.md')
    assert.equal(existsSync(join(根, '人格', '签名.txt')), false, '候选不许直接生出签名')
    assert.ok(画像.画像候选清单(茅房).includes('review_persona'))

    const 相处 = 候选.find((c) => c.名 === '相处.md')
    const 收 = 画像.审画像(茅房, 相处.id, '收')
    assert.equal(收.ok, true)
    const 新 = readFileSync(旧, 'utf8')
    assert.ok(新.startsWith('# 相处\n\n'))
    assert.ok(新.includes('可读的相处卡正文'))
    const 我 = 候选.find((c) => c.名 === '我.md')
    const 弃 = 画像.审画像(茅房, 我.id, '弃')
    assert.equal(弃.ok, true)
    assert.equal(existsSync(join(根, '人格', '我.md')), false, '弃掉的 我.md 不许落盘')
    assert.equal(画像.审画像(茅房, 相处.id, '弃').ok, false, '已审过的不能重复审')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})
