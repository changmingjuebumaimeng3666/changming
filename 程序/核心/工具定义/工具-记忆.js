// 工具定义（2026-12-04 从 核心/工具.js 搬出来）
// 这里只放定义和执行体；注册权在 插件/工具-* 手里。
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs'
import { resolve, sep, join, basename } from 'node:path'
import { 干活, 看地盘, 设额外根, 设地盘 as 设工作台地盘 } from '../../核心/工作台.js'
import { search, renderHits, expandSegment } from '../../dsh-metabolism/recall.js'
import { info, warn } from '../../核心/日志.js'
import { 已放行 } from '../../核心/守门.js'
import { 列技能, 读技能 } from '../../核心/技能.js'
import { 用 as 用能力 } from '../../核心/插件表.js'
import { 问用户 } from '../../核心/问答.js'
import { 安全检查, 最大字数, 看自留地, 走目录, 模式转正则, 挡宪法, 取后台服务 } from '../../核心/工具.js'
import { 默认环境 } from '../../核心/环境.js'
import { appendJudgments, 审判断 } from '../../dsh-study/lib/判断库.js'
import { 审关系 } from '../../dsh-study/lib/关系史.js'
import { 审画像 } from '../../dsh-study/lib/画像.js'

/**
 * 展开回来的原文带这个抬头（2026-12-12）。
 * 一轮.js 靠它认出「这是从茅房翻回来的原文」，给这条工具结果打上 不压 的记号；
 * 压缩归档时跳过带记号的事件——同一件事在茅房里存两份就是这么来的。
 */
export const 展开标记 = '【展开原文】'

export function 注册(服务) {
  if (服务 === undefined || typeof 服务.注册 !== 'function') throw new Error('工具-记忆：得给一个工具服务')
  const 注册工具 = (定义, 执行, 选项) => 服务.注册(定义, 执行, 选项)

注册工具(
  {
    name: 'recall_memory',
    description: '在家的茅房归档里按关键词和日期翻原文；也可以按出处把整段原文取回来（action=expand）。',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', description: 'search（默认，按关键词找）或 expand（按出处把整段原文取回来）' },
        query: { type: 'string', description: '找什么，写人话。search 时必填' },
        limit: { type: 'number', description: '取几条，默认 5' },
        days: { type: 'number', description: '只看最近几天' },
        from: { type: 'string', description: '起始日期，如 2026-11-20' },
        to: { type: 'string', description: '结束日期' },
        semantic: { type: 'boolean', description: '带上按意思找（慢些）' },
        file: { type: 'string', description: 'expand 用：出处里的 .jsonl 文件名' },
        day: { type: 'string', description: 'expand 用：那个文件所在的日期，如 2026-11-17' },
        fromSeq: { type: 'number', description: 'expand 用：从哪个 seq 开始，默认从头' },
        toSeq: { type: 'number', description: 'expand 用：到哪个 seq 为止，默认到底' },
        maxChars: { type: 'number', description: 'expand 用：最多取回多少字，默认 20000' },
      },
      required: [],
    },
  },
  async (参数, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    const 动作 = String(参数?.action ?? 'search').toLowerCase()
    if (动作 === 'expand') {
      // 只读：把茅房里那段原文整段取回来，落在这一轮的尾巴上（工具结果追加在历史尾部）。
      // 绝不插回历史中间——那会把前缀缓存从那一点起全部打碎（2026-12-12）。
      const 归 = expandSegment(环.家, {
        day: 参数?.day,
        file: 参数?.file,
        fromSeq: 参数?.fromSeq,
        toSeq: 参数?.toSeq,
        maxChars: 参数?.maxChars,
      })
      return `${展开标记}${归.text}`
    }
    const 查 = 参数?.query
    if (String(查 ?? '').trim() === '') {
      return '要搜什么？search 得给 query；想按出处把整段原文取回来，就用 action=expand 加上 file。'
    }
    const 上限 = Math.max(1, Math.min(20, Number(参数?.limit) || 5))
    const r = await search(环.家, String(查 ?? ''), {
      limit: 上限,
      semantic: 参数?.semantic === true,
      from: typeof 参数?.from === 'string' && 参数.from !== '' ? 参数.from : undefined,
      to: typeof 参数?.to === 'string' && 参数.to !== '' ? 参数.to : undefined,
      days: Number.isFinite(Number(参数?.days)) && Number(参数.days) > 0 ? Math.min(3650, Number(参数.days)) : undefined,
    }, undefined, () => {})
    return renderHits(r, 上限)
  },
  { 用法: '找以前说过的话用 recall_memory——它翻的是家的记忆库；search_text 只搜工作区文件，两片地方，别混。要整段原文就带上 action=expand 和出处里的文件名。', 超时: 60000 },
)

