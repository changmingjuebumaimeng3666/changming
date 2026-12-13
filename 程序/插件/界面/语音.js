// 界面插件 · 语音（2026-12-03）
// 一个文件装下前端这半：切句、合成、排队播放、消息上的小喇叭。
// 它不 import 任何主程序模块，只用壳给的 SDK（React、挂槽位、注册服务）。
//
// 2026-12-11 修：批量清理空 catch 时，这里被自动插入了服务端的 静默 导入——
// 这个文件是在浏览器里跑的，那个导入直接让插件加载失败，小喇叭整块消失。
// 浏览器里就用自己的小出口，只留控制台一句。

/** 界面插件的静默出口：不能引主程序，只往控制台留一句。 */
function 静默(e, 位置) {
  try { console.warn('[语音] ' + String(位置 ?? '') + '：' + String(e?.message ?? e)) } catch { /* 记日志本身不能再抛 */ }
}

const R = window.__UI__?.React
const 挂 = window.__UI__?.挂
const 注册服务 = window.__UI__?.注册服务
const 卸服务 = window.__UI__?.卸服务
const { useState } = window.__UI__ ?? {}

let 当前播放 = null
const 念表 = []
const 最近念过 = []
let 在念 = false
let 报语音错 = () => {}
let 连败 = 0
let 语音冷却到 = 0
const 单句上限 = 320

function 停播放() {
  try { 当前播放?.pause?.() } catch (e) { 静默(e, '语音') }
  当前播放 = null
}

function 去代码(文) {
  return String(文 ?? '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]*`/g, '')
    .replace(/\*\*/g, '')
    .trim()
}

function 切句(文) {
  const 出 = []
  let 起 = 0
  const 断点 = '。！？!?\n'
  const 再断 = '，,、；;：: '
  const 收 = (s, 到) => {
    const 净 = s.trim()
    if (净 === '') return
    if (净.length <= 单句上限) { 出.push({ 文: 净, 到 }); return }
    let 剩 = 净
    while (剩.length > 单句上限) {
      let 切在 = -1
      for (let k = 单句上限 - 1; k > 单句上限 / 2; k -= 1) {
        if (再断.indexOf(剩[k]) >= 0) { 切在 = k; break }
      }
      if (切在 < 0) 切在 = 单句上限
      出.push({ 文: 剩.slice(0, 切在 + 1).trim(), 到 })
      剩 = 剩.slice(切在 + 1)
    }
    if (剩.trim() !== '') 出.push({ 文: 剩.trim(), 到 })
  }
  for (let i = 0; i < 文.length; i += 1) {
    if (断点.indexOf(文[i]) >= 0) { 收(文.slice(起, i + 1), i + 1); 起 = i + 1 }
  }
  // 短句并到下一句；末尾半句不并（并了下一批会重念）
  const 合并 = []
  const 位置们 = []
  let 攒 = ''
  for (const 句 of 出) {
    攒 += 句.文
    if (攒.length >= 10) { 合并.push(攒); 位置们.push(句.到); 攒 = '' }
  }
  if (攒 !== '') {
    if (合并.length > 0) { 合并[合并.length - 1] += 攒; 位置们[位置们.length - 1] = 出[出.length - 1].到 }
    else { 合并.push(攒); 位置们.push(出[出.length - 1].到) }
  }
  return { 整句们: 合并, 位置们, 剩下: 文.slice(起) }
}

async function 取音(句) {
  const 文 = 去代码(String(句 ?? '')).trim()
  if (文 === '') return null
  if (Date.now() < 语音冷却到) return null
  const r = await fetch('/speak', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ 文本: 文.slice(0, 2000) }),
  })
  if (!r.ok) {
    连败 += 1
    if (连败 >= 3) { 语音冷却到 = Date.now() + 60000; 连败 = 0; 报语音错('语音连败三次，停一分钟再试') }
    return null
  }
  连败 = 0
  return await r.blob()
}

