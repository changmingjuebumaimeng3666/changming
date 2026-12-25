// 审查解析器（2026-12-25 · M4）：统一 diff → 文件/块/行；未改行折叠。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 解析补丁, 折行 } from '../../小宿主/界面/src/审查.js'

const 样例 = [
  'diff --git a/a.txt b/a.txt',
  '--- a/a.txt',
  '+++ b/a.txt',
  '@@ -1,3 +1,4 @@ 开头说明',
  ' 甲',
  '-乙',
  '+乙改',
  '+丙',
  ' 丁',
  'diff --git a/新.txt b/新.txt',
  'new file mode 100644',
  '--- /dev/null',
  '+++ b/新.txt',
  '@@ -0,0 +1,2 @@',
  '+一',
  '+二',
].join('\n')

test('解析补丁：多文件、行号、增删着色标记、统计', () => {
  const 得 = 解析补丁(样例)
  assert.equal(得.文件们.length, 2)
  assert.equal(得.文件们[0].名, 'a.txt')
  assert.equal(得.文件们[1].名, '新.txt')
  const 块 = 得.文件们[0].块们[0]
  assert.equal(块.头, '@@ -1,3 +1,4 @@ 开头说明')
  assert.equal(块.注, '开头说明')
  assert.deepEqual(块.行们.map((x) => x.型), ['平', '减', '加', '加', '平'])
  assert.deepEqual(块.行们[0], { 型: '平', 旧: 1, 新: 1, 文: '甲' })
  assert.deepEqual(块.行们[1], { 型: '减', 旧: 2, 新: null, 文: '乙' })
  assert.deepEqual(块.行们[2], { 型: '加', 旧: null, 新: 2, 文: '乙改' })
  assert.deepEqual(块.行们[3], { 型: '加', 旧: null, 新: 3, 文: '丙' })
  assert.deepEqual(块.行们[4], { 型: '平', 旧: 3, 新: 4, 文: '丁' })
  assert.equal(得.加, 4)
  assert.equal(得.减, 1)
})

test('折行：长串没改的行折起来只露头尾；短串不动；不跨过增删', () => {
  const 平 = (i) => ({ 型: '平', 旧: i, 新: i, 文: '行' + i })
  const 行们 = Array.from({ length: 10 }, (_, i) => 平(i + 1))
  const 段 = 折行(行们, { 边: 2, 门槛: 6 })
  assert.equal(段.length, 5, '2 头 + 1 折 + 2 尾')
  assert.equal(段[0].型, '行')
  assert.equal(段[1].型, '行')
  assert.equal(段[2].型, '折')
  assert.equal(段[2].数, 6)
  assert.equal(段[2].行们.length, 6)
  assert.equal(段[3].行.文, '行9')
  const 短 = Array.from({ length: 4 }, (_, i) => 平(i + 1))
  assert.equal(折行(短).filter((x) => x.型 === '折').length, 0, '短的不折')
  const 混 = [平(1), 平(2), { 型: '加', 旧: null, 新: 3, 文: 'x' }, ...Array.from({ length: 8 }, (_, i) => 平(i + 4))]
  const 混段 = 折行(混, { 边: 1, 门槛: 4 })
  assert.ok(混段.some((x) => x.型 === '折' && x.数 === 6), '加前后各自折，不跨过去')
  assert.equal(混段.filter((x) => x.型 === '折').length, 1)
})
