// 目标卡（2026-12-24）：主脑定目标时，长在对话流里的一条能打勾的进度轨。
//
// 钉住四件事：卡画出来了、步骤数对、做完的 ✓ / 在跑的 ● / 没做成的 ✗ / 没轮到的 ○ 各是各的、
// 底部汇总写对了。历史那条路喂的是已经投影好的 parts（历史投影的账本还原由
// 程序/测试/目标.test.mjs 钉），这里钉的是「界面真的接上了」——算对了但没接到卡上测不出来。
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

const 目标卡 = {
  type: 'goal',
  事件们: [
    { 段: '开', 目标: '把长命的流改得能看', 验收标准: '刷新页面后过程还在，且能逐条打勾', 步骤们: ['修工具卡合并', '修共执行秒数', '接上 agent 事件', '做目标卡'] },
    { 段: '步', 序: 1, 步: '修工具卡合并', 状态: '开始' },
    { 段: '步', 序: 1, 步: '修工具卡合并', 状态: '完成', 摘要: '第 1 步：改完了，测试全过' },
    { 段: '步', 序: 2, 步: '修共执行秒数', 状态: '开始' },
    { 段: '步', 序: 3, 步: '接上 agent 事件', 状态: '开始' },
    { 段: '步', 序: 3, 步: '接上 agent 事件', 状态: '没做成', 摘要: '第 3 步：验收员否决了' },
  ],
}

窗.fetch = async (u) => {
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [
    { role: 'user', parts: [{ type: 'text', text: '把流改得能看' }] },
    { role: 'assistant', parts: [目标卡, { type: 'text', text: '干到一半' }] },
  ] }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验目标') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await new Promise((r) => setTimeout(r, 600))

const 失败们 = []
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')

const 卡 = 窗.document.querySelector('.gl')
查(失败们, 卡 !== null, '目标卡画出来了')
查(失败们, (卡?.querySelector('.gl-title')?.textContent ?? '').includes('把长命的流改得能看'), '标题写的是目标')
查(失败们, (卡?.querySelector('.gl-accept')?.textContent ?? '').includes('刷新页面后过程还在'), '验收标准写出来了')

const 行们 = [...(卡?.querySelectorAll('.gl-row') ?? [])]
查(失败们, 行们.length === 4, '四条步骤都画出来了（实际 ' + 行们.length + ' 条）')
查(失败们, 行们[0]?.classList.contains('done') && (行们[0]?.textContent ?? '').includes('✓'), '做完的那步打了勾')
查(失败们, (行们[0]?.textContent ?? '').includes('改完了'), '做完的那步带上了摘要')
查(失败们, 行们[1]?.classList.contains('run') && (行们[1]?.textContent ?? '').includes('●'), '正在跑的那步标了实心点')
查(失败们, 行们[2]?.classList.contains('bad') && (行们[2]?.textContent ?? '').includes('✗'), '没做成的那步标了叉，不是勾')
查(失败们, !行们[3]?.classList.contains('done') && !行们[3]?.classList.contains('run') && !行们[3]?.classList.contains('bad'), '没轮到的那步没有状态色')
查(失败们, (行们[3]?.textContent ?? '').includes('○'), '没轮到的那步是空心圈')

const 脚 = 卡?.querySelector('.gl-foot')
查(失败们, (脚?.textContent ?? '').includes('做完 1'), '底部汇总写了做完几件')
查(失败们, (脚?.textContent ?? '').includes('没做成 1'), '底部汇总写了没做成几件')
查(失败们, (脚?.textContent ?? '').includes('共 4 步'), '底部汇总写了共几步')

收尾(失败们)
