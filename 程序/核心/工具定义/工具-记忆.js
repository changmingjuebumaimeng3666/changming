// 工具定义（2026-12-04 从 核心/工具.js 搬出来）
// 这里只放定义和执行体；注册权在 插件/工具-* 手里。
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs'
import { resolve, sep, join, basename } from 'node:path'
import { 干活, 看地盘, 设额外根, 设地盘 as 设工作台地盘 } from '../../核心/工作台.js'
import { search, renderHits } from '../../dsh-metabolism/recall.js'
import { info, warn } from '../../核心/日志.js'
import { 已放行 } from '../../核心/守门.js'
import { 列技能, 读技能 } from '../../核心/技能.js'
import { 用 as 用能力 } from '../../核心/插件表.js'
import { 问老大 } from '../../核心/问答.js'
import { 允许根, 家, 安全检查, 最大字数, 看自留地, 走目录, 模式转正则, 挡宪法, 取后台服务 } from '../../核心/工具.js'

export function 注册(服务) {
  if (服务 === undefined || typeof 服务.注册 !== 'function') throw new Error('工具-记忆：得给一个工具服务')
  const 注册工具 = (定义, 执行, 选项) => 服务.注册(定义, 执行, 选项)

注册工具(
  {
    name: 'recall_memory',
    description: '在家的茅房归档里按关键词和日期翻原文。',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: '找什么，写人话' },
        limit: { type: 'number', description: '取几条，默认 5' },
        days: { type: 'number', description: '只看最近几天' },
        from: { type: 'string', description: '起始日期，如 2026-11-20' },
        to: { type: 'string', description: '结束日期' },
        semantic: { type: 'boolean', description: '带上按意思找（慢些）' },
      },
      required: ['query'],
    },
  },
  async ({ query: 查, limit: 条数, days: 天, from: 起, to: 止, semantic: 意思 }) => {
    const 上限 = Math.max(1, Math.min(20, Number(条数) || 5))
    const r = await search(家, String(查 ?? ''), {
      limit: 上限,
      semantic: 意思 === true,
      from: typeof 起 === 'string' && 起 !== '' ? 起 : undefined,
      to: typeof 止 === 'string' && 止 !== '' ? 止 : undefined,
      days: Number.isFinite(Number(天)) && Number(天) > 0 ? Math.min(3650, Number(天)) : undefined,
    }, undefined, () => {})
    return renderHits(r, 上限)
  },
  { 用法: '找以前说过的话用 recall_memory——它翻的是家的记忆库；search_text 只搜工作区文件，两片地方，别混。', 超时: 60000 },
)
}
