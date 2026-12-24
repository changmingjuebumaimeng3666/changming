// 派活在流里有进度（2026-12-24）：子代理在干什么，委派卡上看得见。
//
// 钉住四件事：
//   一、委派卡里真的画出了步骤和子代理的工具；
//   二、子代理的工具事件不会在主流里多画一张卡（带 源 的一律拦下）；
//   三、子代理的正文不漏到页面上（正文只回摘要，是子代理的设计本意）；
//   四、派活的状态（开始 → 收工）跟着卡走。
import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 查, 收尾, 查新鲜 } from './验公共.mjs'

const 这里 = dirname(fileURLToPath(import.meta.url))
const html = readFileSync(join(这里, '..', 'public', 'index.html'), 'utf8')

const 家 = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://127.0.0.1:8123/' })
const 窗 = 家.window
窗.requestAnimationFrame = (f) => setTimeout(f, 0)
窗.TextDecoder = TextDecoder

// 主脑那次 spawn_task 调用的编号。父循环的进度包装会把所有事件的 id 都覆盖成它，
// 子代理自己的编号另存在 子id 里。
const 主id = 'call_parent'

/** 造一段 SSE 流：主脑派活 → 子代理的过程 → 收工。 */
function 造流() {
  const 段们 = [
    { kind: 'text', delta: '我派个人去查。' },
    // 主脑的工具卡
    { kind: 'tool', id: 主id, 名: 'spawn_task', 参: '{"task":"查一下日志里报了什么错"}' },
    // 派活生命周期（后端早就在推）
    { kind: 'agent', id: 主id, 类型: '蜂群', 名: '子代理', 状态: '开始', 任务: '查一下日志里报了什么错' },
    // 子代理拆的计划
    { kind: '目标步', id: 主id, 源: '蜂群', 谁: '子代理', 阶段: '计划', 步骤们: ['读日志', '找原因'] },
    { kind: '目标步', id: 主id, 源: '蜂群', 谁: '子代理', 阶段: '开始', 序: 1, 步: '读日志' },
    // 子代理的工具：id 已被父循环覆盖成主id，自己的编号在 子id
    { kind: 'tool', id: 主id, 源: '蜂群', 谁: '子代理', 子id: 'sub_1', 名: 'read_file', 参: '{"path":"a.log"}' },
    { kind: 'tool结果', id: 主id, 源: '蜂群', 谁: '子代理', 子id: 'sub_1', 出: '日志内容', 失败: false },
    { kind: '目标步', id: 主id, 源: '蜂群', 谁: '子代理', 阶段: '完成', 序: 1, 步: '读日志', 摘要: '第 1 步：日志读完了' },
    { kind: '目标步', id: 主id, 源: '蜂群', 谁: '子代理', 阶段: '开始', 序: 2, 步: '找原因' },
    // 子代理的正文：真机上 转发子事件 根本不会推它；这里硬塞一条，
    // 钉住「就算漏过来了，界面也不许把它画出去」。
    { kind: 'text', id: 主id, 源: '蜂群', 谁: '子代理', delta: '子代理的正文不该漏到页面上' },
    { kind: 'agent', id: 主id, 类型: '蜂群', 名: '子代理', 状态: '收工', 结果: '查完了：是磁盘满了' },
    { kind: 'tool结果', id: 主id, 名: 'spawn_task', 出: '查完了：是磁盘满了', 失败: false },
    { kind: 'text', delta: '查完了，是磁盘满了。' },
  ]
  const 文 = 段们.map((o) => 'data: ' + JSON.stringify(o) + '\n\n').join('') + 'data: [DONE]\n\n'
  const 字节 = new TextEncoder().encode(文)
  let 发过 = false
  return {
    ok: true,
    body: {
      getReader() {
        return {
          async read() {
            if (发过) return { done: true, value: undefined }
            发过 = true
            return { done: false, value: 字节 }
          },
        }
      },
    },
  }
}

