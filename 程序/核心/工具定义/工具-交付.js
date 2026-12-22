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
import { 问用户 } from '../../核心/问答.js'
import { 安全检查, 最大字数, 看自留地, 走目录, 模式转正则, 挡宪法, 取后台服务 } from '../../核心/工具.js'
import { 默认环境 } from '../../核心/环境.js'

export function 注册(服务) {
  if (服务 === undefined || typeof 服务.注册 !== 'function') throw new Error('工具-交付：得给一个工具服务')
  const 注册工具 = (定义, 执行, 选项) => 服务.注册(定义, 执行, 选项)

  注册工具(
    {
      name: 'ask_user',
      description: '问用户一句；有选项就让他挑，没有就让他写。',
      parameters: {
        type: 'object',
        properties: {
          问题: { type: 'string', description: '要问什么，一句话说清' },
          选项们: {
            type: 'array',
            items: { type: 'string' },
            description: '可选项（最多六个）。放了就让他点，不放就让他写。',
          },
        },
        required: ['问题'],
      },
    },
    async ({ 问题, 选项们 }) => {
      const r = await 问用户({
        问题,
        选项们: Array.isArray(选项们) ? 选项们 : [],
        允许自由回答: true,
      })
      if (!r.ok) return '问不了：' + r.错误
      return '用户答：' + r.答案
    },
    { 用法: '拿不准该走哪条、而且选错代价大时，用 ask_user 问用户一句；能自己判断的就别问，问了是打断人。', 超时: 130000 },
  )

  注册工具(
    {
      name: 'present',
    description: '把一份或几份文件标成本轮的交付物，让用户直接拿到。',
    parameters: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          description: '要交付的文件，一到四份',
          items: {
            type: 'object',
            properties: {
              path: { type: 'string', description: '文件路径' },
              description: { type: 'string', description: '一句话说明这是什么' },
            },
            required: ['path'],
          },
        },
      },
      required: ['files'],
    },
  },
  async ({ files }, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    const 们 = Array.isArray(files) ? files.slice(0, 4) : []
    if (们.length === 0) return '没给要交付的文件。'
    const 行们 = []
    for (const x of 们) {
      const 路径 = String(x?.path ?? '').trim()
      if (路径 === '') continue
      let 在 = false
      let 字 = 0
      try {
        const 全 = 安全检查(路径, 环)
        在 = existsSync(全) && statSync(全).isFile()
        if (在) 字 = statSync(全).size
      } catch { 在 = false }
      const 说明 = String(x?.description ?? '').trim()
      行们.push(在 ? `- ${路径}（${Math.round(字 / 1024)} KB）${说明 ? '：' + 说明 : ''}` : `- ${路径}（找不到这个文件）`)
    }
    if (行们.length === 0) return '没给可用的路径。'
    const 坏 = 行们.filter((l) => l.includes('找不到')).length
    const 头 = 坏 === 0
      ? '已标成本轮交付：'
      : '下面这些标了，但有的找不到，先核对路径：'
    return 头 + '\n' + 行们.join('\n') + '\n\n（页面上这几份会出一张交付卡，用户点得开。）'
  },
  { 用法: '干完活要把东西交给用户，用 present；只给路径和一句话说明，别贴内容。' },

  )
}
