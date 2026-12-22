// 工具定义（2026-12-04 从 核心/工具.js 搬出来）
// 这里只放定义和执行体；注册权在 插件/工具-* 手里。
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs'
import { resolve, sep, join, basename } from 'node:path'
import { 干活, 看地盘, 设额外根, 设地盘 as 设工作台地盘 } from '../../核心/工作台.js'
import { search, renderHits } from '../../dsh-metabolism/recall.js'
import { info, warn, 静默 } from '../../核心/日志.js'
import { 已放行 } from '../../核心/守门.js'
import { 列技能, 读技能 } from '../../核心/技能.js'
import { 用 as 用能力 } from '../../核心/插件表.js'
import { 问用户 } from '../../核心/问答.js'
import { 安全检查, 最大字数, 看自留地, 走目录, 模式转正则, 挡宪法, 取后台服务 } from '../../核心/工具.js'
import { 默认环境 } from '../../核心/环境.js'

export function 注册(服务) {
  if (服务 === undefined || typeof 服务.注册 !== 'function') throw new Error('工具-文件：得给一个工具服务')
  const 注册工具 = (定义, 执行, 选项) => 服务.注册(定义, 执行, 选项)

注册工具(
  {
    name: 'read_file',
    description: '读一个 UTF-8 文本文件，返回原文（最多 400 行、五万字）。',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: '文件路径' },
        limit: { type: 'number', description: '最多读多少行，默认 400' },
      },
      required: ['path'],
    },
  },
  ({ path: 路径, limit }, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    const 全 = 安全检查(路径, 环)
    if (!existsSync(全)) return `没有这个文件：${路径}`
    const st = statSync(全)
    if (st.isDirectory()) return `这是个目录，不是文件：${路径}`
    if (st.size > 2 * 1024 * 1024) return `文件太大（${Math.round(st.size / 1024)}KB），不整份读`
    const 行 = readFileSync(全, 'utf8').split('\n')
    const 上限 = Math.max(1, Number(limit) || 400)
    let 文 = 行.slice(0, 上限).join('\n')
    if (行.length > 上限) 文 += `\n…（还有 ${行.length - 上限} 行没读）`
    if (文.length > 最大字数) 文 = 文.slice(0, 最大字数) + `\n…（这段太长，只给前 ${最大字数} 字，剩下 ${文.length - 最大字数} 字没读）`
    return 文
  },
  { 用法: '读文件用 read_file，不要用 run_command 去 type / cat / head。', 超时: 5000 },
)

注册工具(
  {
    name: 'list_dir',
    description: '列一个目录下的文件和子目录。',
    parameters: {
      type: 'object',
      properties: { path: { type: 'string', description: '目录路径' } },
      required: ['path'],
    },
  },
  ({ path: 路径 }, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    const 全 = 安全检查(路径, 环)
    if (!existsSync(全)) return `没有这个目录：${路径}`
    const 条目 = readdirSync(全, { withFileTypes: true })
    return 条目.slice(0, 200).map((e) => (e.isDirectory() ? e.name + '/' : e.name)).join('\n')
  },
  { 用法: '看一个目录里有什么，用 list_dir。', 超时: 5000 },
)

注册工具(
  {
    name: 'find_files',
    description: '按文件名找文件，pattern 是 glob（如 **/*.md）。',
    parameters: {
      type: 'object',
      properties: {
        pattern: { type: 'string', description: 'glob 模式' },
        path: { type: 'string', description: '从哪个目录开始，默认工作区' },
      },
      required: ['pattern'],
    },
  },
  ({ pattern: 模式, path: 起 }, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    const 根 = 安全检查(起 ?? 环.允许根, 环)
    if (!existsSync(根)) return '没有这个目录：' + 根
    const 规 = 模式转正则(String(模式).replace(/\\/g, '/'))
    const 命中 = []
    for (const 全 of 走目录(根)) {
      const 相对 = 全.slice(根.length + 1).replace(/\\/g, '/')
      if (规.test(相对) || 规.test(basename(全))) 命中.push(相对)
      if (命中.length >= 200) break
    }
    return 命中.length === 0 ? '没找到（工作区里没有这个名字的文件。别再换个目录找一遍，直接说没有就行。）' : 命中.join('\n')
  },
  { 用法: '按名字找文件用 find_files，不要用 run_command 去 dir / Get-ChildItem / where。', 超时: 15000 },
)

