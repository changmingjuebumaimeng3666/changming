// 插件声明的回归测试（2026-12-11）
//
// 测的是「声明和实际一致」：清单里写它要什么能力，代码里就不能悄悄多用一样。
// 为什么要有：self 插件不设防是定好的（记忆、书房这些确实要摸文件），
// 但「不设防」不等于「看不见」。这张表以前全是空的，等于没人看得见。
//
// 这里用的扫描和判定，全部来自 插件/加载.js 本身，不另写一套——
// 两套判断就是两套真相，迟早对不上。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 扫直连, 认能力, 判直连, 装插件们 } from '../插件/加载.js'

const 插件根 = join(dirname(fileURLToPath(import.meta.url)), '..', '插件')

/** 允许出现的能力词，别让它随便长出新词。 */
const 能力词表 = new Set(['文件系统', '子进程', '本机网络', '模型调用'])

function 插件目录们() {
  return readdirSync(插件根).filter((名) => {
    try {
      return statSync(join(插件根, 名)).isDirectory() && existsSync(join(插件根, 名, 'index.js'))
    } catch {
      return false
    }
  })
}

function 读清单(名) {
  try { return JSON.parse(readFileSync(join(插件根, 名, '清单.json'), 'utf8')) } catch { return null }
}

/** 这个插件的代码实际要了什么能力。
 * 扫的是整个插件目录（2026-12-24），跟加载器同一套判断——只扫入口的话，
 * 活儿写在别的文件里的插件就核对不出来。
 */
function 要的能力(名) {
  return 认能力(扫直连(join(插件根, 名)))
}

test('每个插件都有清单，而且是一份对象（不是数组）', () => {
  const 坏 = []
  for (const 名 of 插件目录们()) {
    const 路 = join(插件根, 名, '清单.json')
    if (!existsSync(路)) { 坏.push(名 + '（没有清单）'); continue }
    let j = null
    try { j = JSON.parse(readFileSync(路, 'utf8')) } catch { 坏.push(名 + '（清单不是合法 JSON）'); continue }
    if (Array.isArray(j) || j === null || typeof j !== 'object') 坏.push(名 + '（清单不是对象）')
  }
  assert.deepEqual(坏, [], '这些插件缺清单或清单形状不对：' + 坏.join('、'))
})

test('清单里的来源必须写明（self 或 external）', () => {
  const 没写 = []
  for (const 名 of 插件目录们()) {
    const j = 读清单(名)
    if (j === null) continue
    const 来源 = String(j?.来源 ?? '')
    if (来源 !== 'self' && 来源 !== 'external') 没写.push(名 + '（' + (来源 || '空') + '）')
  }
  assert.deepEqual(没写, [], '来源没写对：' + 没写.join('、'))
})

test('能力只用词表里的词', () => {
  const 怪词 = []
  for (const 名 of 插件目录们()) {
    const j = 读清单(名)
    if (j === null) continue
    for (const 力 of (Array.isArray(j?.能力) ? j.能力 : [])) {
      if (!能力词表.has(String(力))) 怪词.push(名 + '：' + 力)
    }
  }
  assert.deepEqual(怪词, [], '出现了词表外的能力：' + 怪词.join('、'))
})

test('代码里用了什么，清单里就得登记什么（多一样都不行）', () => {
  const 不一致 = []
  for (const 名 of 插件目录们()) {
    const j = 读清单(名)
    if (j === null) continue
    const 声明 = new Set((Array.isArray(j?.能力) ? j.能力 : []).map(String))
    for (const 力 of 要的能力(名)) {
      if (!声明.has(力)) 不一致.push(名 + ' 用了「' + 力 + '」但没登记')
    }
  }
  assert.deepEqual(不一致, [], '声明和代码对不上：' + 不一致.join('；'))
})

test('登记了文件系统的插件，必须写清范围', () => {
  const 缺 = []
  for (const 名 of 插件目录们()) {
    const j = 读清单(名)
    if (j === null) continue
    const 力 = Array.isArray(j?.能力) ? j.能力.map(String) : []
    if (!力.includes('文件系统')) continue
    const 范围 = j?.范围 ?? {}
    const 有 = [...(范围.读 ?? []), ...(范围.写 ?? [])].filter((x) => String(x).trim() !== '')
    if (有.length === 0) 缺.push(名)
  }
  assert.deepEqual(缺, [], '这些插件用了文件系统却没写范围：' + 缺.join('、'))
})

test('插件代码里不许写死盘符（位置要从自己那儿推）', () => {
  // 2026-12-11：换台机器、换个盘，写死的路径就断。这条把「位置」从插件里赶出去。
  const 去注释 = (文) => 文
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/\s\/\/.*$/gm, '')
  const 写死的 = []
  for (const 名 of 插件目录们()) {
    const 码 = 去注释(readFileSync(join(插件根, 名, 'index.js'), 'utf8'))
    const 命中 = 码.match(/(?<![A-Za-z])[A-Za-z]:[\\/]/g) ?? []
    if (命中.length > 0) 写死的.push(名 + '（' + 命中.join('、') + '）')
  }
  assert.deepEqual(写死的, [], '这些插件里写死了盘符路径：' + 写死的.join('；'))
})

