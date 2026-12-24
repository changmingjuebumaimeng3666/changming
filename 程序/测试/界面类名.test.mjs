// 界面类名不许撞车（2026-12-23）
//
// 踩过的坑：e168a70（2026-12-22 11:00「提示词面板」）给提示词页的长文本框
// 加了一条 .sinput 规则，带 min-height: 200px——它跟设置页输入框的 .sinput 同名。
// CSS 后写的赢，于是设置页「模型接口」那几个输入框全被撑成 200px 高，
// 旁边的「测 / 删」按钮被 flex 拉成两条细长条，整页看着像没加载样式。
//
// 这类坑肉眼很难发现（CSS 一直是对的，只是名字重了），所以钉一条测试：
// 一个类名如果被两个以上的组件文件共用，那它在 CSS 里就不许有第二条改版式的规则
//（高度 / 布局 / 定位）——共用还各改各的，早晚撞车。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
// 界面根从自己位置推（2026-12-24）：以前写死 'E:/长命/小宿主/界面/src'——
// 换台机器、换个盘，这条测试直接找不到目录，守卫等于没跑。
import { 按码位排 } from '../../小宿主/界面/排序.js'

const 界面根 = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '小宿主', '界面', 'src')

/**
 * 所有样式文件（2026-12-24）：不只 styles.css。
 * 为什么：新的样式开始单独开文件了（样式-*.css），打包时拼在 styles.css 后面。
 * 只测 styles.css 的话，新文件里的撞车就漏了——那正好是最容易出事的地方
 * （新写的类名跟旧的选择器撞上，页面看着像没样式）。
 * 拼起来的顺序 = 打包顺序（styles.css 在前，样式-*.css 按文件名排序在后），
 * 所以后写的赢这条规矩在这里照样成立。
 */
const 样式们 = readdirSync(界面根)
  .filter((名) => 名.endsWith('.css'))
  // 排序跟打包（打包.mjs）用同一个比较函数（2026-12-24）：
  // 以前这里用 localeCompare、打包那边用默认 .sort()，中文文件名下两个顺序不一样，
  // 守卫「拼起来的顺序 = 打包顺序」这个前提根本不成立。
  .sort((a, b) => (a === 'styles.css' ? -1 : b === 'styles.css' ? 1 : 按码位排(a, b)))
const 样式文 = 样式们.map((名) => readFileSync(join(界面根, 名), 'utf8')).join('\n')

