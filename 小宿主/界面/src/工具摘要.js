// 工具参数压成一句话（2026-12-24 从 部件.jsx 搬出来）
//
// 为什么搬出来：阶段 4 要按工具归组，组头也得有一句人话概括（「读了 3 个文件」），
// 那就得用到同一份 参数摘要。以前它长在 部件.jsx 里——一个 .jsx 文件，
// 纯函数模块 import 它会连 JSX 语法一起拖进来，node --test 直接跑不了。
// 一份实现两处用，别各写一套（两套判断就是两套真相，迟早对不上）。
//
// 工具参数压成一句话（定调稿里是「90 分钟 · 0.9s」那种短摘要）。
// 以前直接摊原始 JSON，一行四五十个字符，扫不下去。
// 这里挑出标量值拼起来，长的截断。
export function 参数摘要(原文) {
  const 参 = String(原文 ?? '').trim()
  if (参 === '') return ''
  let 解 = null
  try { 解 = JSON.parse(参) } catch (e) { /* 不是 JSON，就当普通字符串 */ }
  if (!解 || typeof 解 !== 'object' || Array.isArray(解)) {
    return 参.length > 40 ? 参.slice(0, 40) + '…' : 参
  }
  // 先挑能认出「这是什么」的键：路径、文件名、命令、查询词。
  // 不然 write_file 会把文件正文当摘要——一屏全是字，什么也没说清。
  const 认得出的 = ['path', 'file', 'name', 'command', 'query', 'pattern', 'target', 'url']
  const 挑 = []
  for (const k of 认得出的) {
    const v = 解[k]
    if (typeof v === 'string' && v !== '') 挑.push(v)
  }
  if (挑.length === 0) {
    const 值们 = Object.values(解).filter((x) => typeof x === 'number' || typeof x === 'boolean' || typeof x === 'string')
    for (const v of 值们) 挑.push(String(v))
  }
  if (挑.length === 0) return 参.length > 40 ? 参.slice(0, 40) + '…' : 参
  const 拼 = 挑.slice(0, 2).join(' · ')
  return 拼.length > 46 ? 拼.slice(0, 46) + '…' : 拼
}