test('界面插件（浏览器里跑的）不许引入服务端模块', () => {
  // 2026-12-11 踩过：批量补静默时把服务端的 静默 导进了 插件/界面/语音.js，
  // 那个文件是浏览器执行的，导入一失败，整个语音插件不挂，小喇叭直接消失。
  const 界面插件目录 = join(插件根, '界面')
  if (!existsSync(界面插件目录)) return
  const 犯规 = []
  for (const 名 of readdirSync(界面插件目录)) {
    if (!/\.(js|mjs)$/.test(名)) continue
    const 文 = readFileSync(join(界面插件目录, 名), 'utf8')
    for (const 匹配 of 文.matchAll(/from\s*['"]([^'"]+)['"]/g)) {
      const 源 = 匹配[1]
      if (源.startsWith('node:') || 源.startsWith('../..') || 源.startsWith('../../')) {
        犯规.push(名 + ' → ' + 源)
      }
    }
  }
  assert.deepEqual(犯规, [], '界面插件里出现了服务端导入：' + 犯规.join('；'))
})

test('容器用的子入口只能引 node 内置模块（它是 data: URL 里跑的）', () => {
  // 2026-12-11 踩过：批量补静默时给 子入口.mjs 加了 `../核心/日志.js`，
  // 它是被 base64 塞进容器里跑的（data: URL），相对路径解析不了，容器一启动就失败。
  const 路 = join(插件根, '子入口.mjs')
  if (!existsSync(路)) return
  const 文 = readFileSync(路, 'utf8')
  const 犯规 = []
  for (const 匹配 of 文.matchAll(/from\s*['"]([^'"]+)['"]/g)) {
    const 源 = 匹配[1]
    if (!源.startsWith('node:')) 犯规.push(源)
  }
  assert.deepEqual(犯规, [], '子入口里出现了非内置导入：' + 犯规.join('、'))
})

test('判直连：登记过就放行，没登记就拒，外来一律拒', () => {
  const 直连们 = ['node:fs']
  assert.equal(判直连({ 名: '甲', 来源: 'self', 直连们, 能力们: ['文件系统'] }).挂, true)
  const 甲 = 判直连({ 名: '乙', 来源: 'self', 直连们, 能力们: [] })
  assert.equal(甲.挂, false)
  assert.ok(甲.理由.includes('没登记'))
  const 丙 = 判直连({ 名: '丙', 来源: 'external', 直连们, 能力们: ['文件系统'] })
  assert.equal(丙.挂, false)
  assert.equal(判直连({ 名: '丁', 来源: 'self', 直连们: [], 能力们: [] }).挂, true)
})

test('装插件时把地盘传给插件（落盘表得跟着地盘走）', async () => {
  // 2026-12-24 真机实测发现的：隔离宿主（DSH_WORK_ROOT 指到临时目录）照样读到了真地盘的
  // 后台任务表。病根是加载器压根没把地盘传给插件，插件只能用它模块里写死的相对路径。
  const 目录 = mkdtempSync(join(tmpdir(), '插件地盘-'))
  try {
    mkdirSync(join(目录, '甲'))
    writeFileSync(join(目录, '甲', 'index.js'), "export default { apply(ctx, config) { ctx.收到 = config } }\n", 'utf8')
    writeFileSync(join(目录, '甲', '清单.json'), JSON.stringify({ 名: '甲', 来源: 'self', 能力: [] }), 'utf8')

    const 收到 = []
    const 根 = { plugin: (插件, 配置) => { 收到.push(配置) } }
    await 装插件们(根, 目录, () => {}, { 地盘: 'D:\\临时地盘' })
    assert.equal(收到.length, 1, '插件该挂上')
    assert.equal(收到[0]?.配置?.地盘, 'D:\\临时地盘', '插件得拿到地盘，不然落盘位置钉死在插件目录边上')
  } finally {
    rmSync(目录, { recursive: true, force: true })
  }
})
test('加载器真的会拒：没登记的插件不挂，登记过的照挂', async () => {
  const 目录 = mkdtempSync(join(tmpdir(), '插件声明-'))
  try {
    mkdirSync(join(目录, '甲'))
    writeFileSync(join(目录, '甲', 'index.js'), "import { readFileSync } from 'node:fs'\nexport default { apply() {} }\n", 'utf8')
    writeFileSync(join(目录, '甲', '清单.json'), JSON.stringify({ 名: '甲', 来源: 'self', 能力: ['文件系统'] }), 'utf8')

    mkdirSync(join(目录, '乙'))
    writeFileSync(join(目录, '乙', 'index.js'), "import { readFileSync } from 'node:fs'\nexport default { apply() {} }\n", 'utf8')
    writeFileSync(join(目录, '乙', '清单.json'), JSON.stringify({ 名: '乙', 来源: 'self', 能力: [] }), 'utf8')

    const 挂过 = []
    const 根 = { plugin: (插件) => { 挂过.push(插件) } }
    const 果 = await 装插件们(根, 目录, () => {}, {})
    const 挂上的名们 = 果.装好的.map((x) => x.名)
    assert.deepEqual(挂上的名们, ['甲'], '乙 用了文件系统却没登记，不该挂上')
    assert.equal(挂过.length, 1, '被拒的插件不该进 ctx.plugin')
  } finally {
    rmSync(目录, { recursive: true, force: true })
  }
})