注册工具(
  {
    name: 'note_judgment',
    description: '把你自己刚形成的一个判断记进判断库。只在「以后还会用到」时才记，一次对话最多一两条；闲话、客套、技术操作、汇报不要记。这是写自己的长期记忆，不是记笔记。',
    parameters: {
      type: 'object',
      properties: {
        content: { type: 'string', description: '一句自己的话（第一人称，像自己会说的话），四十到六十字，带场景和语气' },
        context: { type: 'string', description: '当时是什么情况：两三句，具体的人和事，你记得的那种' },
        kind: { type: 'string', description: 'rule（判断：信什么怎么做）、taste（偏好）、skill（方法）、relation（关系）' },
        quote: { type: 'string', description: '当时双方之间最要紧的一句原话，一字不改（可省）' },
      },
      required: ['content'],
    },
  },
  async (参数, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    const 内容 = String(参数?.content ?? '').trim()
    if (内容 === '') return '没写内容，什么也没记。'
    if (内容.length < 8) return '太短了，不像一句自己的话。没记。'
    const 类 = ['rule', 'taste', 'skill', 'relation'].includes(String(参数?.kind)) ? String(参数.kind) : 'rule'
    const d = new Date()
    const p = (v) => String(v).padStart(2, '0')
    const 条数 = appendJudgments(环.家, [{
      content: 内容,
      quote: String(参数?.quote ?? '').trim(),
      kind: 类,
      过程: String(参数?.context ?? '').trim(),
      date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`,
    }], '主脑自记', 'active')
    return `记下了（${条数} 条）：${内容}`
  },
  { 用法: '形成了一个以后还会用到的判断时才调 note_judgment——一次对话最多一两条。闲话、客套、报错、纯技术操作不要记。' },
)

注册工具(
  {
    name: 'review_judgment',
    description: '审后台蒸出来的待审候选判断：收（收进判断库，以后会浮给你）或弃（作废）。开场清单里有候选时才用。候选不是你的判断，是旁观者从文字里推出来的，你来定夺。',
    parameters: {
      type: 'object',
      properties: {
        id: { type: 'string', description: '候选的 id（清单里每条前面的 id=）' },
        content: { type: 'string', description: '候选那句话的开头几个字（id 抄错了就用这个定位）' },
        verdict: { type: 'string', description: '收 还是 弃' },
        context: { type: 'string', description: '收的时候可以写上你自己的情境，会把后台推的那段替换掉' },
      },
      required: ['verdict'],
    },
  },
  async (参数, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    const 决断 = String(参数?.verdict ?? '').trim()
    if (决断 !== '收' && 决断 !== '弃') return '决断要说清楚：verdict 填「收」还是「弃」。'
    const 结果 = 审判断(环.家, String(参数?.id ?? ''), 决断, String(参数?.content ?? ''), String(参数?.context ?? ''))
    if (结果?.ok !== true) return '没审成：' + String(结果?.理由 ?? '不知道哪儿错了')
    return (决断 === '收' ? '收了：' : '弃了：') + String(结果.content ?? '')
  },
  { 用法: '开场清单里有【待审候选】时才用 review_judgment。收 = 这条确实是我的判断，收进判断库；弃 = 不是我的判断，作废。' },
)

注册工具(
  {
    name: 'review_relationship',
    description: '审后台蒸出来的待审关系候选：收（进关系史，成为正式一条）或弃（作废）。开场清单里有【待审关系候选】时才用。候选不是事实，是旁观者从文字里推的，你来定夺。',
    parameters: {
      type: 'object',
      properties: {
        id: { type: 'string', description: '候选的 id（清单里每条前面的 id=）' },
        event: { type: 'string', description: '候选那件事的开头几个字（id 抄错了就用这个定位）' },
        verdict: { type: 'string', description: '收 还是 弃' },
      },
      required: ['verdict'],
    },
  },
  async (参数, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    const 决断 = String(参数?.verdict ?? '').trim()
    if (决断 !== '收' && 决断 !== '弃') return '决断要说清楚：verdict 填「收」还是「弃」。'
    const 结果 = 审关系(环.家, String(参数?.id ?? ''), 决断, String(参数?.event ?? ''))
    if (结果?.ok !== true) return '没审成：' + String(结果?.理由 ?? '不知道哪儿错了')
    return (决断 === '收' ? '收了：' : '弃了：') + String(结果.event ?? '')
  },
  { 用法: '开场清单里有【待审关系候选】时才用 review_relationship。收 = 这件事确实发生过，收进关系史；弃 = 旁观者推的，作废。' },
)

注册工具(
  {
    name: 'review_persona',
    description: '审后台蒸出来的待审画像候选（相处.md / 我.md / 签名.txt 的改写稿）：收（替换对应画像文件，旧版留档）或弃（作废）。开场清单里有【待审画像候选】时才用。候选是旁观者推的，你定夺。',
    parameters: {
      type: 'object',
      properties: {
        id: { type: 'string', description: '候选 id（清单里每条前面的 id=）' },
        verdict: { type: 'string', description: '收 还是 弃' },
      },
      required: ['id', 'verdict'],
    },
  },
  async (参数, 上下文 = {}) => {
    const 环 = 上下文?.环境 ?? 默认环境
    const 决断 = String(参数?.verdict ?? '').trim()
    if (决断 !== '收' && 决断 !== '弃') return '决断要说清楚：verdict 填「收」还是「弃」。'
    const 结果 = 审画像(环.家, String(参数?.id ?? ''), 决断)
    if (结果?.ok !== true) return '没审成：' + String(结果?.理由 ?? '不知道哪儿错了')
    return (决断 === '收' ? '收了（已写入正式画像）：' : '弃了：') + String(结果.名 ?? '')
  },
  { 用法: '开场清单里有【待审画像候选】时才用 review_persona。收 = 这份改写稿确实比我现在的画像好，替换；弃 = 旁观者推的，作废。' },
)
}