窗.fetch = async (u) => {
  const 地址 = String(u)
  if (地址.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (地址.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (地址.includes('/history')) return { ok: true, json: async () => ({ messages: [] }) }
  if (地址.includes('/chat')) return 造流()
  if (地址.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  return { ok: true, json: async () => ({}) }
}

for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  try { 窗.eval(段[1]) } catch (e) { console.log('内联脚本挂了：' + e.message) }
}
try { 窗.eval(readFileSync(join(这里, '..', 'public', 'bundle.js'), 'utf8')) } catch (e) {
  console.log('bundle 抛错：' + (e?.message ?? e)); process.exit(1)
}
await new Promise((r) => setTimeout(r, 500))

const 文档 = 窗.document
const 框 = 文档.querySelector('textarea')
const 按钮 = 文档.querySelector('.sendbtn')
if (!框 || !按钮) { console.log('✗ 找不到输入框或按钮'); process.exit(1) }

const 设值 = Object.getOwnPropertyDescriptor(窗.HTMLTextAreaElement.prototype, 'value').set
设值.call(框, '帮我查下日志')
框.dispatchEvent(new 窗.Event('input', { bubbles: true }))
await new Promise((r) => setTimeout(r, 100))
按钮.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await new Promise((r) => setTimeout(r, 900))

const 失败们 = []
查(失败们, 查新鲜(join(这里, 'src'), join(这里, '..', 'public', 'bundle.js')).新鲜, '产物比源码新（改了源码要先打包）')

const 卡 = 文档.querySelector('details.dleg')
查(失败们, 卡 !== null, '委派卡画出来了')

// 一、过程区
const 过程区 = 卡?.querySelector('.dleg-proc')
查(失败们, 过程区 !== null, '委派卡里有「过程」这一块')
const 行们 = [...(过程区?.querySelectorAll('.dleg-prow') ?? [])]
查(失败们, 行们.length === 3, '两行步骤 + 一行子代理工具（实际 ' + 行们.length + ' 行）')
const 步们 = 行们.filter((r) => !r.classList.contains('tool'))
查(失败们, 步们.length === 2, '两条步骤画出来了')
查(失败们, (步们[0]?.textContent ?? '').includes('读日志'), '第一条步骤写的是「读日志」')
查(失败们, (步们[0]?.textContent ?? '').includes('✓'), '完成的步骤打勾了')
查(失败们, (步们[0]?.textContent ?? '').includes('日志读完了'), '完成的那步带上了摘要')
查(失败们, (步们[1]?.textContent ?? '').includes('找原因'), '第二条步骤写的是「找原因」')
查(失败们, (步们[1]?.textContent ?? '').includes('●'), '正在跑的那步标了实心点')
const 工行 = 行们.find((r) => r.classList.contains('tool'))
查(失败们, 工行 !== undefined, '子代理的工具单独一行')
查(失败们, (工行?.textContent ?? '').includes('read_file'), '子代理用的工具名写出来了')
查(失败们, (工行?.textContent ?? '').includes('✓'), '子代理那个工具跑完了')

// 二、子代理的工具不在主流多画卡
查(失败们, 文档.querySelectorAll('details.tool2').length === 0, '子代理的工具没在主流里多画一张卡（实际 ' + 文档.querySelectorAll('details.tool2').length + ' 张）')
查(失败们, 文档.querySelectorAll('details.dleg').length === 1, '只有一张委派卡')

// 三、子代理的正文不漏
const 全文 = 文档.body.textContent ?? ''
查(失败们, 全文.includes('子代理的正文不该漏到页面上') === false, '子代理的正文没漏到页面上')

// 四、回报和派活状态
查(失败们, (卡?.textContent ?? '').includes('查一下日志里报了什么错'), '卡的「派的活」写对了')
查(失败们, (卡?.textContent ?? '').includes('是磁盘满了'), '回报写出来了')

收尾(失败们)