注册工具(
  {
    name: 'search_text',
    description: '按正则搜工作区文件的内容，返回命中的行和行号。',
    parameters: {
      type: 'object',
      properties: {
        pattern: { type: 'string', description: '正则' },
        path: { type: 'string', description: '从哪个目录开始，默认工作区' },
        include: { type: 'string', description: '文件名过滤，如 *.js' },
      },
      required: ['pattern'],
    },
  },
  ({ pattern: 模式, path: 起, include: 过滤 }, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    const 根 = 安全检查(起 ?? 环.允许根, 环)
    let 规
    try { 规 = new RegExp(String(模式)) } catch (e) { return '正则写错了：' + e.message }
    const 文件规 = 过滤 ? 模式转正则(String(过滤).replace(/\\/g, '/')) : null
    const 命中 = []
    for (const 全 of 走目录(根)) {
      const 相对 = 全.slice(根.length + 1).replace(/\\/g, '/')
      if (文件规 !== null && !文件规.test(相对) && !文件规.test(basename(全))) continue
      let 文 = ''
      try {
        if (statSync(全).size > 1024 * 1024) continue
        文 = readFileSync(全, 'utf8')
      } catch { continue }
      const 行们 = 文.split('\n')
      for (let i = 0; i < 行们.length; i += 1) {
        if (规.test(行们[i])) {
          命中.push(相对 + ':' + (i + 1) + ': ' + 行们[i].trim().slice(0, 120))
          if (命中.length >= 80) break
        }
      }
      if (命中.length >= 80) break
    }
    return 命中.length === 0
      ? '没搜到（工作区文件里没有这段。这只是工作区，记忆库不在这——要找以前说过的话用 recall_memory；两边都没有，就直接说不知道。）'
      : 命中.join('\n')
  },
  { 用法: '搜内容用 search_text，不要用 run_command 去 Select-String / findstr / rg。', 超时: 30000 },
)

注册工具(
  {
    name: 'edit_file',
    description: '把文件里的一段原文换成新文字，原文必须在文件中唯一。',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: '文件路径' },
        old_string: { type: 'string', description: '要替换掉的原文（必须唯一）' },
        new_string: { type: 'string', description: '换成的文字' },
      },
      required: ['path', 'old_string', 'new_string'],
    },
  },
  ({ path: 路径, old_string: 旧, new_string: 新 }, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    挡宪法(路径)
    const 全 = 安全检查(路径, 环)
    if (!existsSync(全)) return '没有这个文件：' + 路径
    const 文 = readFileSync(全, 'utf8')
    const 旧文 = String(旧)
    const 次数 = 文.split(旧文).length - 1
    if (次数 === 0) return '文件里找不到这段原文'
    if (次数 > 1) return `这段原文出现了 ${次数} 次，不唯一，改法不安全——多写几个字定位`
    const 回收 = join(环.允许根, '_回收')
    mkdirSync(回收, { recursive: true })
    try { writeFileSync(join(回收, basename(全) + '.' + Date.now() + '.bak'), 文, 'utf8') } catch (e) { 静默(e, '工具-文件') }
    writeFileSync(全, 文.replace(旧文, String(新)), 'utf8')
    return '改好了：' + 路径
  },
  { 用法: '改一处用 edit_file（原文必须唯一，改前自动备份）。', 超时: 5000 },
)

注册工具(
  {
    name: 'write_file',
    description: '写一个文件，整份覆盖（旧的先进回收）。路径可以写绝对路径：可写根里面的目录（工作篮、记忆、记忆\\人格）直接写，不用问；地盘外的地方要点头。写人格链（我.md、相处.md、签名.txt）用绝对路径。',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: '相对地盘的路径' },
        content: { type: 'string', description: '完整内容' },
      },
      required: ['path', 'content'],
    },
  },
  async ({ path: 路径, content: 内容 }, 上下文 = {}) => {
    挡宪法(路径)
    const r = await 干活({ 做: 'write', 路径, 内容, 已批准: 上下文?.已批准 ?? [] }, { 环境: 上下文?.环境 })
    return r.错误 ? `写失败：${r.错误}` : r.结果
  },
  { 用法: '整份重写用 write_file。路径可以写绝对路径：可写根里面的目录（工作篮、记忆、记忆\\人格）都能写，不用问；地盘外的地方要点头。', 超时: 15000 },
)
}
