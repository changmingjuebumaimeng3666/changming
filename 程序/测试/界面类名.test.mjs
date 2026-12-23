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
import { join } from 'node:path'

const 界面根 = 'E:/长命/小宿主/界面/src'
const 样式文 = readFileSync(join(界面根, 'styles.css'), 'utf8')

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
