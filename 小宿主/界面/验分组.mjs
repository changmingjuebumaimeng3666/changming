// 过程按工具归组（2026-12-24）：展开后是几条能扫的轨，不是一堵墙。
//
// 钉住四件事：
//   三个同名工具合成一组（不是三张卡）；
//   组头一句人话概括（「读了 3 个文件」）+ 次数；
//   在跑的那组自动展开（命令的实时进展在里面，不展开等于没这功能）；
//   别的工具名不并成一组（中间插了别的就是另一件事）。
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

const 读三个 = [
  { type: 'tool', 名: 'read_file', 参: '{"path":"部件.jsx"}', 出: 'a', 态: '完了', 失败: false },
  { type: 'tool', 名: 'read_file', 参: '{"path":"折叠.js"}', 出: 'b', 态: '完了', 失败: false },
  { type: 'tool', 名: 'read_file', 参: '{"path":"派活.js"}', 出: 'c', 态: '完了', 失败: false },
]
const 一跑着 = { type: 'tool', 名: 'run_command', 参: '{"command":"npm test"}', 出: '', 态: '跑着', 失败: false }
const 一别的 = { type: 'tool', 名: 'edit_file', 参: '{"path":"x.js"}', 出: '改了', 态: '完了', 失败: false }

窗.fetch = async (u) => {
  const a = String(u)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return { ok: true, json: async () => ({ messages: [
    { role: 'user', parts: [{ type: 'text', text: '读三个文件' }] },
    { role: 'assistant', parts: [{ type: 'think', text: '先读文件' }, ...读三个] },
    { role: 'user', parts: [{ type: 'text', text: '跑测试' }] },
    { role: 'assistant', parts: [一跑着, 一别的] },
  ] }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验分组') } }
窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8'))
await new Promise((r) => setTimeout(r, 600))

const 失败们 = []
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')

const 文档 = 窗.document
const 折们 = [...文档.querySelectorAll('details.runfold')]
查(失败们, 折们.length === 2, '两条过程各收成一行（实际 ' + 折们.length + ' 行）')

// 第一条：三个 read_file 合成一组
const 组们 = [...(折们[0]?.querySelectorAll('details.pg') ?? [])]
查(失败们, 组们.length === 1, '三个 read_file 合成一组（实际 ' + 组们.length + ' 组）')
查(失败们, (组们[0]?.querySelector('.pg-ti')?.textContent ?? '').includes('读了 3 个文件'), '组头写着「读了 3 个文件」（实际：' + (组们[0]?.querySelector('.pg-ti')?.textContent ?? '') + '）')
查(失败们, (组们[0]?.querySelector('.fl-size')?.textContent ?? '').includes('3 次'), '组头写了 3 次')
查(失败们, 组们[0]?.querySelectorAll('details.tool2').length === 3, '组里三张工具卡都在')
查(失败们, (组们[0]?.querySelector('.foldms')?.textContent ?? '').includes('部件.jsx'), '副题写了第一个文件')

// 点开组：能看见里面每张卡
查(失败们, 组们[0]?.open === false, '组默认收着（点开才看每张卡）')
组们[0]?.querySelector('summary')?.click()
await new Promise((r) => setTimeout(r, 200))
查(失败们, 组们[0]?.open === true, '点一下展开')

// 第二条：在跑的那组自动展开
const 组们二 = [...(折们[1]?.querySelectorAll('details.pg') ?? [])]
查(失败们, 组们二.length === 2, '两个不同名的工具各一组，不并（实际 ' + 组们二.length + ' 组）')
查(失败们, 组们二[0]?.classList.contains('run'), '在跑的那组标了 run')
查(失败们, 组们二[0]?.open === true, '在跑的那组自动展开（命令的实时进展在里面）')
查(失败们, 组们二[1]?.open === false, '没在跑的那组还是收着的')

收尾(失败们)