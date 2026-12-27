// 代码高亮核心（2026-12-27）：只注册首发 12 门语言，纯函数、无 DOM。
// 只用于纯文本预览和 Markdown 明确标注的代码围栏；工具日志/终端输出不在这里猜语言。
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import json from 'highlight.js/lib/languages/json'
import bash from 'highlight.js/lib/languages/bash'
import powershell from 'highlight.js/lib/languages/powershell'
import python from 'highlight.js/lib/languages/python'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml'
import markdown from 'highlight.js/lib/languages/markdown'
import yaml from 'highlight.js/lib/languages/yaml'
import dos from 'highlight.js/lib/languages/dos'
import sql from 'highlight.js/lib/languages/sql'

/** 单个代码块/文件、任一物理行、一次 Markdown 渲染的 UTF-16 字符上限。 */
export const 高亮限额 = Object.freeze({
  单块: 100_000,
  单行: 2_000,
  每轮总量: 200_000,
})

const 注册 = [
  ['javascript', javascript], ['typescript', typescript], ['json', json],
  ['bash', bash], ['powershell', powershell], ['python', python],
  ['css', css], ['xml', xml], ['markdown', markdown],
  ['yaml', yaml], ['dos', dos], ['sql', sql],
]
for (const [名, 文法] of 注册) hljs.registerLanguage(名, 文法)

/** 只读快照，测试据此防误引全量入口。 */
export const 已注册语言 = Object.freeze(hljs.listLanguages().slice().sort())

const 扩展表 = new Map(Object.entries({
  js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
  ts: 'typescript', mts: 'typescript', cts: 'typescript', tsx: 'typescript',
  json: 'json', jsonc: 'json',
  sh: 'bash', bash: 'bash', zsh: 'bash',
  ps1: 'powershell', psm1: 'powershell', psd1: 'powershell',
  py: 'python', pyw: 'python',
  css: 'css',
  html: 'xml', htm: 'xml', xml: 'xml', svg: 'xml',
  md: 'markdown', markdown: 'markdown',
  yml: 'yaml', yaml: 'yaml',
  bat: 'dos', cmd: 'dos',
  sql: 'sql',
}))

const 别名表 = new Map(Object.entries({
  javascript: 'javascript', js: 'javascript', jsx: 'javascript', node: 'javascript',
  typescript: 'typescript', ts: 'typescript', tsx: 'typescript',
  json: 'json', jsonc: 'json',
  bash: 'bash', sh: 'bash', shell: 'bash', zsh: 'bash', console: 'bash',
  powershell: 'powershell', ps1: 'powershell', pwsh: 'powershell', posh: 'powershell',
  python: 'python', py: 'python', python3: 'python',
  css: 'css',
  xml: 'xml', html: 'xml', svg: 'xml', htm: 'xml',
  markdown: 'markdown', md: 'markdown',
  yaml: 'yaml', yml: 'yaml',
  dos: 'dos', bat: 'dos', cmd: 'dos', batch: 'dos',
  sql: 'sql',
}))

/** 按文件路径最后一个后缀认语言；无后缀、未知后缀或 .jsonl 返回 null。 */
export function 按路径认语言(路径) {
  if (typeof 路径 !== 'string') return null
  const 末段 = 路径.trim().split(/[\\/]/).at(-1) ?? ''
  const 点 = 末段.lastIndexOf('.')
  if (点 <= 0 || 点 === 末段.length - 1) return null
  return 扩展表.get(末段.slice(点 + 1).toLowerCase()) ?? null
}

/** 把围栏标注（可带 language- 前缀）归一成白名单语言；未知一律 null。 */
export function 按标注认语言(标注) {
  if (typeof 标注 !== 'string') return null
  const 名 = 标注.trim().toLowerCase().replace(/^language-/, '')
  return 别名表.get(名) ?? null
}

/**
 * 同步着色一段源码。失败只返回降级原因，不抛错；已着色=false 时调用方必须渲染原文。
 */
export function 着色源码(原文, 语言) {
  try {
    if (typeof 语言 !== 'string' || 语言.trim() === '') return { 已着色: false, html: '', 原因: '无语言' }
    const 名 = 按标注认语言(语言)
    if (!名) return { 已着色: false, html: '', 原因: '未知语言' }
    if (typeof 原文 !== 'string') return { 已着色: false, html: '', 原因: '异常' }
    if (原文.trim() === '') return { 已着色: false, html: '', 原因: '空' }
    if (原文.length > 高亮限额.单块) return { 已着色: false, html: '', 原因: '超长' }
    if (原文.split(/\r\n|\n|\r/).some((行) => 行.length > 高亮限额.单行)) {
      return { 已着色: false, html: '', 原因: '单行过长' }
    }
    const 结果 = hljs.highlight(原文, { language: 名, ignoreIllegals: true })
    if (!结果 || typeof 结果.value !== 'string') return { 已着色: false, html: '', 原因: '异常' }
    return { 已着色: true, html: 结果.value, 原因: '' }
  } catch {
    return { 已着色: false, html: '', 原因: '异常' }
  }
}
