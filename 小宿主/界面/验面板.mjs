// 三张面板页（2026-12-24）：子智能体 / 项目 / 技能。
//
// 这一轮钉的是「壳」：三页共用页壳（页壳.jsx），所以下面几件事得同时成立——
//   数据没到时出骨架，不是白屏；
//   「重取」按钮真的接上了（以前三页都解构了 重取 却一次没用，
//   长命新建的角色、写的技能、推进的项目，页签一直开着就看不到）；
//   施工记录读失败要说读失败，不能拿一个空数组冒充「这个角色还没接过活」
//   （2026-12-24 修的洞：读挂了看着像它一次活都没接过，把人带偏）。
//
// 三页的数据契约由 程序/测试/paneldata.test.mjs 钉，这里钉的是「界面真的接上了」。
import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 查, 收尾, 查新鲜 } from './验公共.mjs'
import { 静默 } from '../../程序/核心/日志.js'

const 这里 = dirname(fileURLToPath(import.meta.url))
const html = readFileSync(join(这里, '..', 'public', 'index.html'), 'utf8')
const 家 = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://127.0.0.1:8123/' })
const 窗 = 家.window
窗.requestAnimationFrame = (f) => setTimeout(f, 0)
窗.TextDecoder = TextDecoder

// 计数：看看「重取」是不是真的又去取了一次（不是摆设）
const 取过几次 = { '/agents': 0, '/projects': 0, '/skills': 0, '/agent/log': 0 }
let 角色表坏 = false
let 施工表坏 = false

const 角色们 = [
  { 名: '前端', 状态: '启用', 施工记录页数: 2, 工具白名单: ['read_file', 'edit_file'], 允许根: ['E:/长命'], 有角色卡: true, 库根: 'E:/长命/家/记忆/角色型/前端' },
  { 名: '后端', 状态: '冻结', 施工记录页数: 0, 工具白名单: [], 允许根: [], 有角色卡: true, 库根: 'E:/长命/家/记忆/角色型/后端' },
]
const 项目们 = [
  { 名: '网站改版', 目标: '把首页换新', 验收: '手机上能看', 状态: '进行中', 下一步: '先做首页', 施工记录页数: 3 },
]
const 技能们 = [
  { 名: '改版规矩', 说明: '改页面先看这里', 核对日: '2026-12-01', 天数: 23, 字: 120 },
  { 名: '老手册', 说明: '很久没人核了', 核对日: '2026-01-01', 天数: 90, 字: 200 },
  { 名: '没日期的', 说明: '作者忘了写核对日', 核对日: '', 天数: null, 字: 80 },
]

