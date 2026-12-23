// 工具定义（2026-12-04 从 核心/工具.js 搬出来）
// 这里只放定义和执行体；注册权在 插件/工具-* 手里。
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs'
import { resolve, sep, join, basename } from 'node:path'
import { 干活, 看地盘, 设额外根, 设地盘 as 设工作台地盘 } from '../../核心/工作台.js'
import { search, renderHits } from '../../dsh-metabolism/recall.js'
import { info, warn } from '../../核心/日志.js'
import { 已放行 } from '../../核心/守门.js'
import { 列技能, 读技能, 写技能 } from '../../核心/技能.js'
import { 用 as 用能力 } from '../../核心/插件表.js'
import { 问用户 } from '../../核心/问答.js'
import { 安全检查, 最大字数, 看自留地, 走目录, 模式转正则, 挡宪法, 取后台服务 } from '../../核心/工具.js'
import { 默认环境 } from '../../核心/环境.js'

export function 注册(服务) {
  if (服务 === undefined || typeof 服务.注册 !== 'function') throw new Error('工具-技能：得给一个工具服务')
  const 注册工具 = (定义, 执行, 选项) => 服务.注册(定义, 执行, 选项)

  注册工具(
    {
      name: 'list_skills',
      description: '列出书架上有哪些技能（名字、一句说明、多少天没核对）。',
      parameters: { type: 'object', properties: {} },
    },
    (_, 上下文 = {}) => {
      const 环 = 上下文?.环境 ?? 默认环境
      const { 目录, 技能们 } = 列技能(环.家)
      if (技能们.length === 0) return '书架上还没有技能（目录：' + 目录 + '）'
      return 技能们
        .map((x) => {
          const 天 = x.天数 === null ? '没写核对日期' : x.天数 + ' 天前核过'
          return `· ${x.名}：${x.说明 || '（没写说明）'}（${天}）`
        })
        .join('\n')
    },
    { 用法: '不知道该怎么做某件事时，先 list_skills 看有没有现成的手册。', 超时: 5000 },
  )

  注册工具(
    {
      name: 'read_skill',
      description: '读一份技能（一份手册就整份进上下文）。',
      parameters: {
        type: 'object',
        properties: { name: { type: 'string', description: '技能名，不带 .md' } },
        required: ['name'],
      },
    },
    ({ name: 名 }, 上下文 = {}) => {
      const 环 = 上下文?.环境 ?? 默认环境
      const r = 读技能(环.家, 名)
      if (!r.ok) return r.错误
      return r.文本 + '\n\n（' + r.提醒 + '）'
    },
    { 用法: '按需读手册用 read_skill；读完照着做，跟实测不符就回头改这份技能。', 超时: 5000 },
  )

  注册工具(
    {
      name: 'write_skill',
      description: '写一份技能进书架（落成 md 手册）。子智能体收工自报的「技能候选」，主脑审过之后用它落库。',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string', description: '技能名，不带 .md，别和现有的重名' },
          content: { type: 'string', description: '手册正文：这类事怎么做、有哪些坑。可含「最后核对：YYYY-MM-DD」' },
        },
        required: ['name', 'content'],
      },
    },
    ({ name: 名, content: 正文 }, 上下文 = {}) => {
      const 环 = 上下文?.环境 ?? 默认环境
      const r = 写技能(环.家, 名, 正文)
      if (!r.ok) return r.错误
      return '已落库：' + r.文件
    },
    { 用法: '把「这类事怎么做」沉淀成手册用 write_skill；只写经过实测的，别写没验证过的。', 超时: 5000 },
  )
}
