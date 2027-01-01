// 批量（2027-01-01）
//
// 钉住清单解析的三件事：
//   一、文本清单：每行一条，空行和 # 开头的是注释；
//   二、JSON 清单：数组，每项可以带自己的判据；
//   三、坏文件要报错，不装作「清单是空的」。

import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 读清单, 认一项 } from '../工具/批量.mjs'

function 临时() {
  return mkdtempSync(join(tmpdir(), '批量-'))
}

function 写(目录, 名, 内容) {
  const 路 = join(目录, 名)
  writeFileSync(路, 内容, 'utf8')
  return 路
}

test('读清单：文本——每行一条，注释和空行不算', () => {
  const 家 = 临时()
  const 路 = 写(家, '任务.txt', '# 这是注释\n第一件\n\n  第二件  \n')
  const 们 = 读清单(路)
  assert.equal(们.length, 2)
  assert.equal(们[0].任务, '第一件')
  assert.equal(们[1].任务, '第二件', '两边的空格要剥掉')
  assert.equal(们[0].判据, '')
})

test('读清单：JSON 数组——字符串就是任务', () => {
  const 家 = 临时()
  const 路 = 写(家, '任务.json', JSON.stringify(['甲', '乙']))
  const 们 = 读清单(路)
  assert.deepEqual(们.map((x) => x.任务), ['甲', '乙'])
})

test('读清单：JSON 里每项可以带自己的判据', () => {
  const 家 = 临时()
  const 路 = 写(家, '任务.json', JSON.stringify([
    { 任务: '甲', 判据: '判据-甲.json' },
    { task: '乙' },
    '丙',
  ]))
  const 们 = 读清单(路)
  assert.equal(们.length, 3)
  assert.equal(们[0].任务, '甲')
  assert.equal(们[0].判据, '判据-甲.json', '这条带自己的判据')
  assert.equal(们[1].任务, '乙')
  assert.equal(们[1].判据, '')
  assert.equal(们[2].任务, '丙')
})

test('读清单：JSON 也接受 { 任务们: [...] } 这种写法', () => {
  const 家 = 临时()
  const 路 = 写(家, '任务.json', JSON.stringify({ 任务们: [{ 任务: '甲' }] }))
  const 们 = 读清单(路)
  assert.equal(们.length, 1)
  assert.equal(们[0].任务, '甲')
})

test('读清单：JSON 坏了要报错，不装作空清单', () => {
  const 家 = 临时()
  const 路 = 写(家, '任务.json', '{ 这不是 JSON')
  assert.throws(() => 读清单(路), /清单 JSON 坏了/)
})

test('读清单：JSON 不是数组也没有「任务们」，报错', () => {
  const 家 = 临时()
  const 路 = 写(家, '任务.json', JSON.stringify({ 名: '空的' }))
  assert.throws(() => 读清单(路), /要是一个数组/)
})

test('认一项：认得出任务和判据，认不出的当空任务', () => {
  assert.deepEqual(认一项('甲'), { 任务: '甲', 判据: '' })
  assert.deepEqual(认一项({ 任务: '甲', 验收: 'j.json' }), { 任务: '甲', 判据: 'j.json' })
  assert.equal(认一项({}).任务, '')
  assert.equal(认一项(null).任务, '')
})
