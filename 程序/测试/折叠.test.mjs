// 折叠分档（2026-12-24）
//
// 钉的是「三档」这件事：一行摘要 → 前 N 行 → 全量。
// 用户 complained 的是「工具卡片很长很长，但不会收起来」——
// 病根不是默认没收（默认早就是收着的），是点开之后直接全量铺开，
// 中间没有「前 N 行」这一档（2026-12-24 浏览器实测：一张 819 字的卡展开 337px）。
//
// 主流依据（2026-12-24 调研）：
//   Codex CLI  codex-rs/tui/src/tool_output.rs:20  PREVIEW_LINES = 3
//   Gemini CLI packages/cli/src/ui/constants.ts:48  ACTIVE_SHELL_MAX_LINES = 15
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 分档, 量级, 预览行 } from '../../小宿主/界面/src/折叠.js'

// 从测试文件自身位置推界面源码目录——不写死 E:/长命，换盘 / CI 都能跑
const 界面根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '小宿主', '界面', 'src')

test('长文本只给前 15 行，明写还剩多少', () => {
  const 四十行 = Array.from({ length: 40 }, (_, i) => '第' + (i + 1) + '行').join('\n')
  const 档 = 分档(四十行)
  assert.equal(预览行, 15)
  assert.equal(档.总行, 40)
  assert.equal(档.还有, 25)
  assert.equal(档.够短, false)
  assert.equal(档.显示.split('\n').length, 15, '展开后先只给 15 行')
  assert.ok(档.显示.startsWith('第1行'), '给的是开头那几行')
})

test('短的文本不截断，原样给全', () => {
  const 档 = 分档('第一行\n第二行')
  assert.equal(档.够短, true)
  assert.equal(档.还有, 0)
  assert.equal(档.显示, '第一行\n第二行')
})

test('空的输出不报错（工具还没出结果时就是空串）', () => {
  const 档 = 分档('')
  assert.equal(档.显示, '')
  assert.equal(档.总行, 0)
  assert.equal(档.还有, 0)
  assert.equal(量级(''), '', '空结果不显示量级')
})

test('摘要行上的量级：不点开也知道这段有多长', () => {
  const 四十行 = Array.from({ length: 40 }, (_, i) => '行' + (i + 1)).join('\n')
  const 文 = 量级(四十行)
  assert.ok(文.includes('40 行'), '量级里要有行数：' + 文)
  assert.ok(文.includes(String(四十行.length) + ' 字'), '量级里要有字数：' + 文)
})

test('三张卡都接上了分档，不许有谁绕过截断直接铺全文', () => {
  const 源 = readFileSync(join(界面根, '部件.jsx'), 'utf8')
  // 三张卡（思考 / 工具 / 委派）各用一次分档
  assert.ok((源.match(/分档\(/g) ?? []).length >= 3, '思考卡、工具卡、委派卡都得走分档')
  // 结果区不许再裸用 件.出
  assert.ok(!/\{件\.出 \|\| \(跑着/.test(源), '结果区不能直接铺 件.出，要走 分档')
  // 展开后得有「看全量」的门
  assert.ok((源.match(/fl-more/g) ?? []).length >= 3, '三张卡都要有「看全量」的按钮')
  // 摘要行要带量级
  assert.ok(源.includes('fl-size'), '摘要行要显示量级（fl-size）')
  // 失败默认展开
  assert.ok(/出错 \? true : 全量/.test(源), '失败的卡要默认展开，别把最该看的藏起来')
  // 「全展开」总开关
  assert.ok(源.includes('全量'), '卡要接住「全展开」开关')
})

test('新样式有 fl- 前缀，不跟旧选择器撞名', () => {
  const 样式 = readFileSync(join(界面根, '样式-折叠.css'), 'utf8')
  for (const 名 of ['fl-more', 'fl-size', 'fl-all']) {
    assert.ok(new RegExp('\\.' + 名 + '\\s*\\{').test(样式), '样式里没有 .' + 名)
  }
  const 旧 = readFileSync(join(界面根, 'styles.css'), 'utf8')
  for (const 名 of ['fl-more', 'fl-size', 'fl-all']) {
    assert.ok(!new RegExp('\\.' + 名 + '\\s*\\{').test(旧), 'styles.css 里已经有 .' + 名 + '，撞名了')
  }
})
