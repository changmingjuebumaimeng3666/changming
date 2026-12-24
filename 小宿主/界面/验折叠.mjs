// 折叠三档（2026-12-24）：一行摘要 → 前 15 行 → 全量
//
// 为什么要这条：用户 complained 的是「工具卡片很长很长，但不会收起来」。
// 病根不是默认没收（默认早就是收着的），是点开之后直接全量铺开，
// 中间没有「前 15 行」这一档。node 测试钉住了分档算账（程序/测试/折叠.test.mjs），
// 这条钉住的是「界面真的接上了」——算对了但没接到卡上，光看算账测不出来。
//
// 依据（2026-12-24 调研）：Gemini CLI packages/cli/src/ui/constants.ts:48
// ACTIVE_SHELL_MAX_LINES = 15；Codex CLI codex-rs/tui/src/tool_output.rs:20 PREVIEW_LINES = 3。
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

// 四十行的假结果：够长，才能看出截断有没有生效
const 长 = Array.from({ length: 40 }, (_, i) => '第' + (i + 1) + '行').join('\n')
窗.fetch = async (u) => {
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [
    { role: 'user', parts: [{ type: 'text', text: '读一下' }] },
    { role: 'assistant', parts: [
      { type: 'tool', 名: 'read_file', 参: '{"path":"a.txt"}', 出: 长, 态: '好', 失败: false },
      { type: 'tool', 名: 'boom', 参: '{}', 出: '炸了', 态: '错', 失败: true },
      { type: 'think', text: 长 },
    ] },
  ] }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验折叠') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await new Promise((r) => setTimeout(r, 600))

const 失败们 = []
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')

const 卡们 = [...窗.document.querySelectorAll('details.tool2')]
查(失败们, 卡们.length >= 2, '工具卡画出来了（至少两张）')

const 长卡 = 卡们.find((c) => (c.querySelector('.fl-size')?.textContent || '').includes('40 行'))
查(失败们, 长卡 !== undefined, '摘要行上带了量级（40 行）')
查(失败们, 长卡?.open === false, '工具卡默认收起')

// 展开后的结果区只给 15 行，并且写明还剩多少
const 结果 = 长卡?.querySelectorAll('pre')[1]
const 行数 = (结果?.textContent || '').split('\n').length
查(失败们, 行数 === 15, '展开后只给前 15 行（实际 ' + 行数 + ' 行）')
const 按钮 = 长卡?.querySelector('.fl-more')
查(失败们, 按钮 !== null, '有「看全量」的门')
查(失败们, (按钮?.textContent || '').includes('25'), '写明还剩 25 行（实际：' + (按钮?.textContent || '').trim() + '）')

// 失败的卡默认展开：最该看的不能藏起来
const 错卡 = 卡们.find((c) => c.classList.contains('failed'))
查(失败们, 错卡 !== undefined, '失败卡画出来了')
查(失败们, 错卡?.open === true, '失败卡默认展开')

// 「全展开」总开关在消息头上
const 总开关 = 窗.document.querySelector('.fl-all')
查(失败们, 总开关 !== null, '有「全展开」总开关')

// 「全收起」要真收得回去（2026-12-24）：以前每张卡把「用户点开」回写成手动值，
// 手动值优先级最高——点过一次「全展开」之后，再点「全收起」就再也收不回去了。
const 等一下 = (毫秒) => new Promise((r) => setTimeout(r, 毫秒))
const 卡们现在 = () => [...窗.document.querySelectorAll('details.tool2, details.think2')]
总开关?.click()
await 等一下(200)
查(失败们, 卡们现在().length >= 3 && 卡们现在().every((c) => c.open === true), '全展开：每张卡都开了')
总开关?.click()
await 等一下(200)
查(失败们, 卡们现在().every((c) => c.open === false), '全收起：每张卡都收回去了（失败的卡也收）')

// 手动点一张：单独开 / 关还灵
const 试卡 = 窗.document.querySelector('details.tool2')
试卡?.querySelector('summary')?.click()
await 等一下(200)
查(失败们, 试卡?.open === true, '手动点开一张')
试卡?.querySelector('summary')?.click()
await 等一下(200)
查(失败们, 试卡?.open === false, '再点一次收回去')

收尾(失败们)