/** 去掉注释，免得把注释里的花括号算进去。 */
const 干净 = (文) => String(文).replace(/\/\*[\s\S]*?\*\//g, '')

/** 顶层规则（不进 @media）：只收 depth 0 的那一层。 */
function 顶层规则(文) {
  const 出 = []
  let 深 = 0
  let 起 = 0
  for (let i = 0; i < 文.length; i += 1) {
    const 字 = 文[i]
    if (字 === '{') {
      if (深 === 0) {
        const 头 = 文.slice(起, i).trim()
        if (头 !== '' && !头.startsWith('@')) 出.push([头.replace(/\s+/g, ' '), 文.slice(i, 文.indexOf('}', i))])
      }
      深 += 1
    } else if (字 === '}') {
      深 -= 1
      if (深 === 0) 起 = i + 1
    }
  }
  return 出
}

/** 每个类名被哪些组件文件用了。 */
function 用在哪儿() {
  const 表 = new Map()
  for (const f of readdirSync(界面根).filter((x) => x.endsWith('.jsx'))) {
    const 源 = readFileSync(join(界面根, f), 'utf8')
    for (const m of 源.matchAll(/className=["']([^"']+)["']/g)) {
      for (const c of m[1].split(/\s+/)) {
        const 名 = c.replace(/\{.*$/, '').trim()
        if (名 === '') continue
        if (!表.has(名)) 表.set(名, new Set())
        表.get(名).add(f)
      }
    }
  }
  return 表
}

/** 会改版式的属性：这些一改，样子就变了。 */
const 版式 = /(^|[;{\s])(height|min-height|max-height|resize|display|flex|flex-direction|grid-template|align-items|position)\s*:/

test('共用的类名不许有第二条改版式的规则（撞名 = 后写的赢）', () => {
  const 规则们 = 顶层规则(干净(样式文))
  const 表 = 用在哪儿()
  const 撞 = []
  for (const [名, 文件们] of 表) {
    if (文件们.size < 2) continue // 只一个组件用，随它改
    const 命中 = 规则们.filter(([头]) => 头.split(',').some((一) => 一.trim() === '.' + 名))
    if (命中.length < 2) continue
    for (const [头, 体] of 命中) {
      if (版式.test(体)) 撞.push(名 + '（' + [...文件们].join(' + ') + '）← ' + 头.slice(0, 60))
    }
  }
  assert.deepEqual(撞, [], '这些类被多个组件共用，却又各自改版式，早晚撞车：\n' + 撞.join('\n'))
})

test('设置页的输入框不许被撑高（.sinput 不能带高度）', () => {
  const 段 = 样式文.slice(样式文.indexOf('.sinput {'))
  const 块 = 段.slice(0, 段.indexOf('}'))
  assert.ok(!块.includes('min-height'), '.sinput 带了 min-height，设置页输入框会被撑成大方块')
  assert.ok(!/\bheight\s*:/.test(块), '.sinput 带了固定高度，设置页输入框会被撑成大方块')
})

test('提示词页的长文本框有自己的类名，且样式里有定义', () => {
  const 提示词 = readFileSync(join(界面根, '页面-提示词.jsx'), 'utf8')
  assert.ok(提示词.includes('className="stextarea"'), '提示词页的长文本框该用 .stextarea，别再抢 .sinput')
  assert.ok(!/className="sinput"[\s\S]{0,80}<\/textarea>/.test(提示词), 'textarea 不该用 .sinput')
  assert.ok(/\.stextarea\s*\{/.test(样式文), '样式里没有 .stextarea 的定义')
})

test('新页面的类名必须带前缀（agt- / prj- / skl- / dleg-），不许裸用通用名', () => {
  // 为什么：共用类名不许各自改版式（上面那条测试），但更好的做法是从根上避免共用。
  // 这几页是 2026-12-24 新加的，类名都带前缀——守住这个规矩，以后加页照着做。
  //
  // 例外：公共布局类（page / sinner / spage / pagetitle / sdesc / sblock / shead /
  // linkbtn / empty / shint / srow / sp / sdesc 等）是所有页面都在用的骨架，
  // 新页复用它们是对的——它们在旧页里已经定型，不带版式改动。
  // 禁的是「新页自己新造的通用名」（比如自己写个 className="card"）。
  const 带前缀 = /^(agt|prj|skl|dleg)-/
  const 公共类 = new Set([
    'page', 'spage', 'sinner', 'pagetitle', 'sdesc', 'sblock', 'shead', 'shead-t',
    'shead-n', 'srow', 'sp', 'linkbtn', 'empty', 'shint', 'ok', 'err', 'warn', 'bad',
    'stextarea', 'sinput', 'arch', 'nav', 'sect', 'navitem', 'grow', 'n', 'num', 'ico',
  ])
  const 新页们 = ['页面-子智能体.jsx', '页面-项目.jsx', '页面-技能.jsx']
  for (const 页 of 新页们) {
    const 源 = readFileSync(join(界面根, 页), 'utf8')
    // 两种写法都要收：
    //   className="agt-card"          —— 静态
    //   className={'sdesc' + ' err'}   —— 拼接（页面里两种都有）
    for (const m of 源.matchAll(/className=\{?\s*["']([^"']+)["']/g)) {
      for (const c of m[1].split(/\s+/)) {
        const 名 = c.replace(/\{.*$/, '').trim()
        if (名 === '') continue
        if (公共类.has(名)) continue
        assert.ok(带前缀.test(名), 页 + ' 里的类名「' + 名 + '」没带前缀（agt-/prj-/skl-/dleg-），也没在公共类白名单里')
      }
    }
  }
})

test('新样式文件里的类名不许在 styles.css 里也有同名定义（撞名 = 后写的赢）', () => {
  // 为什么要单独查：新样式文件按文件名排在 styles.css 后面，后写的赢。
  // 新文件里的 .agt-x 如果 styles.css 里已经有个 .agt-x，两边都能改版式 = 迟早出事。
  const 旧 = 干净(readFileSync(join(界面根, 'styles.css'), 'utf8'))
  const 旧规则 = 顶层规则(旧).map(([头]) => 头)
  const 旧类 = new Set()
  for (const 头 of 旧规则) {
    for (const 一 of 头.split(',')) {
      const m = 一.trim().match(/^\.([A-Za-z0-9_-]+)$/)
      if (m) 旧类.add(m[1])
    }
  }
  const 撞 = []
  for (const 名 of 样式们) {
    if (名 === 'styles.css') continue
    const 文 = 干净(readFileSync(join(界面根, 名), 'utf8'))
    for (const [头] of 顶层规则(文)) {
      for (const 一 of 头.split(',')) {
        const m = 一.trim().match(/^\.([A-Za-z0-9_-]+)$/)
        if (m && 旧类.has(m[1])) 撞.push(名 + ' 里的 .' + m[1] + ' 在 styles.css 里也有')
      }
    }
  }
  assert.deepEqual(撞, [], '新样式文件跟 styles.css 撞名了：\n' + 撞.join('\n'))
})