async function 播一段(音, 字数 = 0) {
  if (音 === null) return
  const 地址 = URL.createObjectURL(音)
  const 播 = new Audio(地址)
  当前播放 = 播
  await new Promise((完) => {
    let 完过 = false
    const 收 = () => {
      if (完过) return
      完过 = true
      try { URL.revokeObjectURL(地址) } catch (e) { 静默(e, '语音') }
      完()
    }
    播.onended = 收
    播.onerror = 收
    const 估毫秒 = Math.max(8000, Math.round(字数 * 260) + 5000)
    const 上限 = 播.duration && 播.duration > 0 ? Math.round(播.duration * 1000) + 4000 : 估毫秒
    setTimeout(收, 上限)
    播.play().catch(收)
  })
}

async function 跑念表() {
  if (在念) return
  在念 = true
  try {
    while (念表.length > 0) {
      const 条 = 念表.shift()
      const 音 = await 条.音
      await 播一段(音, String(条.句 ?? '').length)
    }
  } finally {
    在念 = false
  }
}

function 排队念(句) {
  let 净 = 去代码(String(句 ?? ''))
  净 = 净.replace(/^[。，、；：！？…\s]+/, '').replace(/\s+/g, ' ').trim()
  if (净 === '') return
  if (/^[。，、；：！？…]+$/.test(净)) return
  // 同一句连着来两次就不念（2026-12-06）：流式那边偏移算飘时会重复喂同一段，末尾听起来就是念两遍。
  if (最近念过[最近念过.length - 1] === 净) return
  最近念过.push(净)
  if (最近念过.length > 6) 最近念过.shift()
  念表.push({ 句: 净, 音: 取音(净) })
  跑念表()
}

function 探针() {
  return 最近念过.slice(-3).map((x, i) => (i + 1) + '.' + String(x).slice(0, 18)).join(' ｜ ')
}

async function 等念完() {
  while (念表.length > 0 || 在念) await new Promise((r) => setTimeout(r, 120))
}

function 念出来(文本, 设态) {
  return async () => {
    const { 整句们, 剩下 } = 切句(String(文本 ?? ''))
    const 全部 = 剩下.trim() === '' ? 整句们 : [...整句们, 剩下.trim()]
    if (全部.length === 0) return
    设态?.('转')
    for (const 句 of 全部) 排队念(句)
    try { await 等念完() } finally { 设态?.('') }
  }
}

/** 消息上的小喇叭（挂在「消息尾部」槽位） */
function 喇叭({ 条 }) {
  const [态, 设态] = useState('')
  const 文本 = (条?.parts ?? []).filter((p) => p.type === 'text').map((p) => p.text).join('')
  if (String(文本 ?? '').trim() === '') return null
  return R.createElement(
    'button',
    {
      className: 'speakbtn' + (态 !== '' ? ' on' : ''),
      title: '念出来',
      onClick: 念出来(文本, 设态),
    },
    态 === '转' ? '…' : 态 === '响' ? '◼' : '🔊'
  )
}

export function 装(sdk) {
  if (R === undefined || 挂 === undefined) throw new Error('SDK 没准备好')
  报语音错 = () => {}
  // 状态给右栏看（2026-12-13）：右栏有一行「朗读」，得知道现在是在念还是闲着。
  // 这个插件跑在 Electron 的渲染进程里，宿主够不着，所以挂到 window 上。
  window.__念状态 = () => ({ 在念, 队列: 念表.length })
  const 卸1 = 注册服务?.('念', { 切句, 排队念, 停播放, 设报语音错: (f) => { 报语音错 = f }, 探针 })
  const 卸2 = 挂('消息头', 喇叭)
  return () => {
    try { 卸1?.() } catch (e) { 静默(e, '语音') }
    try { 卸2?.() } catch (e) { 静默(e, '语音') }
    try { 卸服务?.('念') } catch (e) { 静默(e, '语音') }
    try { delete window.__念状态 } catch (e) { /* 卸了就算了 */ }
  }
}
