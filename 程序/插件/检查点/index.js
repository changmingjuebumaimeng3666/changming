// 插件 · 检查点（2026-12-27）
// 把内核检查点能力递给主脑：手动打点、列点、确认后退回。
// 自动留原像不靠这个插件，文件工具和开饭直接调内核。
import { 手动打点, 列点, 检查点工具退 } from '../../核心/检查点.js'

export const 名 = '检查点'
export const 说明 = '手动文件检查点、列出现有点、用户确认后返回旧内容。'

function 短时(s) {
  try {
    const d = new Date(s)
    const p = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
  } catch (e) { return String(s ?? '') }
}

function 大小(n) {
  const x = Number(n) || 0
  if (x < 1024) return x + ' B'
  if (x < 1048576) return (x / 1024).toFixed(1) + ' KB'
  return (x / 1048576).toFixed(1) + ' MB'
}

export default {
  inject: ['tools'],
  apply(ctx, config = {}) {
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    ctx.tools.注册(
      {
        name: 'checkpoint_create',
        description: '给一个或多个文件/目录打手动检查点（原件副本）。准备运行命令、脚本或批量改文件之前调用。相对路径相对工作篮。',
        parameters: {
          type: 'object',
          properties: {
            name: { type: 'string', description: '点名，简短' },
            paths: { type: 'array', items: { type: 'string' }, description: '文件或目录路径列表' },
          },
          required: ['paths'],
        },
      },
      async (参数, 上下文 = {}) => {
        try {
          const 点 = await 手动打点({
            名称: String(参数?.name ?? ''), 路径们: Array.isArray(参数?.paths) ? 参数.paths : [],
            来源: 'tool', 会话号: 上下文?.会话号 ?? '', 锚seq: 上下文?.检查点轮 ?? null,
          })
          const n = 点.summary?.fileCount ?? (点.entries?.length ?? 0)
          const b = 点.summary?.totalBytes ?? 0
          const 跳 = (点.skipped ?? []).length
          return `已打点：${点.id}（${点.title}），${n} 个文件，${大小(b)}${跳 ? `，跳过 ${跳} 个（详情看检查点页）` : ''}${点.complete === false ? '。注意：这个点不完整。' : ''}`
        } catch (e) { return '打点没成：' + String(e?.message ?? e) }
      },
      { 用法: '跑命令/脚本、批量改文件前用 checkpoint_create 手动留个点；自动检查点只接 edit_file / write_file。', 超时: 180000 },
    )

    ctx.tools.注册(
      {
        name: 'checkpoint_list',
        description: '列出最近的检查点（自动、手动、退前保护）。返回简短表；要详情点 id 看界面或用 checkpoint_restore。',
        parameters: {
          type: 'object',
          properties: { limit: { type: 'number', description: '最多几条，默认 10，最多 20' } },
        },
      },
      async (参数 = {}) => {
        try {
          const 全 = await 列点()
          const 限 = Math.max(1, Math.min(20, Number(参数?.limit) || 10))
          const 列 = 全.slice(0, 限)
          if (列.length === 0) return '还没有检查点。'
          const 行 = 列.map((p) => {
            const n = p.summary?.fileCount ?? p.entries?.length ?? 0
            const 类 = p.kind === 'auto' ? '自动' : p.kind === 'manual' ? '手动' : p.kind === 'safety' ? '退前保护' : String(p.kind)
            return `${p.id} | ${短时(p.createdAt)} | ${类} | ${p.title ?? ''} | ${n} 文件 ${大小(p.summary?.totalBytes ?? 0)}`
          })
          return `共 ${全.length} 个，显示最近 ${列.length} 个：\n` + 行.join('\n')
        } catch (e) { return '没列出来：' + String(e?.message ?? e) }
      },
      { 用法: '想知道有哪些可退的点时用 checkpoint_list。', 超时: 15000 },
    )

    ctx.tools.注册(
      {
        name: 'checkpoint_restore',
        description: '把文件退回到检查点 id 的记录状态。需要页面上的用户点确认；拒绝、超时或没有人连着都零改动。自动点会一起撤销它之后由文件工具做的改动。**一轮只调用这一个工具**，它会等用户确认。',
        parameters: {
          type: 'object',
          properties: { id: { type: 'string', description: '检查点 id（cp-YYYYMMDD-HHMMSS-NNNN）' } },
          required: ['id'],
        },
      },
      async (参数, 上下文 = {}) => {
        try {
          return await 检查点工具退({ id: String(参数?.id ?? '') }, { 会话号: 上下文?.会话号 ?? 上下文?.会话 ?? '' })
        } catch (e) { return '退回没成：' + String(e?.message ?? e) }
      },
      { 用法: '用户明确要退文件时用 checkpoint_restore id；会弹窗再确认。别在一轮里同时调用其它工具。', 超时: 180000 },
    )

    记('检查点 已注册 3 个工具（create/list/restore）')
  },
}