窗.fetch = async (u) => {
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['deepseek-flash'], default: 'deepseek-flash' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'deepseek-flash' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [] }) }
  if (a.includes('/counts')) return { ok: true, json: async () => ({ 数: {} }) }
  if (a.includes('/stats')) return { ok: true, json: async () => ({ 判断: 1, 关系史: 1, 时间线: 1, 归档: 1, 表层: 1, 账本: 1 }) }
  if (a.includes('/logs')) return { ok: true, json: async () => ({ 行们: [] }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  if (a.includes('/agents')) {
    取过几次['/agents'] += 1
    if (角色表坏) return { ok: false, status: 500, json: async () => ({ ok: false, 错误: '角色库读不出来' }) }
    return { ok: true, json: async () => ({ ok: true, 角色们 }) }
  }
  if (a.includes('/agent/log')) {
    取过几次['/agent/log'] += 1
    if (施工表坏) return { ok: true, json: async () => ({ ok: false, 错误: '施工记录盘读不出来' }) }
    return { ok: true, json: async () => ({ ok: true, 名: '前端', 记录们: [{ 文件: '20260101-1200-干活.md', 名: '20260101-1200-干活.md', 内容: '## 干活\n\n### 结果\n原样这句话。\n' }] }) }
  }
  if (a.includes('/projects')) {
    取过几次['/projects'] += 1
    return { ok: true, json: async () => ({ ok: true, 项目们 }) }
  }
  if (a.includes('/skills')) {
    取过几次['/skills'] += 1
    return { ok: true, json: async () => ({ ok: true, 技能们 }) }
  }
  if (a.includes('/skill')) return { ok: true, json: async () => ({ ok: true, 名: '改版规矩', 文本: '# 改版规矩\n正文。\n', 核对日: '2026-12-01', 天数: 23, 提醒: '23 天前核对过。' }) }
  return { ok: true, json: async () => ({}) }
}

for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验面板') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await new Promise((r) => setTimeout(r, 700))

const 失败们 = []
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')

const 文档 = 窗.document
const 文本 = () => 文档.body.textContent ?? ''

const 点页签 = async (名) => {
  const b = [...文档.querySelectorAll('button.navitem')].find((x) => (x.textContent ?? '').includes(名))
  if (!b) { console.log('✗ 找不到页签：' + 名); return false }
  b.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
  await new Promise((r) => setTimeout(r, 400))
  return true
}
const 点按钮 = async (找, 在 = null) => {
  const 根 = 在 ?? 文档
  const b = [...根.querySelectorAll('button')].find((x) => (x.textContent ?? '').includes(找))
  if (!b) { console.log('✗ 找不到按钮：' + 找); return false }
  b.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
  await new Promise((r) => setTimeout(r, 350))
  return true
}
const 找按钮 = (找, 在 = null) => {
  const 根 = 在 ?? 文档
  return [...根.querySelectorAll('button')].find((x) => (x.textContent ?? '').includes(找))
}

// ── 子智能体页 ────────────────────────────────────────────────
查(失败们, await 点页签('子智能体'), '找得到「子智能体」页签')
查(失败们, 文本().includes('子智能体'), '子智能体页标题出来了')
查(失败们, 文本().includes('角色型是长期下属'), '页说明出来了')

const 角卡们 = [...文档.querySelectorAll('.agt-card')]
查(失败们, 角卡们.length === 2, '两个角色都画出来了（实际 ' + 角卡们.length + ' 张）')
查(失败们, (角卡们[0]?.textContent ?? '').includes('前端'), '角色名写出来了')
查(失败们, 角卡们.length > 0 && 角卡们[0]?.querySelector('.agt-state.on') !== null, '启用的那个标了 on')
查(失败们, 角卡们.length > 1 && 角卡们[1]?.querySelector('.agt-state.off') !== null, '冻结的那个标了 off')
查(失败们, (角卡们[0]?.textContent ?? '').includes('白名单 2 个'), '白名单数写出来了')
查(失败们, (角卡们[0]?.textContent ?? '').includes('允许根 1 个'), '允许根数写出来了')
查(失败们, (角卡们[0]?.textContent ?? '').includes('施工记录 2 页'), '施工记录页数写出来了')
查(失败们, 文档.querySelector('.agt-card') !== null, '页壳把页面内容画出来了（壳不能把 children 吃掉）')

// 「重取」按钮在（页壳给的）
查(失败们, 找按钮('重取') !== undefined, '页壳给了「重取」按钮')
查(失败们, (找按钮('重取')?.textContent ?? '').trim() === '重取', '重取按钮上写的是「重取」')

// 看施工记录：读得到就画出来
查(失败们, await 点按钮('看施工记录'), '点得着「看施工记录」')
const 记们 = [...文档.querySelectorAll('.agt-logitem')]
查(失败们, 记们.length === 1, '施工记录画出来了（实际 ' + 记们.length + ' 条）')
查(失败们, (记们[0]?.textContent ?? '').includes('干活'), '施工记录写的是文件名')
查(失败们, (记们[0]?.textContent ?? '').includes('原样这句话'), '施工记录全文在卡里')

// 施工记录读失败：要说读失败，不能冒充「还没接过活」
查(失败们, await 点按钮('收起施工记录'), '能收起施工记录')
施工表坏 = true
查(失败们, await 点按钮('看施工记录'), '能再点开施工记录')
查(失败们, 文本().includes('读不到施工记录：施工记录盘读不出来'), '施工记录读失败写出了原因（实际页面里有：' + (文本().includes('读不到施工记录') ? '有' : '没有') + '）')
查(失败们, !文本().includes('这个角色还没接过活'), '读失败没有冒充「这个角色还没接过活」')
施工表坏 = false

// 重取：真去取了一次（不是摆设）
const 取前 = 取过几次['/agents']
查(失败们, await 点按钮('重取'), '点得着「重取」')
查(失败们, 取过几次['/agents'] > 取前, '点「重取」真的又取了一次 /agents（' + 取前 + ' → ' + 取过几次['/agents'] + '）')

// 角色列表读挂了：页面上说读不到
角色表坏 = true
查(失败们, await 点按钮('重取'), '读挂时点「重取」不炸')
查(失败们, 文本().includes('读不到角色列表'), '角色列表读挂了，页面上说了（实际：' + (文本().includes('读不到角色列表') ? '有' : '没有') + '）')
角色表坏 = false

// ── 项目页 ───────────────────────────────────────────────────
查(失败们, await 点页签('项目'), '找得到「项目」页签')
查(失败们, 文本().includes('一个项目 = 主脑手里一件要跨很多轮的活'), '项目页说明出来了')
const 项卡 = 文档.querySelector('.prj-card')
查(失败们, 项卡 !== null, '项目卡画出来了')
查(失败们, (项卡?.textContent ?? '').includes('网站改版'), '项目名写出来了')
查(失败们, (项卡?.textContent ?? '').includes('把首页换新'), '目标写出来了')
查(失败们, (项卡?.textContent ?? '').includes('手机上能看'), '验收写出来了')
查(失败们, (项卡?.textContent ?? '').includes('进行中'), '状态写出来了')
查(失败们, (项卡?.textContent ?? '').includes('先做首页'), '下一步写出来了')
查(失败们, (项卡?.querySelectorAll('.prj-line')?.length ?? 0) === 4, '四行都在（实际 ' + (项卡?.querySelectorAll('.prj-line')?.length ?? 0) + ' 行）')

// 改状态/下一步：这页不直接改盘，改法是把话摆出来给长命
查(失败们, await 点按钮('改状态 / 下一步'), '点得着「改状态 / 下一步」')
查(失败们, (项卡?.querySelectorAll('.prj-input')?.length ?? 0) === 2, '两个输入框出来了')
查(失败们, await 点按钮('照这句话改'), '点得着「照这句话改」')
查(失败们, 文本().includes('update_project'), '改法指向长命的 update_project，不是前端直接写盘')
查(失败们, 文本().includes('网站改版'), '那句话里带着项目名')

// ── 技能页 ───────────────────────────────────────────────────
查(失败们, await 点页签('技能'), '找得到「技能」页签')
查(失败们, 文本().includes('书架上每份是一本手册'), '技能页说明出来了')
const 技卡们 = [...文档.querySelectorAll('.skl-card')]
查(失败们, 技卡们.length === 3, '三份技能都画出来了（实际 ' + 技卡们.length + ' 张）')
查(失败们, (技卡们[0]?.textContent ?? '').includes('改版规矩'), '技能名写出来了')
查(失败们, (技卡们[0]?.textContent ?? '').includes('23 天前核对'), '写了多少天没核对')
查(失败们, 技卡们[1]?.classList.contains('stale') === true, '超 30 天没核对的标了 stale')
查(失败们, (技卡们[1]?.textContent ?? '').includes('90 天没核对'), '过期那篇写了 90 天')
查(失败们, (技卡们[2]?.textContent ?? '').includes('没写核对日期'), '没写核对日的单说一句，不假装是 0 天')
// 「这一页只读」那句在空书架的提示里，只有书架空的时候才出现在页面上；
// 所以这里查源码（跟 命令可见性.test.mjs 一个路子）：文案不许改回「写技能要它点头」。
查(失败们, readFileSync(join(这里, 'src', '页面-技能.jsx'), 'utf8').includes('这一页只读——写不进也改不了'), '技能页源码写明了这一页只读')

查(失败们, await 点按钮('读全文'), '点得着「读全文」')
查(失败们, (文档.querySelector('.skl-text')?.textContent ?? '').includes('正文'), '技能全文读出来了')
查(失败们, 文档.querySelector('.skl-remind') !== null, '核对提醒也带出来了')

收尾(失败们)
